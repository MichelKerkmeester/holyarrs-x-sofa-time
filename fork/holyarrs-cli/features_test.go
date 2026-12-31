package main

import (
	"strings"
	"testing"
)

// featureCase is one feature that brings its own routes to the CLI. Every
// feature phase adds its case here. The case names the command, the feature
// and the routes the command calls. TestFeatureCases checks that the table
// is well formed, so a later phase cannot add a broken row.
type featureCase struct {
	command string
	feature string
	routes  []commandRoute
}

// featureCases is the table of feature cases. It starts empty. Each feature
// phase adds its own case when it brings its commands, after the recipe in
// sk-cli--holyarrs/references/add-feature-commands.md.
var featureCases = []featureCase{}

// TestFeatureCases checks that every case of the feature table is well
// formed: a command, a feature name and at least one route, each with a
// method and a path. The routes of a case carry the feature name as their
// mark, so the program can check them against the route list of the server.
func TestFeatureCases(t *testing.T) {
	seen := map[string]bool{}
	for i, c := range featureCases {
		if c.command == "" {
			t.Errorf("case %d: no command", i)
		}
		if c.feature == "" {
			t.Errorf("case %d (%s): no feature name", i, c.command)
		}
		if len(c.routes) == 0 {
			t.Errorf("case %d (%s): no routes", i, c.command)
		}
		if seen[c.command] {
			t.Errorf("case %d: command %s appears twice", i, c.command)
		}
		seen[c.command] = true
		for j, r := range c.routes {
			if r.method == "" || r.path == "" {
				t.Errorf("case %d (%s): route %d has no method or path", i, c.command, j)
			}
			if r.feature != c.feature {
				t.Errorf("case %d (%s): route %d has feature %q, want %q",
					i, c.command, j, r.feature, c.feature)
			}
			if !strings.HasPrefix(r.path, "/") {
				t.Errorf("case %d (%s): route %d path %q does not start with /",
					i, c.command, j, r.path)
			}
		}
	}
}

// TestFeatureMissing checks the missing route answer. A marked command whose
// route the server lacks sends nothing, says so and ends with exit 5. The
// answer names the feature and says it comes with the fork. A command whose
// routes are all in the list passes, and a command with no marked rows needs
// no check at all.
func TestFeatureMissing(t *testing.T) {
	// A spec that holds only the routes of the release.
	spec := &serverSpec{Routes: []routeOp{
		{Method: "GET", Path: "/api/v1/titles"},
		{Method: "GET", Path: "/api/v1/titles/{id}"},
		{Method: "GET", Path: "/api/v1/my/watched"},
	}}

	// A command with no marked rows needs no check.
	if cerr := missingFeatureRoute(nil, spec); cerr != nil {
		t.Errorf("no rows: got error %q, want nil", cerr.msg)
	}
	if cerr := missingFeatureRoute(featureRows("status"), spec); cerr != nil {
		t.Errorf("unmarked command: got error %q, want nil", cerr.msg)
	}

	// A marked route that is in the list passes.
	rows := []commandRoute{
		{command: "watched", method: "GET", path: "/api/v1/my/watched", feature: "plays"},
	}
	if cerr := missingFeatureRoute(rows, spec); cerr != nil {
		t.Errorf("route in list: got error %q, want nil", cerr.msg)
	}

	// A marked route that is not in the list gets the missing answer.
	missing := []commandRoute{
		{command: "plays", method: "GET", path: "/api/v1/my/plays", feature: "plays"},
	}
	cerr := missingFeatureRoute(missing, spec)
	if cerr == nil {
		t.Fatal("missing route: got nil, want the missing route answer")
	}
	if cerr.code != exitNotFound {
		t.Errorf("missing route: code %d, want %d", cerr.code, exitNotFound)
	}
	want := "This server does not have plays. It comes with our fork."
	if cerr.msg != want {
		t.Errorf("missing route: text %q, want %q", cerr.msg, want)
	}

	// The first missing route of several names its feature.
	several := []commandRoute{
		{command: "plays", method: "GET", path: "/api/v1/my/watched", feature: "plays"},
		{command: "plays", method: "POST", path: "/api/v1/my/plays", feature: "plays"},
	}
	cerr = missingFeatureRoute(several, spec)
	if cerr == nil {
		t.Fatal("one of two missing: got nil, want the missing route answer")
	}
	if cerr.code != exitNotFound {
		t.Errorf("one of two missing: code %d, want %d", cerr.code, exitNotFound)
	}
	if !strings.Contains(cerr.msg, "plays") {
		t.Errorf("one of two missing: text %q does not name the feature", cerr.msg)
	}
}
