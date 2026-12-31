package main

import (
	"bytes"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"strings"
	"time"
)

// maxAnswerBytes caps an answer the program holds in memory. A larger answer
// ends with a clear error instead of filling memory.
const maxAnswerBytes = 16 << 20

// errTooLarge says an answer went over maxAnswerBytes.
var errTooLarge = errors.New("answer too large")

// client calls one server. It follows no redirect, so the key never travels
// to another host.
type client struct {
	base string
	key  string
	http *http.Client
}

// response is one answer held in memory.
type response struct {
	status int
	header http.Header
	body   []byte
}

// newClient checks the address and builds a client. The address may hold a
// URL base such as /holyarrs.
func newClient(base, key string, timeout time.Duration) (*client, *cliError) {
	u, err := url.Parse(base)
	if err != nil || u.Host == "" || (u.Scheme != "http" && u.Scheme != "https") {
		return nil, errf(exitUsage, "The address needs http:// or https:// and a host: %s", base)
	}
	if u.User != nil {
		return nil, errf(exitUsage, "The address must not hold a user or a password: %s", base)
	}
	if u.RawQuery != "" || u.Fragment != "" {
		return nil, errf(exitUsage, "The address must not hold a query or a fragment: %s", base)
	}
	return &client{
		base: strings.TrimSuffix(base, "/"),
		key:  key,
		http: &http.Client{
			Timeout: timeout,
			// The one redirect answer comes back to the caller, which
			// refuses it. Go would otherwise forward the key header.
			CheckRedirect: func(req *http.Request, via []*http.Request) error {
				return http.ErrUseLastResponse
			},
		},
	}, nil
}

// do sends one request without a body. path starts with / and stands after
// any URL base. It is doBody with no body, so one function sends every
// request.
func (c *client) do(method, path string, query url.Values) (*response, *cliError) {
	return c.doBody(method, path, query, nil, "")
}

// doBody sends one request and reads the answer. A body and its content type
// go with the request when they are given. A 2xx answer comes back in memory.
// Any other status becomes a cliError.
func (c *client) doBody(method, path string, query url.Values, body []byte, contentType string) (*response, *cliError) {
	u := c.base + path
	if len(query) > 0 {
		u += "?" + query.Encode()
	}
	var rdr io.Reader
	if body != nil {
		rdr = bytes.NewReader(body)
	}
	req, err := http.NewRequest(method, u, rdr)
	if err != nil {
		return nil, errf(exitUsage, "Cannot build the request: %s", err)
	}
	if c.key != "" {
		req.Header.Set("X-Api-Key", c.key)
	}
	if contentType != "" {
		req.Header.Set("Content-Type", contentType)
	}
	resp, err := c.http.Do(req)
	if err != nil {
		return nil, errf(exitUnreachable, "Cannot reach %s: %s", c.base, scrubText(err.Error()))
	}
	defer resp.Body.Close()
	if resp.StatusCode >= 200 && resp.StatusCode < 300 {
		b, err := readCapped(resp.Body, maxAnswerBytes)
		if errors.Is(err, errTooLarge) {
			return nil, errf(exitFail, "The answer is too large. This program holds at most 16 MiB in memory.")
		}
		if err != nil {
			return nil, errf(exitUnreachable, "Cannot reach %s: %s", c.base, scrubText(err.Error()))
		}
		return &response{status: resp.StatusCode, header: resp.Header, body: b}, nil
	}
	// An error answer is small. Its text explains the refusal.
	b, _ := readCapped(resp.Body, 1<<20)
	return nil, statusError(resp, b)
}

