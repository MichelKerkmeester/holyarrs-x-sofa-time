package main

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"unicode"
	"unicode/utf8"
)

// secretFields are answer fields whose value never prints, whatever the
// command.
var secretFields = map[string]bool{
	"key": true, "token": true, "secret": true, "password": true,
	"backup_codes": true, "apikey": true, "api_key": true,
}

// hakPattern finds a key text anywhere in an answer or a message. The server
// scrubs the same shape from its own logs.
var hakPattern = regexp.MustCompile(`hak_[A-Za-z0-9_-]+`)

// scrubText hides every key text in a message.
func scrubText(s string) string {
	return hakPattern.ReplaceAllString(s, "(hidden)")
}

// cleanText removes terminal control characters from plain text output and
// errors, but keeps newline and tab.
func cleanText(s string) string {
	return strings.Map(func(r rune) rune {
		if r == '\n' || r == '\t' {
			return r
		}
		if unicode.IsControl(r) {
			return -1
		}
		return r
	}, s)
}

// cleanCell removes all control characters from a table cell, so a cell
// cannot break the table or steer the terminal.
func cleanCell(s string) string {
	return strings.Map(func(r rune) rune {
		if unicode.IsControl(r) {
			return -1
		}
		return r
	}, s)
}

// outText prepares a text for plain output: key texts hidden and control
// characters removed.
func outText(s string) string {
	return cleanText(scrubText(s))
}

// decodeJSON parses a JSON answer. UseNumber keeps integers exact, so a
// number above 2^53 does not change.
func decodeJSON(b []byte, v any) error {
	dec := json.NewDecoder(bytes.NewReader(b))
	dec.UseNumber()
	if err := dec.Decode(v); err != nil {
		return err
	}
	// A text such as a CSV can start with a JSON value. It is no JSON.
	if _, err := dec.Token(); err != io.EOF {
		return errors.New("more text after the JSON value")
	}
	return nil
}

// marshalJSON encodes v as JSON without the HTML escapes Go adds by
// default. Indent asks for the indented form. The result ends with a
// newline.
func marshalJSON(v any, indent bool) ([]byte, error) {
	var buf bytes.Buffer
	enc := json.NewEncoder(&buf)
	if indent {
		enc.SetIndent("", "  ")
	}
	enc.SetEscapeHTML(false)
	if err := enc.Encode(v); err != nil {
		return nil, err
	}
	return buf.Bytes(), nil
}

// hideSecrets walks an answer and replaces the value of every secret field
// and every key text with (hidden).
func hideSecrets(v any) any {
	switch t := v.(type) {
	case map[string]any:
		out := make(map[string]any, len(t))
		for k, val := range t {
			if secretFields[strings.ToLower(k)] {
				out[k] = "(hidden)"
				continue
			}
			out[k] = hideSecrets(val)
		}
		return out
	case []any:
		out := make([]any, len(t))
		for i, val := range t {
			out[i] = hideSecrets(val)
		}
		return out
	case string:
		return scrubText(t)
	default:
		return v
	}
}

// printJSON writes an answer as indented JSON with secrets hidden.
func printJSON(w io.Writer, v any) {
	b, err := marshalJSON(hideSecrets(v), true)
	if err != nil {
		fmt.Fprintf(w, "%s\n", scrubText(fmt.Sprint(v)))
		return
	}
	fmt.Fprint(w, string(b))
}

// tableFull says every table of this run prints all the rows it gets. run
// sets it when --all asks for a whole list, and the helpers that put
// --limit into the query of a call set it too. The printers have no access
// to the flags, so one run shares the decision through this variable.
var tableFull bool

// answerTotal is the row count the answer of the current call names for
// its list, or -1 when it names none. finishCall sets it before the printer
// runs, so a table that cuts its rows can say how many there are in all
// and not only how many came.
var answerTotal int64 = -1

// tableCutAnnounced says a table of the current answer already printed its
// count line. The gate prints no second count line beside it, so a display
// cut and a cut of the server never stand as two lines that contradict
// each other.
var tableCutAnnounced bool

