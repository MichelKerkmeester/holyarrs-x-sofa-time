package main

import (
	"os"
	"strings"
	"testing"
)

// openAPIFile is the route list of the release, relative to this folder.
const openAPIFile = "../../app/backend/cmd/holyarrs/openapi.json"

// TestEveryRouteHasAPlace checks that every line of the release's
// route-groups.txt resolves to one place, and that every closed line names a
// route the source really has with the source line that closes it. A route
// without a place fails with its name, so a newer release never slips
// through silently.
func TestEveryRouteHasAPlace(t *testing.T) {
	lines := readRouteGroups(t)
	routes := make([]string, 0, len(lines))
	inFile := map[string]bool{}
	for _, line := range lines {
		fields := strings.Fields(line)
		if len(fields) != 3 {
			t.Fatalf("bad line %q in %s", line, routeGroupsFile)
		}
		routes = append(routes, fields[0]+" "+fields[1])
		inFile[fields[0]+" "+fields[1]] = true
	}
	if err := places.checkPlaces(routes); err != nil {
		t.Fatal(err)
	}
	for _, cl := range places.closed {
		if !inFile[cl.method+" "+cl.pattern] {
			t.Errorf("closed line %s %s is not in %s", cl.method, cl.pattern, routeGroupsFile)
		}
		if cl.ref == "" {
			t.Errorf("closed line %s %s names no source line", cl.method, cl.pattern)
		}
	}
}

// TestUnknownModuleFails checks that a module the place list does not name
// has no place, and that the failure names its routes. There is no default
// place, so a route of a newer release fails where it looks.
func TestUnknownModuleFails(t *testing.T) {
	// A small list that names one module and one closed route.
	pf, err := parsePlaces("api titles\nclosed:browser PUT /api/v1/auth/keys/{id}  # example.go:1\n")
	if err != nil {
		t.Fatal(err)
	}
	routes := []string{
		"GET /api/v1/titles",
		"GET /api/v1/titles/9",
		"PUT /api/v1/auth/keys/5",
		"GET /api/v1/watched/9",
		"POST /api/v1/watched",
	}
	err = pf.checkPlaces(routes)
	if err == nil {
		t.Fatal("routes of a module the list does not name passed")
	}
	msg := err.Error()
	for _, want := range []string{"GET /api/v1/watched/9", "POST /api/v1/watched"} {
		if !strings.Contains(msg, want) {
			t.Errorf("error does not name %q: %s", want, msg)
		}
	}
	for _, placed := range []string{"GET /api/v1/titles", "PUT /api/v1/auth/keys/5"} {
		if strings.Contains(msg, placed) {
			t.Errorf("error names a placed route %q: %s", placed, msg)
		}
	}
	// The same list still places the routes it names.
	if class, ok := pf.placeOf("GET", "/api/v1/titles/9"); !ok || class != "api" {
		t.Errorf("placed route: class %q, ok %v", class, ok)
	}
	if class, ok := pf.placeOf("PUT", "/api/v1/auth/keys/5"); !ok || class != "closed:browser" {
		t.Errorf("closed route: class %q, ok %v", class, ok)
	}
	// The real list has no default place either.
	err = places.checkPlaces([]string{"GET /api/v1/never-heard-of/1"})
	if err == nil {
		t.Fatal("the real place list gave a place to an unknown module")
	}
	if !strings.Contains(err.Error(), "GET /api/v1/never-heard-of/1") {
		t.Fatalf("error does not name the route: %s", err)
	}
}

