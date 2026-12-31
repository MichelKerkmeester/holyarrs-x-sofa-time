package main

import (
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"time"
)

// planLifetime is how long a plan id works.
const planLifetime = 10 * time.Minute

// planNow is the clock of the plans. Tests move it.
var planNow = time.Now

// planRecord is what a plan file holds: the hash and the end time, never a
// body and never a preview.
type planRecord struct {
	Hash    string    `json:"hash"`
	Expires time.Time `json:"expires"`
}

// planPath is the file of one plan id. The id is checked before it is used
// as a file name.
func planPath(dir, id string) string {
	return filepath.Join(dir, "plans", id+".json")
}

// validPlanID says the id is the hex hash the program makes, so it is safe
// as a file name and cannot point outside the plans folder.
func validPlanID(id string) bool {
	if len(id) != 64 {
		return false
	}
	for _, r := range id {
		if !('0' <= r && r <= '9') && !('a' <= r && r <= 'f') {
			return false
		}
	}
	return true
}

// planID hashes the server, method, path, query, body, preview and reveal
// file into one id. Every part carries its length, so parts cannot blur into
// each other. The reveal file is part of the hash so a yes for one file
// never works for another.
func planID(server, method, path string, query url.Values, body, preview []byte, revealTo string) string {
	h := sha256.New()
	for _, part := range []string{server, method, path, query.Encode(), string(body), string(preview), revealTo} {
		fmt.Fprintf(h, "%d:", len(part))
		h.Write([]byte(part))
	}
	return hex.EncodeToString(h.Sum(nil))
}

// savePlan writes one plan file with mode 0600 through a new file and a
// rename.
func savePlan(dir, id string, rec planRecord) error {
	if err := os.MkdirAll(filepath.Join(dir, "plans"), 0o700); err != nil {
		return err
	}
	b, err := marshalJSON(rec, false)
	if err != nil {
		return err
	}
	return writeFileAtomic(planPath(dir, id), b)
}

// loadPlan reads one plan file.
func loadPlan(dir, id string) (planRecord, error) {
	var rec planRecord
	b, err := os.ReadFile(planPath(dir, id))
	if err != nil {
		return rec, err
	}
	if err := decodeJSON(b, &rec); err != nil {
		return rec, err
	}
	return rec, nil
}

// claimPlan claims the plan of an id in one step and returns the error of
// that step. The step renames the plan file away, so only one run can win
// it: after the first rename the old name is gone, and every other run gets
// an error and sends nothing. A remove is not used for the claim, because on
// some filesystems two concurrent removes of one file can both report
// success. The winner removes the renamed file as cleanup. claimPlan is a
// variable so a test can stub it.
var claimPlan = func(dir, id string) error {
	path := planPath(dir, id)
	taken := path + ".taken"
	if err := os.Rename(path, taken); err != nil {
		return err
	}
	// Cleanup only. The rename already claimed the plan.
	_ = os.Remove(taken)
	return nil
}

// applyFalsePreviews are the write routes whose preview is the same route
// with apply false. The server answers the plan and changes nothing.
var applyFalsePreviews = []string{
	"/api/v1/titles/{id}/delete",
	"/api/v1/titles/delete",
	"/api/v1/titles/{id}/move",
}

// getPreviews are the write routes whose preview is a GET of the same path.
var getPreviews = []string{
	"/api/v1/titles/{id}/rename",
	"/api/v1/rename",
	"/api/v1/library-folders/{id}/tidy",
	"/api/v1/library-folders/{id}/disk-check",
}

// collectionRemovePattern is the write route whose preview is a POST to the
// same path with /preview behind it.
const collectionRemovePattern = "/api/v1/collections/{id}/remove"

