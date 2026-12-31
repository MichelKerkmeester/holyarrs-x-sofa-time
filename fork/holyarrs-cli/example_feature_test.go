package main

import (
	"bytes"
	"io"
	"strings"
	"testing"
)

// exampleFeatureRows are the rows of the worked example. They stand here, in
// the test file, because the routes are invented and only the tests build
// them. A real feature phase adds its rows to commandRoutes in
// commandroutes.go, where the program reads them.
var exampleFeatureRows = []commandRoute{
	{command: "example", method: "GET", path: "/api/v1/my/example", feature: "example"},
}

// cmdExampleFeature is the worked example of a feature command. It shows the
// pattern a feature phase follows. The rows carry the feature name. The
// command checks them against the route list of the server before it sends
// anything. A missing route ends with the missing route answer and exit 5.
func cmdExampleFeature(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	for _, a := range args {
		if strings.HasPrefix(a, "-") {
			return errf(exitUsage, "Unknown flag %s. Run: holyarrs-cli example", a)
		}
		return errf(exitUsage, "Run: holyarrs-cli example")
	}
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	// The mark of the feature does its work here: the rows are checked
	// against the route list before anything is sent.
	if cerr := missingFeatureRoute(exampleFeatureRows, spec); cerr != nil {
		return cerr
	}
	return gateCall(g, dir, name, c, spec, "GET", "/api/v1/my/example", nil, nil, "", nil, nil, stdout, stderr)
}

// TestExampleFeature runs the worked example against a server with its
// routes and against one without. With the routes the command works and
// prints the answer. Without them it sends nothing, says so and ends with
// exit 5.
func TestExampleFeature(t *testing.T) {
	t.Run("server with the route", func(t *testing.T) {
		st := newStandinWithExample(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		g := &globals{timeout: defaultTimeout}
		var outBuf, errBuf bytes.Buffer
		cerr := cmdExampleFeature(g, []string{}, &outBuf, &errBuf)
		if cerr != nil {
			t.Fatalf("code %d, err %q", cerr.code, cerr.msg)
		}
		if st.countPath("/api/v1/my/example") != 1 {
			t.Fatal("the example route was not called")
		}
		if !strings.Contains(outBuf.String(), "one") {
			t.Errorf("output does not show the answer: %q", outBuf.String())
		}
	})
	t.Run("server without the route", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		g := &globals{timeout: defaultTimeout}
		var outBuf, errBuf bytes.Buffer
		cerr := cmdExampleFeature(g, []string{}, &outBuf, &errBuf)
		if cerr == nil {
			t.Fatal("got no error, want the missing route answer")
		}
		if cerr.code != exitNotFound {
			t.Errorf("code %d, want %d", cerr.code, exitNotFound)
		}
		want := "This server does not have example. It comes with our fork."
		if cerr.msg != want {
			t.Errorf("text %q, want %q", cerr.msg, want)
		}
		// The route list read is the only request the check makes. The
		// example route itself never goes out.
		if st.countPath("/api/v1/my/example") != 0 {
			t.Error("the example route was sent to a server without it")
		}
	})
}