// statusError maps an answer status to an exit code.
func statusError(resp *http.Response, body []byte) *cliError {
	switch {
	case resp.StatusCode == 401:
		return errStatus(exitKeyRefused, 401, "The server did not accept the key.")
	case resp.StatusCode == 403:
		return errStatus(exitNoRight, 403, "%s", serverText(body))
	case resp.StatusCode == 404:
		// A route that stands in the route list answers 404 with its own
		// text when a title or an id is missing. Only a 404 without that
		// text means the server has no such route.
		if text := serverErrorText(body); text != "" {
			return errStatus(exitNotFound, 404, "%s", text)
		}
		return errStatus(exitNotFound, 404, "This server has no such route. Try: holyarrs-cli routes <words>")
	case resp.StatusCode == 409:
		return errStatus(exitConflict, 409, "%s", serverText(body))
	case resp.StatusCode == 429:
		// The asks route answers the weekly limit with retry_at in the
		// body, from requests/routes_asks.go askError (LimitError case:
		// WriteJSON StatusTooManyRequests with "error", "retry_at",
		// "per_week" and "kind").
		var m map[string]any
		if decodeJSON(body, &m) == nil {
			if ra, ok := m["retry_at"].(string); ok && ra != "" {
				return errStatus(exitTooMany, 429, "Your weekly limit is reached. Try again after %s.", ra)
			}
		}
		if ra := resp.Header.Get("Retry-After"); ra != "" {
			return errStatus(exitTooMany, 429, "Too many tries. Wait %s seconds.", ra)
		}
		return errStatus(exitTooMany, 429, "Too many tries.")
	case resp.StatusCode >= 300 && resp.StatusCode < 400:
		if loc := resp.Header.Get("Location"); loc != "" {
			return errStatus(exitUnreachable, resp.StatusCode, "The server points to %s. Add the server with that address.", scrubText(loc))
		}
		return errStatus(exitUnreachable, resp.StatusCode, "The server answered %s without a location.", resp.Status)
	default:
		return errStatus(exitFail, resp.StatusCode, "The server answered %s: %s", resp.Status, serverText(body))
	}
}

// serverErrorText reads the error text of a JSON error answer. It returns
// empty when the body holds no JSON object with an error text. The real
// server answers a missing thing with webserver.Fail, which writes such an
// object, and an unknown path with the plain text of its mux.
func serverErrorText(body []byte) string {
	var m map[string]any
	if decodeJSON(body, &m) != nil || m == nil {
		return ""
	}
	if e, ok := m["error"].(string); ok && e != "" {
		return e
	}
	return ""
}

// serverText extracts the text of an error answer. A JSON body keeps its
// shape, but the value of every secret field is hidden first, so a server
// cannot echo a secret into an error message. A body that is not JSON comes
// out as plain text.
func serverText(body []byte) string {
	var v any
	if decodeJSON(body, &v) == nil {
		if m, ok := v.(map[string]any); ok {
			if e, ok := m["error"].(string); ok && e != "" {
				return e
			}
		}
		if b, err := marshalJSON(hideSecrets(v), false); err == nil {
			s := strings.TrimSpace(string(b))
			if len(s) > 300 {
				s = s[:300] + "..."
			}
			return s
		}
	}
	s := strings.TrimSpace(string(body))
	if s == "" {
		return "The server answered without a text."
	}
	if len(s) > 300 {
		s = s[:300] + "..."
	}
	return s
}

// readCapped reads at most cap bytes and reports errTooLarge above that.
func readCapped(r io.Reader, cap int64) ([]byte, error) {
	b, err := io.ReadAll(io.LimitReader(r, cap+1))
	if err != nil {
		return nil, err
	}
	if int64(len(b)) > cap {
		return nil, errTooLarge
	}
	return b, nil
}

// plainHTTPWarn returns the warning for an address that sends the key
// without encryption and is not a private or local one.
func plainHTTPWarn(base string) string {
	u, err := url.Parse(base)
	if err != nil || u.Scheme != "http" {
		return ""
	}
	if isLocalHost(u.Hostname()) {
		return ""
	}
	return fmt.Sprintf("Warning: %s is plain http. The key travels without encryption.", base)
}

// isLocalHost says a host stays on the own network: a loopback, private or
// link-local address, a name without a dot such as nas, or a .local name.
func isLocalHost(host string) bool {
	if ip := net.ParseIP(host); ip != nil {
		return ip.IsLoopback() || ip.IsPrivate() || ip.IsLinkLocalUnicast() || ip.IsLinkLocalMulticast()
	}
	return !strings.Contains(host, ".") || strings.HasSuffix(host, ".local")
}
