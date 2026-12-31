package main

import (
	"fmt"
	"io"
)

// Exit codes, as the research of this topic fixed them.
const (
	exitOK          = 0  // done
	exitFail        = 1  // the server or a job failed
	exitUsage       = 2  // wrong use of the program
	exitKeyRefused  = 3  // key refused (401)
	exitNoRight     = 4  // not allowed (403), or closed for keys
	exitNotFound    = 5  // not found, or this server has no such route
	exitConflict    = 6  // conflict (409)
	exitTooMany     = 7  // too many tries (429)
	exitUnreachable = 8  // server not reached
	exitJobRunning  = 9  // job still running at the time limit
	exitYesNeeded   = 10 // a yes is needed, the plan was printed
)

// cliError is one failed command. code is the exit code. status is the HTTP
// status when a server answer caused the failure, and 0 when none did.
type cliError struct {
	code   int
	msg    string
	status int
}

func (e *cliError) Error() string { return e.msg }

func errf(code int, format string, args ...any) *cliError {
	return &cliError{code: code, msg: fmt.Sprintf(format, args...)}
}

func errStatus(code, status int, format string, args ...any) *cliError {
	return &cliError{code: code, status: status, msg: fmt.Sprintf(format, args...)}
}

// printError is the one place that writes an error. With jsonOut the error
// goes out as one JSON object, else as plain text. Both hide key texts and
// drop control characters.
func printError(w io.Writer, jsonOut bool, err *cliError) {
	msg := outText(err.msg)
	if jsonOut {
		m := map[string]any{"error": msg, "exit": err.code}
		if err.status != 0 {
			m["status"] = err.status
		}
		b, merr := marshalJSON(m, false)
		if merr != nil {
			fmt.Fprintf(w, "%s\n", msg)
			return
		}
		fmt.Fprint(w, string(b))
		return
	}
	fmt.Fprintf(w, "%s\n", msg)
}
