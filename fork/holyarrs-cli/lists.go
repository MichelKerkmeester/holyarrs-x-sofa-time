package main

import (
	"encoding/json"
	"fmt"
	"net/url"
	"strconv"
)

// maxAllRows caps the rows --all collects. Above it the program stops and
// says so.
const maxAllRows = 10000

// hasQueryParam says the operation names a query parameter.
func hasQueryParam(op *routeOp, name string) bool {
	if op == nil {
		return false
	}
	for _, p := range op.Params {
		if p.In == "query" && p.Name == name {
			return true
		}
	}
	return false
}

// applyLimit adds --limit to the query when the route has a limit
// parameter. It returns a note for a route without one.
func applyLimit(op *routeOp, query url.Values, limit int) string {
	if limit <= 0 {
		return ""
	}
	if !hasQueryParam(op, "limit") {
		return "This route has no limit parameter. --limit is not used."
	}
	query.Set("limit", strconv.Itoa(limit))
	return ""
}

// numField reads a numeric field of a JSON object, ignoring case.
func numField(m map[string]any, name string) (int64, bool) {
	v, ok := fieldFold(m, name)
	if !ok {
		return 0, false
	}
	switch t := v.(type) {
	case json.Number:
		n, err := t.Int64()
		return n, err == nil
	case float64:
		return int64(t), true
	case string:
		n, err := strconv.ParseInt(t, 10, 64)
		return n, err == nil
	}
	return 0, false
}

// listShape reads a paged list answer: an object with a numeric total and
// exactly one array field holding the rows. It returns the field name, the
// rows and the total.
func listShape(resp *response) (field string, rows []any, total int64, ok bool) {
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return "", nil, 0, false
	}
	t, ok := numField(m, "total")
	if !ok || t < 0 {
		return "", nil, 0, false
	}
	for k, v := range m {
		list, isList := v.([]any)
		if !isList {
			continue
		}
		if field != "" {
			// Two list fields: which one pages is not clear.
			return "", nil, 0, false
		}
		field, rows = k, list
	}
	if field == "" {
		return "", nil, 0, false
	}
	return field, rows, t, true
}

// pageAll pages a list answer with offset while the answer has a total, up
// to maxAllRows rows. It returns the merged answer and the notes to print.
// An answer without paging comes back unchanged with a note.
func pageAll(c *client, op *routeOp, call *apiCall, first *response, limit int) (*response, []string, *cliError) {
	field, rows, total, ok := listShape(first)
	if !ok || int64(len(rows)) >= total {
		if !ok {
			return first, []string{"This answer has no paging. Showing what came."}, nil
		}
		return first, nil, nil
	}
	// The route must take an offset, or the answer must name one, or the
	// pages would repeat themselves.
	if !hasQueryParam(op, "offset") {
		var m map[string]any
		if decodeJSON(first.body, &m) != nil {
			return first, []string{"This answer has no paging. Showing what came."}, nil
		}
		if _, has := fieldFold(m, "offset"); !has {
			return first, []string{"This answer has no paging. Showing what came."}, nil
		}
	}
	all := make([]any, 0, total)
	all = append(all, rows...)
	offset := len(rows)
	for int64(len(all)) < total && len(all) < maxAllRows {
		q := url.Values{}
		for k, vs := range call.query {
			q[k] = append([]string(nil), vs...)
		}
		q.Set("offset", strconv.Itoa(offset))
		resp, cerr := c.doBody(call.method, call.path, q, call.body, call.contentType)
		if cerr != nil {
			return nil, nil, cerr
		}
		_, page, _, ok := listShape(resp)
		if !ok || len(page) == 0 {
			break
		}
		all = append(all, page...)
		offset += len(page)
	}
	var notes []string
	if len(all) >= maxAllRows && int64(len(all)) < total {
		// The cap stopped the paging, not the server.
		all = all[:maxAllRows]
		notes = append(notes, fmt.Sprintf("Stopped at %d rows.", maxAllRows))
	}
	// The merged answer keeps the first page's fields and holds every row.
	var m map[string]any
	if decodeJSON(first.body, &m) != nil {
		return first, notes, nil
	}
	m[field] = all
	body, err := marshalJSON(m, false)
	if err != nil {
		return first, notes, nil
	}
	merged := &response{status: first.status, header: first.header, body: body}
	return merged, notes, nil
}

// cutLine is the one count line a cut list prints: how many rows show of
// how many there are, and the flags that show the rest. The table printer
// and the gate print the same words, so a display cut and a cut of the
// server never read as two counts that contradict each other.
func cutLine(shown, total int) string {
	return fmt.Sprintf("Showing %d of %d. Use --all or --limit.", shown, total)
}

// cutListNote returns the note for an answer whose list the server cut
// short, or "" when the answer is whole or is not a paged list.
func cutListNote(resp *response) string {
	_, rows, total, ok := listShape(resp)
	if !ok || int64(len(rows)) >= total {
		return ""
	}
	return cutLine(len(rows), int(total))
}
