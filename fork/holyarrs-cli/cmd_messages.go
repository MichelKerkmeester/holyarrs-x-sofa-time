package main

import (
	"fmt"
	"io"
	"net/url"
)

// The messages command reads GET /api/v1/messages and marks messages read
// with POST /api/v1/messages/read. The list answer is built in
// app/backend/internal/requests/routes_asks.go:733 from Message rows
// (app/backend/internal/requests/views.go:425), newest first
// (store_views.go:16). The read route answers 204 with no body
// (routes_messages.go:39) and sits in group see (group.go:37), so it runs at
// once.

const messagesUsage = "Run: holyarrs-cli messages [read]"

// cmdMessages runs messages and messages read.
func cmdMessages(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	if len(args) == 0 {
		return cmdMessagesList(g, stdout, stderr)
	}
	if args[0] == "read" {
		return cmdMessagesRead(g, args[1:], stdout, stderr)
	}
	return errf(exitUsage, "Unknown messages action %s. %s", outText(args[0]), messagesUsage)
}

// cmdMessagesList runs messages. It reads GET /api/v1/messages and prints
// the rows as a table, unread first.
func cmdMessagesList(g *globals, stdout, stderr io.Writer) *cliError {
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	query := url.Values{}
	if cerr := applyLimitFlag(spec, "GET", "/api/v1/messages", query, g.limit); cerr != nil {
		return cerr
	}
	return nameRight(spec, "GET", "/api/v1/messages", gateCall(g, dir, name, c, spec, "GET", "/api/v1/messages", query, nil, "", printMessages, nil, stdout, stderr))
}

// printMessages prints the messages answer as a table. Unread rows come
// first, keeping the order of the server inside each part. The counts beside
// the list are named under the table, so no part of the answer is dropped in
// silence.
func printMessages(w io.Writer, resp *response, jsonOut bool) *cliError {
	if jsonOut {
		return printAnswer(w, resp, true)
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return printAnswer(w, resp, false)
	}
	list, ok := m["messages"].([]any)
	if !ok {
		return printAnswer(w, resp, false)
	}
	if len(list) == 0 {
		fmt.Fprintln(w, "No messages.")
	} else {
		var unread, read []map[string]any
		for _, item := range list {
			msg, ok := item.(map[string]any)
			if !ok {
				continue
			}
			if _, ok := msg["read_at"]; ok {
				read = append(read, msg)
			} else {
				unread = append(unread, msg)
			}
		}
		head := []string{"ID", "When", "Kind", "Text", "Read"}
		rows := make([][]string, 0, len(list))
		for _, msg := range append(unread, read...) {
			id, _ := numField(msg, "id")
			readCell := "not yet"
			if at := strFieldFold(msg, "read_at"); at != "" {
				readCell = localTimeText(at)
			}
			rows = append(rows, []string{
				fmt.Sprintf("%d", id),
				localTimeText(strFieldFold(msg, "created_at")),
				strFieldFold(msg, "kind"),
				strFieldFold(msg, "text"),
				readCell,
			})
		}
		head, rows = dropEmptyColumns(head, rows)
		printTable(w, head, rows)
	}
	if n, ok := numField(m, "unread"); ok {
		fmt.Fprintf(w, "Unread: %d.\n", n)
	}
	if n, ok := numField(m, "waiting"); ok {
		fmt.Fprintf(w, "Requests waiting: %d.\n", n)
	}
	if n, ok := numField(m, "reports_open"); ok {
		fmt.Fprintf(w, "Reports open: %d.\n", n)
	}
	return nil
}

// cmdMessagesRead runs messages read. It posts to POST /api/v1/messages/read
// with no body, which marks every message read (routes_messages.go:11).
func cmdMessagesRead(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	if cerr := noLimitFlag(g); cerr != nil {
		return cerr
	}
	if len(args) != 0 {
		return errf(exitUsage, "Run: holyarrs-cli messages read")
	}
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	return nameRight(spec, "POST", "/api/v1/messages/read", gateCall(g, dir, name, c, spec, "POST", "/api/v1/messages/read", nil, nil, "", printMessagesRead, nil, stdout, stderr))
}

// printMessagesRead prints the answer of messages read. The route answers
// 204 with no body, so the plain text says what was done and --json prints
// the status, the way printHead does for a head answer.
func printMessagesRead(w io.Writer, resp *response, jsonOut bool) *cliError {
	if jsonOut {
		printJSON(w, map[string]any{"status": resp.status})
		return nil
	}
	fmt.Fprintln(w, "Marked all messages read.")
	return nil
}