// previewCall returns the call that shows what call would do, or nil when
// the route has no preview. A preview never changes anything: it is a read,
// a read-like POST, or the same write with apply false.
func previewCall(call *apiCall) *apiCall {
	if call.method != "POST" {
		return nil
	}
	path := call.matchPath()
	for _, pattern := range applyFalsePreviews {
		if fitScore(pattern, path) >= 0 {
			p := *call
			p.body = withApplyFalse(call.body)
			p.contentType = "application/json"
			return &p
		}
	}
	for _, pattern := range getPreviews {
		if fitScore(pattern, path) >= 0 {
			return &apiCall{method: "GET", path: call.path, decodedPath: call.decodedPath, query: call.query}
		}
	}
	if fitScore(collectionRemovePattern, path) >= 0 {
		p := *call
		p.path = call.path + "/preview"
		p.decodedPath = path + "/preview"
		return &p
	}
	return nil
}

// withApplyFalse returns the body with apply set to false, so a preview of a
// write cannot apply it even when the body asked for apply true. Every
// spelling of the name goes first, because the server reads it without
// looking at capitals.
func withApplyFalse(body []byte) []byte {
	var m map[string]any
	if len(body) > 0 && decodeJSON(body, &m) == nil && m != nil {
		for k := range m {
			if strings.EqualFold(k, "apply") {
				delete(m, k)
			}
		}
		m["apply"] = false
		if b, err := marshalJSON(m, false); err == nil {
			return b
		}
	}
	b, _ := marshalJSON(map[string]any{"apply": false}, false)
	return b
}

// previewJobLimit is how long a preview waits for its job to end. The real
// move route answers 202 with a new job id on every call and holds the plan
// as the result of that job. Tests shorten the wait.
var previewJobLimit = 30 * time.Second

// previewJobResult polls one job of a preview until it ends and returns the
// marshaled result. The result is the preview: it holds no job id and no
// times, so two previews of the same call come out equal. The polls are GET
// only, and one deadline holds for the whole wait.
func previewJobResult(c *client, id string, deadline time.Time) ([]byte, *cliError) {
	poll := 0
	for {
		if time.Now().After(deadline) {
			return nil, errf(exitJobRunning, "The preview job %s still runs after %s. No plan was made. Check it with: holyarrs-cli api GET /api/v1/jobs/%s", outText(id), limitText(previewJobLimit), outText(id))
		}
		time.Sleep(pollDelay(poll))
		poll++
		resp, cerr := c.do("GET", "/api/v1/jobs/"+url.PathEscape(id), nil)
		if cerr != nil {
			return nil, cerr
		}
		state, errText := jobState(resp)
		switch state {
		case "done":
			var m map[string]any
			if decodeJSON(resp.body, &m) != nil {
				return nil, errf(exitFail, "The preview job %s ended without a readable answer. No plan was made.", outText(id))
			}
			result, ok := fieldFold(m, "result")
			if !ok || result == nil {
				return nil, errf(exitFail, "The preview job %s ended without a result. No plan was made.", outText(id))
			}
			b, err := marshalJSON(result, false)
			if err != nil {
				return nil, errf(exitFail, "Cannot read the result of the preview job %s. No plan was made.", outText(id))
			}
			return bytes.TrimSpace(b), nil
		case "failed":
			return nil, errf(exitFail, "The preview job %s failed: %s. No plan was made.", outText(id), outText(errText))
		case "cancelled":
			return nil, errf(exitFail, "The preview job %s was cancelled. No plan was made.", outText(id))
		}
		// Queued, running or an unknown state: poll again.
	}
}

// sendPreview sends the preview of a call and returns its answer. It returns
// sent false when the route has no preview. A preview that answers 202 with a
// job id holds its plan in the job, so the preview is the result of the job
// and not the 202 answer: the id is new on every call.
func sendPreview(c *client, call *apiCall) (preview []byte, sent bool, cerr *cliError) {
	p := previewCall(call)
	if p == nil {
		return nil, false, nil
	}
	resp, cerr := c.doBody(p.method, p.path, p.query, p.body, p.contentType)
	if cerr != nil {
		return nil, false, cerr
	}
	ids := jobIDsOf(resp)
	if resp.status == 202 && len(ids) > 0 {
		deadline := time.Now().Add(previewJobLimit)
		results := make([]any, 0, len(ids))
		for _, id := range ids {
			b, cerr := previewJobResult(c, id, deadline)
			if cerr != nil {
				return nil, false, cerr
			}
			var v any
			if decodeJSON(b, &v) != nil {
				return nil, false, errf(exitFail, "Cannot read the result of the preview job %s. No plan was made.", outText(id))
			}
			results = append(results, v)
		}
		var out any
		if len(results) == 1 {
			out = results[0]
		} else {
			out = results
		}
		b, err := marshalJSON(out, false)
		if err != nil {
			return nil, false, errf(exitFail, "Cannot read the preview result. No plan was made.")
		}
		return bytes.TrimSpace(b), true, nil
	}
	return resp.body, true, nil
}

