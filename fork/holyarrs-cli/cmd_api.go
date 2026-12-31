package main

import (
	"errors"
	"io"
	"net/url"
	"os"
	"path/filepath"
	"strings"
)

// apiMethodsOK are the methods the general command sends.
var apiMethodsOK = map[string]bool{
	"GET": true, "HEAD": true, "POST": true, "PUT": true, "PATCH": true, "DELETE": true,
}

// apiUsage is the line a wrong call points to.
const apiUsage = "Run: holyarrs-cli api <METHOD> <path> [-q name=value]... [--body <json> | --body-file <file> | --upload <file>] [--content-type <type>] [--out <file>]"

// cmdAPI runs api <METHOD> <path> with a query, a body, an upload and an
// output file. Every method goes through the care gate: reads run at once,
// risky writes print a plan and wait for the yes.
func cmdAPI(g *globals, args []string, stdin *os.File, stdout, stderr io.Writer) *cliError {
	var positional []string
	query := url.Values{}
	var bodyFlag, bodyFile, upload, contentType, out string
	var bodySet, bodyFileSet, uploadSet bool
	for i := 0; i < len(args); i++ {
		a := args[i]
		switch {
		case a == "-q":
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag -q needs a name=value pair.")
			}
			i++
			if cerr := addQuery(query, args[i]); cerr != nil {
				return cerr
			}
		case strings.HasPrefix(a, "-q="):
			if cerr := addQuery(query, strings.TrimPrefix(a, "-q=")); cerr != nil {
				return cerr
			}
		case a == "--body":
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --body needs a JSON text.")
			}
			i++
			bodyFlag, bodySet = args[i], true
		case strings.HasPrefix(a, "--body="):
			bodyFlag, bodySet = strings.TrimPrefix(a, "--body="), true
		case a == "--body-file":
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --body-file needs a file path, or - for standard input.")
			}
			i++
			bodyFile, bodyFileSet = args[i], true
		case strings.HasPrefix(a, "--body-file="):
			bodyFile, bodyFileSet = strings.TrimPrefix(a, "--body-file="), true
		case a == "--upload":
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --upload needs a file path.")
			}
			i++
			upload, uploadSet = args[i], true
		case strings.HasPrefix(a, "--upload="):
			upload, uploadSet = strings.TrimPrefix(a, "--upload="), true
		case a == "--content-type":
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --content-type needs a type, such as application/json.")
			}
			i++
			contentType = args[i]
		case strings.HasPrefix(a, "--content-type="):
			contentType = strings.TrimPrefix(a, "--content-type=")
		case a == "--out":
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --out needs a file path.")
			}
			i++
			out = args[i]
		case strings.HasPrefix(a, "--out="):
			out = strings.TrimPrefix(a, "--out=")
		case strings.HasPrefix(a, "-"):
			return errf(exitUsage, "Unknown flag %s. %s", a, apiUsage)
		default:
			positional = append(positional, a)
		}
	}
	if len(positional) != 2 {
		return errf(exitUsage, "%s", apiUsage)
	}
	method := strings.ToUpper(positional[0])
	raw := positional[1]
	if !apiMethodsOK[method] {
		return errf(exitUsage, "Method %s is not sent. Use GET, HEAD, POST, PUT, PATCH or DELETE.", method)
	}
	if g.all && method != "GET" {
		// Paging sends the method of the call again for every page, so a
		// write would run once per page. This program never sends a write
		// twice.
		return errf(exitUsage, "Flag --all works with GET only. It would send the call again for every page.")
	}
	// The path is checked and decoded before anything is sent, so this
	// program and the server read the same segments.
	if _, cerr := decodePath(raw); cerr != nil {
		return cerr
	}
	path := raw
	// A query may also stand in the path itself.
	if i := strings.Index(path, "?"); i >= 0 {
		extra, err := url.ParseQuery(path[i+1:])
		if err != nil {
			return errf(exitUsage, "The query in the path is not readable: %s", err)
		}
		for k, vs := range extra {
			for _, v := range vs {
				query.Add(k, v)
			}
		}
		path = path[:i]
	}
	// The body comes from exactly one source.
	sources := 0
	for _, set := range []bool{bodySet, bodyFileSet, uploadSet} {
		if set {
			sources++
		}
	}
	if sources > 1 {
		return errf(exitUsage, "Use one of --body, --body-file and --upload, not several.")
	}
	if contentType != "" && sources == 0 {
		return errf(exitUsage, "Flag --content-type needs --body, --body-file or --upload.")
	}
	var body []byte
	ctype := ""
	switch {
	case bodySet:
		// A secret field never goes on the command line, where a shell
		// history and a process list can read it.
		if field := bodySecretField([]byte(bodyFlag)); field != "" {
			return errf(exitUsage, "Put secrets in a file: --body-file <file> or --body-file -")
		}
		body = []byte(bodyFlag)
		ctype = "application/json"
	case bodyFileSet:
		b, err := readBodySource(bodyFile, stdin)
		if err != nil {
			return errf(exitUsage, "Cannot read the body file: %s", err)
		}
		body = b
		ctype = "application/json"
	case uploadSet:
		b, err := readBodySource(upload, nil)
		if err != nil {
			return errf(exitUsage, "Cannot read the upload file %s: %s", upload, err)
		}
		body = b
		ctype = "application/octet-stream"
	}
	if contentType != "" {
		ctype = contentType
	}
	if method == "HEAD" && out != "" {
		return errf(exitUsage, "A HEAD answer has no body. --out works with GET only.")
	}
	if method == "HEAD" && g.revealTo != "" {
		return errf(exitUsage, "A HEAD answer has no body. --reveal-to works with GET only.")
	}
	// The output files are checked before anything is sent. A write never
	// runs only to lose its answer, and a read is never sent for a file
	// that would be refused.
	if g.revealTo != "" {
		if cerr := checkRevealPath(g.revealTo); cerr != nil {
			return cerr
		}
	}
	if out != "" && method != "GET" && method != "HEAD" {
		if cerr := checkFolderWritable(filepath.Dir(out), out); cerr != nil {
			return cerr
		}
	}
	// A closed route is never sent. The refusal stands before the connection,
	// so no preview, plan or dry run goes out for it. The nil spec runs only
	// the path and place checks of the gate.
	if _, _, cerr := gateCheck(nil, nil, "", method, method, raw, stderr); cerr != nil {
		return cerr
	}
	dir, name, c, cerr := connect(g)
	if cerr != nil {
		return cerr
	}
	// The route list decides what may be called. It is not taken stale here.
	spec, cerr := loadSpec(c, cachePath(dir, name), false, false, stderr)
	if cerr != nil {
		return cerr
	}
	// The route list names no HEAD operations. HEAD reads the data of GET
	// and the server answers it without the body.
	look := method
	if method == "HEAD" {
		look = "GET"
	}
	decoded, op, cerr := gateCheck(c, spec, cachePath(dir, name), method, look, path, stderr)
	if cerr != nil {
		return cerr
	}
	call := &apiCall{
		method: method, path: path, decodedPath: decoded, query: query,
		body: body, contentType: ctype, out: out,
	}
	if note := applyLimit(op, call.query, g.limit); note != "" {
		// The note goes out before the gate, so it also stands before a plan.
		io.WriteString(stdout, note+"\n")
	} else if g.limit > 0 {
		// The limit went into the query, so the table prints every row
		// that comes instead of cutting at its short length.
		tableFull = true
	}
	return careRun(g, dir, name, c, op, call, stdout, stderr)
}