// printTable writes a head row and the rows. Without --all or --limit it
// writes at most 20 rows, and its last line says how many there are and
// names the flags that show the rest, in the same words the gate uses for
// a list the server cut short. Every cell is scrubbed and freed of control
// characters, so a server cannot echo a key into a table or break its rows.
func printTable(w io.Writer, head []string, rows [][]string) {
	const maxRows = 20
	for i := range head {
		head[i] = cleanCell(scrubText(head[i]))
	}
	for i := range rows {
		for j := range rows[i] {
			rows[i][j] = cleanCell(scrubText(rows[i][j]))
		}
	}
	shown := rows
	cut := false
	if !tableFull && len(rows) > maxRows {
		shown = rows[:maxRows]
		cut = true
	}
	widths := make([]int, len(head))
	for i, h := range head {
		widths[i] = len(h)
	}
	for _, r := range shown {
		for i, cell := range r {
			if i < len(widths) && len(cell) > widths[i] {
				widths[i] = len(cell)
			}
		}
	}
	printRow := func(r []string) {
		for i, cell := range r {
			if i > 0 {
				fmt.Fprint(w, "  ")
			}
			if i < len(widths)-1 {
				fmt.Fprintf(w, "%-*s", widths[i], cell)
			} else {
				fmt.Fprint(w, cell)
			}
		}
		fmt.Fprintln(w)
	}
	printRow(head)
	for _, r := range shown {
		printRow(r)
	}
	if cut {
		// The count names the rows there are in all when the answer says
		// how many its list holds, else the rows that came.
		total := len(rows)
		if answerTotal > int64(total) {
			total = int(answerTotal)
		}
		fmt.Fprintln(w, cutLine(maxRows, total))
		tableCutAnnounced = true
	}
}

// answerKind says how an answer should be treated: json, text or binary.
func answerKind(contentType string, body []byte) string {
	ct := strings.ToLower(contentType)
	if strings.Contains(ct, "json") {
		return "json"
	}
	if strings.HasPrefix(ct, "text/") {
		return "text"
	}
	if ct == "" {
		var v any
		if decodeJSON(body, &v) == nil {
			return "json"
		}
		if utf8.Valid(body) {
			return "text"
		}
	}
	return "binary"
}

// hiddenAnswer returns the answer bytes with secrets hidden, for a file.
// A binary answer that holds a key text is refused.
func hiddenAnswer(resp *response) ([]byte, *cliError) {
	body := resp.body
	switch answerKind(resp.header.Get("Content-Type"), body) {
	case "json":
		var v any
		if err := decodeJSON(body, &v); err == nil {
			out, err := marshalJSON(hideSecrets(v), true)
			if err == nil {
				return out, nil
			}
		}
		return []byte(scrubText(string(body))), nil
	case "text":
		// A JSON body can arrive with a text type. Its secret fields are
		// hidden like in any other JSON answer.
		var v any
		if err := decodeJSON(body, &v); err == nil {
			if out, err := marshalJSON(hideSecrets(v), true); err == nil {
				return out, nil
			}
		}
		return []byte(scrubText(string(body))), nil
	default:
		if hakPattern.Match(body) {
			return nil, errf(exitFail, "This answer holds a key text. It is not saved.")
		}
		return body, nil
	}
}

// writeFileAtomic writes data to path through a new temporary file with
// mode 0600 in the same folder, then renames it over path. An existing
// file with a wider mode is never readable while the write runs, and a
// stop halfway leaves the old file in place.
func writeFileAtomic(path string, data []byte) error {
	f, err := os.CreateTemp(filepath.Dir(path), ".holyarrs-cli-*")
	if err != nil {
		return err
	}
	tmp := f.Name()
	defer os.Remove(tmp)
	if _, err := f.Write(data); err != nil {
		f.Close()
		return err
	}
	if err := f.Close(); err != nil {
		return err
	}
	return os.Rename(tmp, path)
}

// writeAnswerFile writes an answer to a file with mode 0600. JSON answers
// lose their secret fields and text answers lose key texts, like every other
// output of the program.
func writeAnswerFile(path string, resp *response) *cliError {
	out, cerr := hiddenAnswer(resp)
	if cerr != nil {
		return cerr
	}
	if err := writeFileAtomic(path, out); err != nil {
		return errf(exitFail, "Cannot write %s: %s", path, err)
	}
	return nil
}

// checkRevealPath refuses a reveal file that exists or whose folder cannot be
// written. It runs before anything is sent, so a refused run never costs a
// call. The existence message is the one writeRevealFile uses.
func checkRevealPath(path string) *cliError {
	if _, err := os.Stat(path); err == nil {
		return errf(exitUsage, "%s exists. --reveal-to writes a new file. Choose another path.", path)
	} else if !errors.Is(err, os.ErrNotExist) {
		return errf(exitFail, "Cannot check %s: %s", path, err)
	}
	return checkFolderWritable(filepath.Dir(path), path)
}

// checkFolderWritable probes that a file can be created in the folder of
// path, and removes the probe again. It runs before anything is sent, so a
// write never runs only to lose its answer.
func checkFolderWritable(dir, path string) *cliError {
	f, err := os.CreateTemp(dir, ".holyarrs-cli-check-*")
	if err != nil {
		return errf(exitUsage, "Cannot write in the folder of %s: %s", path, err)
	}
	name := f.Name()
	if err := f.Close(); err != nil {
		os.Remove(name)
		return errf(exitUsage, "Cannot write in the folder of %s: %s", path, err)
	}
	os.Remove(name)
	return nil
}