// TestClosedRoute checks that api refuses a closed route before anything is
// sent: the reason prints, the exit code is 4, and the stand-in sees no
// request, not even the route list read. An open route still goes out.
func TestClosedRoute(t *testing.T) {
	cases := []struct {
		name   string
		args   []string
		want   string
		metric string
	}{
		{"sign-in route", []string{"api", "POST", "/api/v1/auth/login"}, "This is part of signing in. Do it in the browser.", "closed:signin"},
		{"browser route with an id in the path", []string{"api", "PUT", "/api/v1/auth/keys/5"}, "This needs a signed-in browser. Do it in the web app.", "closed:browser"},
		{"HEAD follows GET", []string{"api", "HEAD", "/api/v1/auth/sso"}, "This needs a signed-in browser. Do it in the web app.", "closed:browser"},
		{"old app API under its prefix", []string{"api", "GET", "/sonarr/api/v3/movie"}, "This is the old app API. It takes its own keys.", "closed:arr"},
		{"AI connection", []string{"api", "GET", "/mcp"}, "This is the AI connection. It takes an AI key.", "closed:ai"},
		{"web app page", []string{"api", "GET", "/login"}, "This is part of the web app.", "closed:page"},
		{"plugin hook", []string{"api", "GET", "/api/v1/plugin-hooks/botcheck"}, "Only a plugin can call this.", "closed:plugin"},
		{"dry run of a closed route", []string{"api", "DELETE", "/api/v1/auth/sessions", "--dry-run"}, "This needs a signed-in browser. Do it in the web app.", "closed:browser"},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			st := newStandin(t)
			testEnv(t)
			addServer(t, st, "home", adminKey)
			before := st.countRequests()
			code, _, errOut := runCLI(t, "", c.args...)
			if code != exitNoRight {
				t.Fatalf("code %d, want %d, err %q", code, exitNoRight, errOut)
			}
			if !strings.Contains(errOut, "is closed for a key") {
				t.Errorf("no refusal text: %q", errOut)
			}
			if !strings.Contains(errOut, c.want) {
				t.Errorf("refusal misses %q: %q", c.want, errOut)
			}
			if st.countRequests() != before {
				t.Errorf("a closed route sent %d requests", st.countRequests()-before)
			}
			// The place of the route is the class the case names.
			method, path := c.args[1], c.args[2]
			if class, ok := places.placeOf(method, path); !ok || class != c.metric {
				t.Errorf("place of %s %s is %q, want %q", method, path, class, c.metric)
			}
		})
	}
	t.Run("an open route still goes out", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/titles")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if st.countPath("/api/v1/titles") != 1 {
			t.Fatal("the open route was not sent")
		}
	})
	t.Run("a closed pattern wins over an open real path", func(t *testing.T) {
		// The display helper reads the pattern and the real path and takes
		// the closed place, so an id can never open a closed route.
		if got := placeNameOf("PUT", "/api/v1/auth/keys/{id}", "/api/v1/titles/9"); got != "closed:browser" {
			t.Errorf("placeNameOf = %q, want closed:browser", got)
		}
		if got := placeNameOf("GET", "/api/v1/titles/{id}", "/api/v1/titles/9"); got != "api" {
			t.Errorf("placeNameOf = %q, want api", got)
		}
		if got := placeNameOf("GET", "/api/v1/never-heard-of/{id}", "/api/v1/never-heard-of/9"); got != "unknown" {
			t.Errorf("placeNameOf = %q, want unknown", got)
		}
	})
}

// TestCommandRoutes checks that every route of the command route table exists
// in the release's openapi.json and has the place api, so a command never
// calls a closed route.
func TestCommandRoutes(t *testing.T) {
	b, err := os.ReadFile(openAPIFile)
	if err != nil {
		t.Fatalf("cannot read %s: %s", openAPIFile, err)
	}
	spec, cerr := parseSpec(b)
	if cerr != nil {
		t.Fatalf("cannot parse %s: %s", openAPIFile, cerr)
	}
	seen := map[string]bool{}
	for _, r := range spec.Routes {
		seen[r.Method+" "+r.Path] = true
	}
	for _, row := range commandRoutes {
		key := row.method + " " + row.path
		if !seen[key] {
			t.Errorf("%s: route %s is not in %s", row.command, key, openAPIFile)
			continue
		}
		if class, ok := places.placeOf(row.method, row.path); !ok || class != "api" {
			t.Errorf("%s: route %s has place %q, want api", row.command, key, class)
		}
	}
}

// TestPlaceCounts prints the count of each place, resolved from the release's
// route-groups.txt. check-release.sh prints these lines after a move to a
// newer release, so a changed count is seen at once. The test asserts no
// number: the counts change with the release and the person reads them.
func TestPlaceCounts(t *testing.T) {
	order := []string{"api", "closed:arr", "closed:browser", "closed:plugin", "closed:signin", "closed:ai", "closed:page"}
	known := map[string]bool{}
	for _, class := range order {
		known[class] = true
	}
	counts := map[string]int{}
	for _, line := range readRouteGroups(t) {
		fields := strings.Fields(line)
		if len(fields) != 3 {
			t.Fatalf("bad line %q in %s", line, routeGroupsFile)
		}
		class, ok := places.placeOf(fields[0], fields[1])
		if !ok {
			t.Fatalf("no place for %s %s", fields[0], fields[1])
		}
		counts[class]++
	}
	for _, class := range order {
		if counts[class] > 0 {
			t.Logf("COUNT %s %d", class, counts[class])
		}
	}
	// A place outside the known order must not hide.
	for class, n := range counts {
		if !known[class] {
			t.Logf("COUNT %s %d", class, n)
		}
	}
}

// TestRouteWithoutPlaceIsUnknown checks that a route no line of the place
// list names is unknown, also when closed lines name its module. A newer
// release may add such a route, and a write to it must wait for a yes.
func TestRouteWithoutPlaceIsUnknown(t *testing.T) {
	for _, path := range []string{"/queue/x", "/command/x/y", "/oauth/new"} {
		if g, known := routeGroup("POST", path); known {
			t.Errorf("POST %s has no place but is known as %q", path, g)
		}
	}
	for _, r := range [][2]string{{"POST", "/api/v1/titles"}, {"DELETE", "/queue/5"}, {"GET", "/api/v1/titles/9"}} {
		if _, known := routeGroup(r[0], r[1]); !known {
			t.Errorf("%s %s has a place but is unknown", r[0], r[1])
		}
	}
}
