package main

import (
	"fmt"
	"io"
	"net/url"
	"strings"
)

// riskyGroups are the groups whose writes change nothing without a plan and
// a yes. Everything else runs at once.
var riskyGroups = map[string]bool{
	groupDelete: true, groupSettings: true, groupApprove: true,
	groupPlugins: true, groupAdmin: true,
}

// secretBodyFields are the body fields whose value never goes on a command
// line. A body that holds one is read from --body-file instead.
var secretBodyFields = map[string]bool{
	"password": true, "current": true, "new": true, "key": true,
	"token": true, "secret": true, "apikey": true, "api_key": true,
}

// nestedSecretFields are the secret fields that count at every depth of a
// body, not only at the top. A nested password or token reads the same in a
// shell history as a top-level one. The words current, new and key stay a
// top-level check, because they name ordinary fields in nested objects.
var nestedSecretFields = map[string]bool{
	"password": true, "token": true, "secret": true, "apikey": true, "api_key": true,
}

// apiCall is one call of the general command, ready to send.
type apiCall struct {
	method      string
	path        string // as sent, with its escapes
	decodedPath string // the same path decoded, used to match and group
	query       url.Values
	body        []byte
	contentType string
	out         string // the --out file, empty for standard output
	// printer prints the answer of a command that has its own short texts.
	// nil prints the answer like every other call. With --json the printer
	// still prints the JSON of the server, unchanged.
	printer func(w io.Writer, resp *response, jsonOut bool) *cliError
	// planNote prints a short text above the plan id when the gate shows a
	// plan. It reads the preview answer. nil prints no extra text.
	planNote func(w io.Writer, preview []byte)
}

// matchPath is the path used to match the route list and to work out the
// group: the decoded path when the call was validated, else the path as
// given.
func (c *apiCall) matchPath() string {
	if c.decodedPath != "" {
		return c.decodedPath
	}
	return c.path
}

// careDecision is what the gate decided for one call.
type careDecision struct {
	group    string
	known    bool // the group rules know the route
	needsYes bool
	reveal   bool // the yes is for --reveal-to on a read
}

// groupText names the group for a person, or says it is unknown.
func (d careDecision) groupText() string {
	if !d.known {
		return "unknown"
	}
	return d.group
}

// decideCare works out what the gate does with one call. A read runs at
// once, also in the risky groups, except when
// --reveal-to writes its secrets to a file. A write runs at once only in a
// free group of a known route. Anything unknown takes the stricter answer.
// The group comes from the pattern of the matched route and from the real
// path, and the stricter of the two wins.
func decideCare(g *globals, op *routeOp, call *apiCall) careDecision {
	pattern := call.matchPath()
	if op != nil {
		pattern = op.Path
	}
	group, known := careGroup(call.method, pattern, call.matchPath())
	d := careDecision{group: group, known: known}
	risky := known && riskyGroups[group]
	if g.revealTo != "" && (call.method == "GET" || call.method == "HEAD") && (!known || risky) {
		// A read that writes secrets to a file is not a plain read.
		d.needsYes = true
		d.reveal = true
		return d
	}
	if call.method == "GET" || call.method == "HEAD" {
		return d
	}
	// A write.
	if !known || risky {
		d.needsYes = true
	}
	return d
}

// bodySecretField returns the name of a non-empty secret field in a JSON
// body, or "" when there is none. The top level checks every secret field.
// Deeper objects and arrays check the nested secret fields only.
func bodySecretField(body []byte) string {
	var v any
	if decodeJSON(body, &v) != nil {
		return ""
	}
	return secretFieldIn(v, true)
}

// secretFieldIn walks a decoded body and returns the name of the first
// non-empty secret field it finds. Top marks the top level, which checks
// every secret field; deeper levels check the nested secret fields.
func secretFieldIn(v any, top bool) string {
	switch t := v.(type) {
	case map[string]any:
		for k, item := range t {
			lower := strings.ToLower(k)
			check := nestedSecretFields[lower]
			if top {
				check = secretBodyFields[lower]
			}
			if check && secretValueSet(item) {
				return k
			}
			if name := secretFieldIn(item, false); name != "" {
				return name
			}
		}
	case []any:
		for _, item := range t {
			if name := secretFieldIn(item, false); name != "" {
				return name
			}
		}
	}
	return ""
}