// decodePath checks the path argument of a call and returns the path decoded,
// without its query. The server decodes percent escapes before it routes, so
// this program matches and groups on the decoded segments. A path that the
// two sides could read differently is refused before anything is sent: a #
// starts a fragment the server never sees, a backslash or a control character
// can read as a separator elsewhere, an empty or dot segment can collapse,
// and an escape that decodes to / changes the segments. An escape that only
// spells a letter, digit, - . _ or ~ is refused too, because it writes the
// same character in a second way. So is an escape that decodes to #, a
// backslash or a control character. An escape that is needed, such as %20 in
// an id, keeps working and is decoded.
func decodePath(raw string) (string, *cliError) {
	if strings.Contains(raw, "#") {
		return "", errf(exitUsage, "The path must not contain #. Everything behind # is not sent to the server.")
	}
	path := raw
	if i := strings.Index(path, "?"); i >= 0 {
		path = path[:i]
	}
	if !strings.HasPrefix(path, "/") {
		return "", errf(exitUsage, "The path needs a leading /: %s", path)
	}
	for _, r := range path {
		switch {
		case r == '\\':
			return "", errf(exitUsage, "The path must not contain a backslash. Use / between the segments.")
		case r < 0x20 || r == 0x7f:
			return "", errf(exitUsage, "The path must not contain a control character.")
		}
	}
	if path != "/" {
		for _, seg := range strings.Split(path[1:], "/") {
			switch seg {
			case "":
				return "", errf(exitUsage, "The path has an empty segment. Remove the extra /.")
			case ".", "..":
				return "", errf(exitUsage, "The path has a %s segment. It can be read as another path.", seg)
			}
		}
	}
	var b strings.Builder
	for i := 0; i < len(path); i++ {
		c := path[i]
		if c != '%' {
			b.WriteByte(c)
			continue
		}
		if i+2 >= len(path) || !isHexDigit(path[i+1]) || !isHexDigit(path[i+2]) {
			return "", errf(exitUsage, "The path has a percent escape that is not complete: %s", path)
		}
		v := hexValue(path[i+1])<<4 | hexValue(path[i+2])
		esc := path[i : i+3]
		i += 2
		switch {
		case v == '/':
			return "", errf(exitUsage, "The path escape %s decodes to /. It would change the segments.", esc)
		case v == '#' || v == '\\' || v < 0x20 || v == 0x7f:
			return "", errf(exitUsage, "The path escape %s decodes to a character the path must not contain.", esc)
		case isUnreserved(v):
			return "", errf(exitUsage, "The path escape %s writes %q, which needs no escape. Write the character itself.", esc, rune(v))
		}
		b.WriteByte(v)
	}
	return b.String(), nil
}

