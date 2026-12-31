package main

import (
	"bytes"
	"errors"
	"strings"
)

// confirmID reads the confirm id of a 202 answer, the way
// webserver.Confirmed asks for it. It is "" when the answer is not a
// confirm question.
func confirmID(resp *response) string {
	if resp.status != 202 {
		return ""
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return ""
	}
	id, ok := m["confirm"].(string)
	if !ok || id == "" {
		return ""
	}
	return id
}

// confirmTextOf reads the text of a confirm question, the words the server
// asks with, or "" when the answer holds none.
func confirmTextOf(resp *response) string {
	if resp.status != 202 {
		return ""
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return ""
	}
	if t, ok := m["text"].(string); ok {
		return t
	}
	return ""
}

// withConfirm returns the body of the second call: the original JSON object
// with the confirm id added. An empty body becomes a new object with the id.
// A body that is not a JSON object is refused with an error, because the id
// cannot be added to it without changing the body, and the second call would
// not be the call the person agreed to. Every spelling of the name goes
// first, because the server reads it without looking at capitals. The server
// binds the id to the method and the path, so the second call keeps both.
func withConfirm(body []byte, id string) ([]byte, error) {
	if len(bytes.TrimSpace(body)) == 0 {
		return marshalJSON(map[string]any{"confirm": id}, false)
	}
	var m map[string]any
	if err := decodeJSON(body, &m); err != nil || m == nil {
		return nil, errors.New("the body is not a JSON object")
	}
	for k := range m {
		if strings.EqualFold(k, "confirm") {
			delete(m, k)
		}
	}
	m["confirm"] = id
	return marshalJSON(m, false)
}
