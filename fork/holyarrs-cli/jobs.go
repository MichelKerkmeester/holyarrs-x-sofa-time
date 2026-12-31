package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net/url"
	"strings"
	"time"
)

// pollDelays are the waits between job polls: after 1, 2 and then every 5
// seconds. Tests shorten them.
var pollDelays = []time.Duration{time.Second, 2 * time.Second, 5 * time.Second}

// defaultWaitLimit is how long --wait waits when --timeout was not given.
const defaultWaitLimit = 10 * time.Minute

// pollDelay returns the wait before poll number i.
func pollDelay(i int) time.Duration {
	if i < len(pollDelays) {
		return pollDelays[i]
	}
	return pollDelays[len(pollDelays)-1]
}

// scalarID formats a JSON scalar as a job id for the path.
func scalarID(v any) string {
	switch t := v.(type) {
	case string:
		return t
	case json.Number:
		return t.String()
	case float64:
		return fmt.Sprintf("%v", t)
	}
	return ""
}

// jobIDsOf reads the job ids of an answer: job_id or job_ids.
func jobIDsOf(resp *response) []string {
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return nil
	}
	var ids []string
	if v, ok := m["job_id"]; ok {
		if s := scalarID(v); s != "" {
			ids = append(ids, s)
		}
	}
	if v, ok := m["job_ids"]; ok {
		if list, ok := v.([]any); ok {
			for _, item := range list {
				if s := scalarID(item); s != "" {
					ids = append(ids, s)
				}
			}
		}
	}
	return ids
}

// fieldFold reads a field of a JSON object ignoring case. The job answer
// names its fields the way Go writes them, and the route schema writes them
// lowercase, so both are accepted.
func fieldFold(m map[string]any, name string) (any, bool) {
	for k, v := range m {
		if strings.EqualFold(k, name) {
			return v, true
		}
	}
	return nil, false
}

// jobState reads the state and the error text of a job answer.
func jobState(resp *response) (state, errText string) {
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return "", ""
	}
	if v, ok := fieldFold(m, "state"); ok {
		if s, ok := v.(string); ok {
			state = strings.ToLower(s)
		}
	}
	if v, ok := fieldFold(m, "error"); ok {
		switch t := v.(type) {
		case map[string]any:
			if mv, ok := fieldFold(t, "message"); ok {
				if s, ok := mv.(string); ok {
					errText = s
				}
			}
		case string:
			errText = t
		}
	}
	return state, errText
}

// limitText names a wait limit for a person: whole minutes when it can,
// else seconds.
func limitText(d time.Duration) string {
	if d >= time.Minute && d%time.Minute == 0 {
		n := int(d / time.Minute)
		if n == 1 {
			return "1 minute"
		}
		return fmt.Sprintf("%d minutes", n)
	}
	n := int(d / time.Second)
	if n == 1 {
		return "1 second"
	}
	return fmt.Sprintf("%d seconds", n)
}

// waitJobs polls every job id of an answer until each ends. One deadline
// holds for the whole wait: the --timeout value when it was given, else ten
// minutes.
func waitJobs(g *globals, c *client, ids []string, stdout io.Writer) *cliError {
	limit := g.timeout
	if !g.timeoutSet {
		limit = defaultWaitLimit
	}
	deadline := time.Now().Add(limit)
	for _, id := range ids {
		if cerr := waitJob(c, id, deadline, limit, stdout); cerr != nil {
			return cerr
		}
	}
	return nil
}

// waitJob polls one job until it is done, failed or cancelled, until the
// account may not read it, or until the deadline passes.
func waitJob(c *client, id string, deadline time.Time, limit time.Duration, stdout io.Writer) *cliError {
	poll := 0
	for {
		if time.Now().After(deadline) {
			fmt.Fprintf(stdout, "Job %s still runs after %s. Check it with: holyarrs-cli api GET /api/v1/jobs/%s\n",
				outText(id), limitText(limit), outText(id))
			return errf(exitJobRunning, "")
		}
		time.Sleep(pollDelay(poll))
		poll++
		resp, cerr := c.do("GET", "/api/v1/jobs/"+url.PathEscape(id), nil)
		if cerr != nil {
			if cerr.status == 403 {
				fmt.Fprintf(stdout, "Queued job %s. Your account may not read jobs.\n", outText(id))
				return nil
			}
			return cerr
		}
		state, errText := jobState(resp)
		switch state {
		case "done":
			fmt.Fprintf(stdout, "Job %s done.\n", outText(id))
			return nil
		case "cancelled":
			fmt.Fprintf(stdout, "Job %s cancelled.\n", outText(id))
			return nil
		case "failed":
			fmt.Fprintf(stdout, "Job %s failed: %s\n", outText(id), outText(errText))
			return errf(exitFail, "")
		}
		// queued, running or an unknown state: poll again.
	}
}