// printPreview prints a preview answer with secrets hidden, like every
// other answer.
func printPreview(w io.Writer, body []byte) {
	var v any
	if decodeJSON(body, &v) == nil {
		printJSON(w, v)
		return
	}
	fmt.Fprintf(w, "%s\n", outText(string(body)))
}

// hiddenQueryText renders the query for the plan and the dry run. The value
// of a secret field shows as (hidden), like in a body, and key texts are
// scrubbed. The names stay, so the person sees what is sent.
func hiddenQueryText(query url.Values) string {
	q := url.Values{}
	for k, vs := range query {
		lower := strings.ToLower(k)
		if secretBodyFields[lower] || secretFields[lower] {
			q[k] = []string{"(hidden)"}
			continue
		}
		q[k] = append([]string(nil), vs...)
	}
	s := q.Encode()
	s = strings.ReplaceAll(s, "%28hidden%29", "(hidden)")
	return scrubText(s)
}

// showCallParts prints the parts of the call the person agrees to, beside
// the method, the path and the body: the query with its secrets hidden, the
// content type when it is not JSON, and the files the answer goes to.
// revealShown says the reveal file was already named, so it is not named
// twice. The out file is not named when a reveal file takes the answer.
func showCallParts(w io.Writer, call *apiCall, revealTo string, revealShown bool) {
	if len(call.query) > 0 {
		fmt.Fprintf(w, "Query: %s\n", hiddenQueryText(call.query))
	}
	if call.contentType != "" && !strings.EqualFold(call.contentType, "application/json") {
		fmt.Fprintf(w, "Content-Type: %s\n", outText(call.contentType))
	}
	if revealTo != "" && !revealShown {
		fmt.Fprintf(w, "The full answer goes to %s with secrets shown.\n", outText(revealTo))
	}
	if call.out != "" && revealTo == "" {
		fmt.Fprintf(w, "The answer goes to %s.\n", outText(call.out))
	}
}

// printPlan prints the plan of a call with its id.
func printPlan(name string, call *apiCall, dec careDecision, id string, preview []byte, revealTo string, stdout io.Writer) {
	if call.planNote != nil && len(preview) > 0 {
		call.planNote(stdout, preview)
	}
	if dec.reveal {
		fmt.Fprintf(stdout, "Plan: this writes the secrets of %s to %s, in group %s. Add --yes %s after the person says yes.\n",
			outText(call.path), outText(revealTo), outText(dec.groupText()), id)
		showCallParts(stdout, call, revealTo, true)
		return
	}
	fmt.Fprintf(stdout, "Plan: %s %s on %s. Group: %s. Nothing is changed yet. To run it after the person says yes, add --yes %s.\n",
		call.method, outText(call.path), outText(name), outText(dec.groupText()), id)
	showCallParts(stdout, call, revealTo, false)
	if len(call.body) > 0 {
		fmt.Fprintf(stdout, "Body: %s\n", hiddenBodyText(call.body))
	}
	if len(preview) > 0 {
		fmt.Fprintln(stdout, "Preview:")
		printPreview(stdout, preview)
	}
}

