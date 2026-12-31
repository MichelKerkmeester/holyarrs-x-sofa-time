package main

import (
	"os"
	"strings"
	"testing"
)

// routeGroupsFile is the group list of the release, relative to this folder.
const routeGroupsFile = "../../app/backend/internal/ai/mcpkeys/testdata/route-groups.txt"

// readRouteGroups reads the release's route-groups.txt. The test fails when
// the file is missing, so a move to another checkout cannot pass silently.
func readRouteGroups(t *testing.T) []string {
	t.Helper()
	b, err := os.ReadFile(routeGroupsFile)
	if err != nil {
		t.Fatalf("cannot read %s: %s", routeGroupsFile, err)
	}
	text := strings.ReplaceAll(string(b), "\r\n", "\n")
	text = strings.TrimRight(text, "\n")
	if text == "" {
		t.Fatalf("%s is empty", routeGroupsFile)
	}
	return strings.Split(text, "\n")
}

// TestGroupsMatchRouteGroups checks every line of the release's
// route-groups.txt against groupFor, and the known modules list against the
// modules of the file. A changed group or a new module fails with the route
// named, so a newer release never slips through silently.
func TestGroupsMatchRouteGroups(t *testing.T) {
	lines := readRouteGroups(t)
	if len(lines) < 900 {
		t.Fatalf("only %d lines in %s", len(lines), routeGroupsFile)
	}
	fileModules := map[string]bool{}
	for _, line := range lines {
		fields := strings.Fields(line)
		if len(fields) != 3 {
			t.Errorf("bad line %q", line)
			continue
		}
		method, path, want := fields[0], fields[1], fields[2]
		got, ok := groupFor(method, path)
		if !ok {
			t.Errorf("%s %s: no group, want %s", method, path, want)
			continue
		}
		if got != want {
			t.Errorf("%s %s: group %s, want %s", method, path, got, want)
		}
		fileModules[moduleOf(path)] = true
	}
	// The known modules list must equal the modules of the file, so a new
	// module of a newer release fails here until the list is updated.
	for m := range fileModules {
		if !knownModules[m] {
			t.Errorf("module %q is in %s but not in knownModules", m, routeGroupsFile)
		}
	}
	for m := range knownModules {
		if !fileModules[m] {
			t.Errorf("module %q is in knownModules but not in %s", m, routeGroupsFile)
		}
	}
}

// TestGroupForRealPaths checks that real paths with ids fall into the same
// group as their patterns, because the program calls real paths.
func TestGroupForRealPaths(t *testing.T) {
	for _, c := range []struct {
		method, path string
		want         string
	}{
		{"GET", "/api/v1/titles", groupSee},
		{"GET", "/api/v1/titles/42", groupSee},
		{"POST", "/api/v1/titles", groupAdd},
		{"POST", "/api/v1/asks/3/approve", groupApprove},
		{"POST", "/api/v1/asks/3/turn-down", groupApprove},
		{"POST", "/api/v1/downloads/7/pause", groupControl},
		{"POST", "/api/v1/downloads/7/remove", groupDelete},
		{"POST", "/api/v1/titles/42/delete", groupDelete},
		{"DELETE", "/api/v1/hidden/9", groupDelete},
		{"PUT", "/api/v1/settings/naming", groupSettings},
		{"GET", "/api/v1/settings/naming", groupSettings},
		{"POST", "/api/v1/auth/keys", groupAdmin},
		{"POST", "/api/v1/app/restart", groupAdmin},
		{"GET", "/api/v1/app/about", groupAdmin},
		{"POST", "/api/v1/plugin-pages/book/call", groupPlugins},
		{"PUT", "/api/v1/downloaders/5", groupSettings},
		{"POST", "/api/v1/collections/5/remove/preview", groupSee},
		{"POST", "/api/v1/collections/5/remove", groupDelete},
		{"GET", "/api/v1/jobs/11", groupSee},
		{"POST", "/api/v1/asks//approve", groupAdd},
	} {
		got, ok := groupFor(c.method, c.path)
		if !ok || got != c.want {
			t.Errorf("%s %s = %q %v, want %q", c.method, c.path, got, ok, c.want)
		}
	}
}

// TestKnownModule checks the module rule for writes of a newer release.
func TestKnownModule(t *testing.T) {
	for _, c := range []struct {
		path string
		want bool
	}{
		{"/api/v1/titles/42/delete", true},
		{"/api/v1/settings/naming", true},
		{"/api/v1/watched/42", false}, // a module of a newer release
		{"/api/v1/newfeature", false},
		{"/mcp", true},
		{"/", true},
	} {
		if got := knownModule(c.path); got != c.want {
			t.Errorf("knownModule(%q) = %v, want %v", c.path, got, c.want)
		}
	}
}

// TestCareGroup checks that the group comes from the pattern and the real
// path, and that the stricter of the two wins.
func TestCareGroup(t *testing.T) {
	for _, c := range []struct {
		method  string
		pattern string
		path    string
		want    string
		known   bool
	}{
		// An id that looks like the ending /search must not lower the care.
		{"PUT", "/api/v1/schedules/{id}", "/api/v1/schedules/search", groupSettings, true},
		{"PUT", "/api/v1/schedules/{id}", "/api/v1/schedules/backup", groupSettings, true},
		// An id that looks like a stricter ending raises the care.
		{"POST", "/api/v1/titles/{id}/rescan", "/api/v1/titles/remove/rescan", groupDelete, true},
		// A plain id keeps the group of the pattern.
		{"POST", "/api/v1/titles/{id}/move", "/api/v1/titles/9/move", groupAdd, true},
		// An unknown pattern or path is the strictest answer.
		{"POST", "/api/v1/titles/{id}/move", "/api/v1/watched/9/move", "", false},
		{"POST", "/api/v1/newfeature/{id}/run", "/api/v1/newfeature/9/run", "", false},
	} {
		got, known := careGroup(c.method, c.pattern, c.path)
		if got != c.want || known != c.known {
			t.Errorf("careGroup(%q, %q, %q) = %q %v, want %q %v",
				c.method, c.pattern, c.path, got, known, c.want, c.known)
		}
	}
}
