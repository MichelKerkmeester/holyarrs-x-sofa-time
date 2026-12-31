package main

import (
	"io"
	"net/url"
	"strings"
)

// askStates are the states the --state flag of asks takes, as the server
// reads them.
var askStates = map[string]bool{
	"asked": true, "approved": true, "turned_down": true, "available": true,
}

// cmdAsks runs asks with its subcommands. Without a subcommand it lists the
// requests of GET /api/v1/asks. asks approve <id> and asks turn-down <id>
// decide one request. They are group approve, so the gate prints a plan and
// waits for the yes.
func cmdAsks(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	if len(args) == 0 {
		return cmdAsksList(g, args, stdout, stderr)
	}
	switch args[0] {
	case "approve":
		return cmdAsksDecide(g, args[1:], "approve", stdout, stderr)
	case "turn-down":
		return cmdAsksDecide(g, args[1:], "turn-down", stdout, stderr)
	default:
		return cmdAsksList(g, args, stdout, stderr)
	}
}

// cmdAsksList runs asks [--state <s>] [--mine]. It reads GET /api/v1/asks.
func cmdAsksList(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	query := url.Values{}
	waiting := false
	for i := 0; i < len(args); i++ {
		a := args[i]
		switch {
		case a == "--state":
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --state needs one of asked, approved, turned_down or available.")
			}
			i++
			if !askStates[args[i]] {
				return errf(exitUsage, "Flag --state needs one of asked, approved, turned_down or available.")
			}
			query.Set("state", args[i])
			waiting = args[i] == "asked"
		case strings.HasPrefix(a, "--state="):
			st := strings.TrimPrefix(a, "--state=")
			if !askStates[st] {
				return errf(exitUsage, "Flag --state needs one of asked, approved, turned_down or available.")
			}
			query.Set("state", st)
			waiting = st == "asked"
		case a == "--mine":
			query.Set("mine", "1")
		case strings.HasPrefix(a, "-"):
			return errf(exitUsage, "Unknown flag %s. Run: holyarrs-cli asks [--state <s>] [--mine]", a)
		default:
			return errf(exitUsage, "Unknown argument %s. Run: holyarrs-cli asks [--state <s>] [--mine]", a)
		}
	}
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	if cerr := applyLimitFlag(spec, "GET", "/api/v1/asks", query, g.limit); cerr != nil {
		return cerr
	}
	return gateCall(g, dir, name, c, spec, "GET", "/api/v1/asks", query, nil, "", printAsksList(waiting), nil, stdout, stderr)
}

// cmdAsksDecide runs asks approve <id> [--note <text>] and asks turn-down
// <id> [--note <text>]. Both post to their route in group approve, so the
// gate prints a plan and ends with exit 10 until the same command runs with
// --yes <id>.
func cmdAsksDecide(g *globals, args []string, action string, stdout, stderr io.Writer) *cliError {
	if cerr := noLimitFlag(g); cerr != nil {
		return cerr
	}
	var positional []string
	body := map[string]any{}
	for i := 0; i < len(args); i++ {
		a := args[i]
		switch {
		case a == "--note":
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --note needs a text.")
			}
			i++
			body["note"] = args[i]
		case strings.HasPrefix(a, "--note="):
			body["note"] = strings.TrimPrefix(a, "--note=")
		case strings.HasPrefix(a, "-"):
			return errf(exitUsage, "Unknown flag %s. Run: holyarrs-cli asks %s <id> [--note <text>]", a, action)
		default:
			positional = append(positional, a)
		}
	}
	if len(positional) != 1 {
		return errf(exitUsage, "Run: holyarrs-cli asks %s <id> [--note <text>]", action)
	}
	id := positional[0]
	var b []byte
	if len(body) > 0 {
		var err error
		b, err = marshalJSON(body, false)
		if err != nil {
			return errf(exitFail, "Cannot build the body: %s", err)
		}
	}
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	path := "/api/v1/asks/" + url.PathEscape(id) + "/" + action
	printer := printApproved
	if action == "turn-down" {
		printer = printTurnedDown
	}
	return gateCall(g, dir, name, c, spec, "POST", path, nil, b, contentTypeOf(b), printer, nil, stdout, stderr)
}

// contentTypeOf returns the content type for a body, or "" when there is none.
func contentTypeOf(b []byte) string {
	if b == nil {
		return ""
	}
	return "application/json"
}