// writeRevealFile writes the full answer, secrets included, to a new file
// with mode 0600. It refuses to overwrite an existing file: the person chose
// the path now, and an existing file may hold something else. This is the one
// output that shows secrets, so the care gate asks for a plan and a yes
// first in the risky groups.
func writeRevealFile(path string, resp *response) *cliError {
	if _, err := os.Stat(path); err == nil {
		return errf(exitUsage, "%s exists. --reveal-to writes a new file. Choose another path.", path)
	} else if !errors.Is(err, os.ErrNotExist) {
		return errf(exitFail, "Cannot check %s: %s", path, err)
	}
	if err := writeFileAtomic(path, resp.body); err != nil {
		return errf(exitFail, "Cannot write %s: %s", path, err)
	}
	return nil
}

// printAnswer prints a server answer for a person: a table when the answer
// is a list of flat objects, else the JSON. With jsonOut the answer goes out
// as JSON either way. Everything hides secrets.
func printAnswer(w io.Writer, resp *response, jsonOut bool) *cliError {
	kind := answerKind(resp.header.Get("Content-Type"), resp.body)
	if kind == "binary" {
		return errf(exitUsage, "This answer is binary. Add --out <file> to save it.")
	}
	var v any
	if err := decodeJSON(resp.body, &v); err != nil {
		if jsonOut {
			return errf(exitFail, "The server did not answer with JSON.")
		}
		fmt.Fprintf(w, "%s\n", outText(string(resp.body)))
		return nil
	}
	if jsonOut {
		printJSON(w, v)
		return nil
	}
	if head, rows, ok := tableOf(v); ok {
		if len(rows) == 0 {
			fmt.Fprintln(w, "Nothing found.")
			return nil
		}
		printTable(w, head, rows)
		return nil
	}
	printJSON(w, v)
	return nil
}

// tableOf makes a table out of a list of flat objects, or out of an object
// that holds one such list, the way HolyArrs wraps its lists. The columns
// are the sorted field names.
func tableOf(v any) ([]string, [][]string, bool) {
	list, ok := v.([]any)
	if !ok {
		if m, isMap := v.(map[string]any); isMap && len(m) == 1 {
			for _, val := range m {
				if l, isList := val.([]any); isList {
					list, ok = l, true
				}
			}
		}
	}
	if !ok {
		return nil, nil, false
	}
	headSet := map[string]bool{}
	rows := make([]map[string]string, 0, len(list))
	for _, item := range list {
		m, isMap := item.(map[string]any)
		if !isMap {
			return nil, nil, false
		}
		row := map[string]string{}
		for k, val := range m {
			s, scalar := scalarText(val)
			if !scalar {
				return nil, nil, false
			}
			row[k] = s
			headSet[k] = true
		}
		rows = append(rows, row)
	}
	head := make([]string, 0, len(headSet))
	for k := range headSet {
		head = append(head, k)
	}
	sort.Strings(head)
	out := make([][]string, 0, len(rows))
	for _, row := range rows {
		cells := make([]string, len(head))
		for i, k := range head {
			cells[i] = row[k]
		}
		out = append(out, cells)
	}
	return head, out, true
}

// scalarText formats a JSON scalar for a table cell.
func scalarText(v any) (string, bool) {
	switch t := v.(type) {
	case nil:
		return "", true
	case string:
		return scrubText(t), true
	case json.Number:
		return t.String(), true
	case float64:
		return fmt.Sprintf("%v", t), true
	case bool:
		return fmt.Sprintf("%v", t), true
	default:
		return "", false
	}
}

// headHeaders are the answer headers a HEAD answer prints, in order.
var headHeaders = []string{"Content-Type", "Content-Length", "Last-Modified", "ETag"}

// printHead prints a HEAD answer: the status and the headers that say what
// the GET would return. A HEAD answer has no body.
func printHead(w io.Writer, resp *response, jsonOut bool) {
	if jsonOut {
		m := map[string]any{"status": resp.status}
		for _, h := range headHeaders {
			if v := resp.header.Get(h); v != "" {
				m[headerField(h)] = v
			}
		}
		printJSON(w, m)
		return
	}
	fmt.Fprintf(w, "Status: %d %s\n", resp.status, http.StatusText(resp.status))
	for _, h := range headHeaders {
		if v := resp.header.Get(h); v != "" {
			fmt.Fprintf(w, "%s: %s\n", h, outText(v))
		}
	}
}

// headerField names a header as a JSON field: Content-Type becomes
// content_type.
func headerField(h string) string {
	return strings.ToLower(strings.ReplaceAll(h, "-", "_"))
}