// secretValueSet says a field value is present: not null and not an empty
// string. Any other value counts, so a number or an object in a secret field
// is treated as a secret too.
func secretValueSet(v any) bool {
	switch t := v.(type) {
	case nil:
		return false
	case string:
		return t != ""
	default:
		return true
	}
}

// hideBodySecrets prepares a request body for display: every secret field
// shows as (hidden) and key texts are scrubbed, like every other output. The
// list is the union of the body rule and the answer rule, so nothing secret
// prints in a plan or a dry run.
func hideBodySecrets(v any) any {
	switch t := v.(type) {
	case map[string]any:
		out := make(map[string]any, len(t))
		for k, val := range t {
			lower := strings.ToLower(k)
			if secretBodyFields[lower] || secretFields[lower] {
				out[k] = "(hidden)"
				continue
			}
			out[k] = hideBodySecrets(val)
		}
		return out
	case []any:
		out := make([]any, len(t))
		for i, val := range t {
			out[i] = hideBodySecrets(val)
		}
		return out
	case string:
		return scrubText(t)
	default:
		return v
	}
}

// showBodyMax is the most of a body the plan and the dry run print. A
// large upload would otherwise flood the terminal.
const showBodyMax = 4000

// hiddenBodyText returns the body as one line for the plan and the dry run.
// JSON shows with its secret fields hidden. Any other body shows as cleaned
// text, capped at showBodyMax characters, so a binary upload cannot put
// control characters on the terminal or flood it.
func hiddenBodyText(body []byte) string {
	var s string
	var v any
	if decodeJSON(body, &v) == nil {
		if b, err := marshalJSON(hideBodySecrets(v), false); err == nil {
			s = strings.TrimSpace(string(b))
		}
	}
	if s == "" {
		s = outText(string(body))
	}
	r := []rune(s)
	if len(r) > showBodyMax {
		return string(r[:showBodyMax]) + fmt.Sprintf("... (%d bytes in all)", len(body))
	}
	return s
}

// sendCall sends the call. It answers a 202 confirm question only when
// allowConfirm is true, and that holds only for a call that came with a
// matching --yes. Without it the question answer comes back as asked, and
// the caller prints the server text and shows a plan instead. One round
// only: the second answer is final whatever it says.
func sendCall(c *client, call *apiCall, allowConfirm bool) (resp *response, asked *response, cerr *cliError) {
	resp, cerr = c.doBody(call.method, call.path, call.query, call.body, call.contentType)
	if cerr != nil {
		return nil, nil, cerr
	}
	if call.method == "GET" || call.method == "HEAD" {
		return resp, nil, nil
	}
	id := confirmID(resp)
	if id == "" {
		return resp, nil, nil
	}
	if !allowConfirm {
		return nil, resp, nil
	}
	second := *call
	body, err := withConfirm(call.body, id)
	if err != nil {
		return nil, nil, errf(exitFail, "The confirm question cannot be answered: %s. No second call was sent.", err)
	}
	second.body = body
	second.contentType = "application/json"
	resp, cerr = c.doBody(second.method, second.path, second.query, second.body, second.contentType)
	if cerr != nil {
		return nil, nil, cerr
	}
	return resp, nil, nil
}

// careRun is the one gate every call of the general command passes. It runs
// the call at once, shows a dry run, or prints a plan and waits for the yes.
func careRun(g *globals, dir, name string, c *client, op *routeOp, call *apiCall, stdout, stderr io.Writer) *cliError {
	dec := decideCare(g, op, call)
	if g.dryRun {
		if g.yes != "" {
			return errf(exitUsage, "Flag --dry-run and --yes do not go together. Run one of them.")
		}
		return runDryRun(g, name, c, op, call, dec, stdout)
	}
	if g.yes != "" {
		// A yes always runs the plan with that id, also for a write of a
		// free group. Only a call that came with a matching yes may answer
		// a confirm question of the server.
		return runWithYes(g, dir, name, c, op, call, dec, stdout, stderr)
	}
	if !dec.needsYes {
		resp, asked, cerr := sendCall(c, call, false)
		if cerr != nil {
			return cerr
		}
		if asked != nil {
			// The server asks a question. It is not answered here: the
			// server text prints, a plan is stored and shown, and the run
			// ends with exit 10.
			if text := confirmTextOf(asked); text != "" {
				fmt.Fprintln(stdout, outText(text))
			}
			return showPlan(g, dir, name, c, call, dec, stdout)
		}
		return finishCall(g, c, op, call, resp, stdout, stderr)
	}
	return showPlan(g, dir, name, c, call, dec, stdout)
}