// isHexDigit says a byte is a hex digit of a percent escape.
func isHexDigit(c byte) bool {
	return '0' <= c && c <= '9' || 'a' <= c && c <= 'f' || 'A' <= c && c <= 'F'
}

// hexValue reads the value of a hex digit.
func hexValue(c byte) byte {
	switch {
	case '0' <= c && c <= '9':
		return c - '0'
	case 'a' <= c && c <= 'f':
		return c - 'a' + 10
	default:
		return c - 'A' + 10
	}
}

// isUnreserved says a byte needs no percent escape in a path segment.
func isUnreserved(c byte) bool {
	switch {
	case 'a' <= c && c <= 'z', 'A' <= c && c <= 'Z', '0' <= c && c <= '9':
		return true
	}
	return c == '-' || c == '.' || c == '_' || c == '~'
}

// addQuery adds one name=value pair to the query.
func addQuery(query url.Values, pair string) *cliError {
	k, v, ok := strings.Cut(pair, "=")
	if !ok || k == "" {
		return errf(exitUsage, "A query pair needs name=value: %s", pair)
	}
	query.Add(k, v)
	return nil
}

// readBodySource reads a body file, or standard input when path is "-" and
// stdin is given. It reads at most maxAnswerBytes and says when the source
// is larger, so a huge file never fills memory.
func readBodySource(path string, stdin *os.File) ([]byte, error) {
	var r io.Reader
	if path == "-" && stdin != nil {
		r = stdin
	} else {
		f, err := os.Open(path)
		if err != nil {
			return nil, err
		}
		defer f.Close()
		r = f
	}
	b, err := io.ReadAll(io.LimitReader(r, maxAnswerBytes+1))
	if err != nil {
		return nil, err
	}
	if len(b) > maxAnswerBytes {
		return nil, errors.New("the source is larger than 16 MiB, and this program sends at most 16 MiB")
	}
	return b, nil
}