// showPlan stores a new plan for the call, prints it and ends with exit 10.
// Nothing that changes anything has been sent: only the preview, which
// changes nothing by construction.
func showPlan(g *globals, dir, name string, c *client, call *apiCall, dec careDecision, stdout io.Writer) *cliError {
	preview, _, cerr := sendPreview(c, call)
	if cerr != nil {
		return cerr
	}
	id := planID(c.base, call.method, call.path, call.query, call.body, preview, g.revealTo)
	rec := planRecord{Hash: id, Expires: planNow().Add(planLifetime)}
	if err := savePlan(dir, id, rec); err != nil {
		return errf(exitFail, "Cannot save the plan: %s", err)
	}
	printPlan(name, call, dec, id, preview, g.revealTo, stdout)
	return errf(exitYesNeeded, "")
}

// runWithYes checks the plan id, sends the call when it matches and ends
// with exit 10 when it does not. The id works once, for 10 minutes, and only
// for the same request on the same server with the same preview.
func runWithYes(g *globals, dir, name string, c *client, op *routeOp, call *apiCall, dec careDecision, stdout, stderr io.Writer) *cliError {
	unknown := func() *cliError {
		fmt.Fprintln(stdout, "That plan is unknown, used or older than 10 minutes. Run the command without --yes.")
		return errf(exitYesNeeded, "")
	}
	id := g.yes
	if !validPlanID(id) {
		return unknown()
	}
	rec, err := loadPlan(dir, id)
	if err != nil || rec.Hash != id {
		return unknown()
	}
	if planNow().After(rec.Expires) {
		// The plan is refused either way. Removing it is only cleanup, so
		// the error of that remove does not change the answer.
		_ = os.Remove(planPath(dir, id))
		return unknown()
	}
	// The same request and the same preview must come out again.
	preview, _, cerr := sendPreview(c, call)
	if cerr != nil {
		return cerr
	}
	got := planID(c.base, call.method, call.path, call.query, call.body, preview, g.revealTo)
	if got != id {
		// The request or the preview changed. Store and show the new plan.
		rec = planRecord{Hash: got, Expires: planNow().Add(planLifetime)}
		if err := savePlan(dir, got, rec); err != nil {
			return errf(exitFail, "Cannot save the plan: %s", err)
		}
		fmt.Fprintln(stdout, "The plan changed since it was shown. Read the new one.")
		printPlan(name, call, dec, got, preview, g.revealTo, stdout)
		return errf(exitYesNeeded, "")
	}
	// The plan matches. It works once, so it is claimed in one step before
	// the call is sent: a failed write is never sent again with the same
	// id, and two runs that start at the same time cannot both win the
	// claim. The run that loses the claim sends nothing.
	if err := claimPlan(dir, id); err != nil {
		if errors.Is(err, os.ErrNotExist) {
			return unknown()
		}
		return errf(exitFail, "Cannot claim the plan: %s", err)
	}
	resp, _, cerr := sendCall(c, call, true)
	if cerr != nil {
		return cerr
	}
	return finishCall(g, c, op, call, resp, stdout, stderr)
}

// runDryRun shows what the call would send and sends no change, for every
// group. The preview is sent where one exists, because it changes nothing.
func runDryRun(g *globals, name string, c *client, op *routeOp, call *apiCall, dec careDecision, stdout io.Writer) *cliError {
	preview, _, cerr := sendPreview(c, call)
	if cerr != nil {
		return cerr
	}
	fmt.Fprintf(stdout, "Dry run: %s %s on %s.\n", call.method, outText(call.path), outText(name))
	scope := op.Scope
	if scope == "" {
		scope = "unknown"
	}
	fmt.Fprintf(stdout, "Group: %s. Scope: %s.\n", outText(dec.groupText()), outText(scope))
	showCallParts(stdout, call, g.revealTo, true)
	if len(call.body) > 0 {
		fmt.Fprintf(stdout, "Body: %s\n", hiddenBodyText(call.body))
	}
	if g.revealTo != "" {
		fmt.Fprintf(stdout, "The answer would go to %s with secrets shown.\n", outText(g.revealTo))
	}
	if len(preview) > 0 && !dec.reveal {
		fmt.Fprintln(stdout, "Preview:")
		printPreview(stdout, preview)
	}
	fmt.Fprintln(stdout, "Dry run: nothing was sent that changes anything.")
	return nil
}