// finishCall handles the answer of a call that ran: paging, the output file
// or the reveal file, the printed answer, and the jobs it queued.
func finishCall(g *globals, c *client, op *routeOp, call *apiCall, resp *response, stdout, stderr io.Writer) *cliError {
	// Each answer starts with no count line printed and no total known, so
	// one list never gets two count lines that contradict each other.
	tableCutAnnounced = false
	answerTotal = -1
	if g.all {
		merged, notes, cerr := pageAll(c, op, call, resp, g.limit)
		if cerr != nil {
			return cerr
		}
		resp = merged
		for _, n := range notes {
			fmt.Fprintln(stdout, n)
		}
	}
	if g.revealTo != "" {
		if cerr := writeRevealFile(g.revealTo, resp); cerr != nil {
			return cerr
		}
		fmt.Fprintf(stdout, "The full answer is in %s.\n", outText(g.revealTo))
		return nil
	}
	if call.out != "" {
		return writeAnswerFile(call.out, resp)
	}
	if call.method == "HEAD" {
		printHead(stdout, resp, g.json)
		return nil
	}
	// The total of the answer lets a table that cuts its rows say how many
	// there are in all, not only how many came.
	if _, _, total, ok := listShape(resp); ok {
		answerTotal = total
	}
	if call.printer != nil {
		if cerr := call.printer(stdout, resp, g.json); cerr != nil {
			return cerr
		}
	} else {
		cerr := printAnswer(stdout, resp, g.json)
		if cerr != nil {
			return cerr
		}
	}
	// A table that cut its rows already printed the count line with the
	// flags, so the gate prints no second one beside it.
	if note := cutListNote(resp); note != "" && !g.all && !tableCutAnnounced {
		fmt.Fprintln(stdout, note)
	}
	return afterAnswer(g, c, resp, stdout)
}

// afterAnswer waits for the jobs of an answer when --wait asks, and says
// when a job was queued without it.
func afterAnswer(g *globals, c *client, resp *response, stdout io.Writer) *cliError {
	ids := jobIDsOf(resp)
	if len(ids) == 0 {
		return nil
	}
	if !g.wait {
		for _, id := range ids {
			fmt.Fprintf(stdout, "Queued job %s.\n", outText(id))
		}
		return nil
	}
	return waitJobs(g, c, ids, stdout)
}

// gateCheck is the one check every call passes before the care gate. It
// decodes the path, refuses a closed place, matches the route list and
// refuses a closed pattern. The route list is read once more when the path
// is unknown to it. lookMethod is the method the list is matched with: HEAD
// matches as GET, because the list names no HEAD operations. Pass a nil spec
// to run only the path and place checks, before the server is connected: a
// closed route then costs no request. It returns the decoded path and the
// matched operation.
func gateCheck(c *client, spec *serverSpec, cacheFile, method, lookMethod, rawPath string, stderr io.Writer) (decoded string, op *routeOp, cerr *cliError) {
	decoded, cerr = decodePath(rawPath)
	if cerr != nil {
		return
	}
	if class, ok := places.placeOf(method, decoded); ok && class != "api" {
		cerr = errf(exitNoRight, "%s %s is closed for a key. %s", method, outText(decoded), placeText[class])
		return
	}
	if spec == nil {
		// Only the path and place checks, before the server is connected.
		return
	}
	op = spec.match(lookMethod, decoded)
	if op == nil {
		if !spec.pathKnown(decoded) {
			spec, cerr = loadSpec(c, cacheFile, true, false, stderr)
			if cerr != nil {
				return
			}
			op = spec.match(lookMethod, decoded)
		}
		if op == nil {
			cerr = errf(exitNotFound, "This server has no such route. Try: holyarrs-cli routes <words>")
			return
		}
	}
	// The place of the matched pattern wins over an open real path, so an
	// id can never open a closed route.
	if class, ok := places.placeOf(op.Method, op.Path); ok && class != "api" {
		cerr = errf(exitNoRight, "%s %s is closed for a key. %s", method, outText(op.Path), placeText[class])
		return
	}
	return
}
