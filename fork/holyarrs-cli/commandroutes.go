package main

// commandRoute is one row of the command route table: a command and a route
// it calls. TestCommandRoutes checks that every route exists in the server's
// route list and has the place api, so a command never calls a closed route.
// A row with a feature name is a fork route. The program checks the route
// list of the server before the command sends anything, so a marked command
// never breaks on a released server.
type commandRoute struct {
	command string
	method  string
	path    string
	feature string // the name of the fork feature that brings this route, empty for a route of the release
}

// commandRoutes lists the routes each command calls. The call a person makes
// with api is their own route, so it is not a row here. The place list checks
// it when the call runs. server add also calls GET /ping without a key before
// the key is saved. The route list of the server does not name that probe, so
// it has no row here.
var commandRoutes = []commandRoute{
	{"server", "GET", "/api/v1/auth/me", ""},
	{"status", "GET", "/api/v1/auth/me", ""},
	{"status", "GET", "/api/v1/health", ""},
	{"status", "GET", "/api/v1/health/checks", ""},
	{"status", "GET", "/api/v1/openapi.json", ""},
	{"routes", "GET", "/api/v1/openapi.json", ""},
	{"route", "GET", "/api/v1/openapi.json", ""},
	{"api", "GET", "/api/v1/openapi.json", ""},
	{"find", "GET", "/api/v1/library/search", ""},
	{"find", "GET", "/api/v1/search", ""},
	{"library", "GET", "/api/v1/titles", ""},
	{"title", "GET", "/api/v1/titles/{id}", ""},
	{"add", "GET", "/api/v1/titles/lookup", ""},
	{"add", "GET", "/api/v1/shows/lookup", ""},
	{"add", "GET", "/api/v1/artists/lookup", ""},
	{"add", "POST", "/api/v1/titles", ""},
	{"add", "POST", "/api/v1/shows", ""},
	{"add", "POST", "/api/v1/artists", ""},
	{"ask", "POST", "/api/v1/asks", ""},
	{"asks", "GET", "/api/v1/asks", ""},
	{"asks", "POST", "/api/v1/asks/{id}/approve", ""},
	{"asks", "POST", "/api/v1/asks/{id}/turn-down", ""},
	{"search-now", "POST", "/api/v1/titles/{id}/search", ""},
	{"delete", "POST", "/api/v1/titles/{id}/delete", ""},
	{"downloads", "GET", "/api/v1/downloads/view", ""},
	{"downloads", "POST", "/api/v1/downloads/{id}/pause", ""},
	{"downloads", "POST", "/api/v1/downloads/{id}/resume", ""},
	{"downloads", "POST", "/api/v1/downloads/pause-all", ""},
	{"downloads", "POST", "/api/v1/downloads/resume-all", ""},
	{"downloads", "POST", "/api/v1/downloads/{id}/remove", ""},
	{"calendar", "GET", "/api/v1/calendar", ""},
	{"history", "GET", "/api/v1/events", ""},
	{"history", "GET", "/api/v1/titles", ""},
	{"watched", "GET", "/api/v1/my/watched", ""},
	{"watched", "GET", "/api/v1/titles", ""},
	{"messages", "GET", "/api/v1/messages", ""},
	{"messages", "POST", "/api/v1/messages/read", ""},
	{"jobs", "GET", "/api/v1/jobs", ""},
	{"jobs", "GET", "/api/v1/jobs/active", ""},
	{"jobs", "GET", "/api/v1/jobs/{id}", ""},
	{"health", "GET", "/api/v1/health/checks", ""},
	{"health", "GET", "/api/v1/health/disks", ""},
	{"health", "POST", "/api/v1/health/checks/run", ""},
}

// featureRows returns the rows of one command that a fork feature brings.
// A row with an empty feature is a route of the release and stays out.
func featureRows(command string) []commandRoute {
	var out []commandRoute
	for _, r := range commandRoutes {
		if r.command == command && r.feature != "" {
			out = append(out, r)
		}
	}
	return out
}

// missingFeatureRoute checks the marked rows of a command against the route
// list of the server. It returns the missing route answer when a marked route
// is not in the list, and nil when all marked routes are there or the command
// has no marked rows. The answer names the feature and says where it comes
// from, so the person knows why the command does nothing.
func missingFeatureRoute(rows []commandRoute, spec *serverSpec) *cliError {
	if len(rows) == 0 {
		return nil
	}
	seen := make(map[string]bool, len(spec.Routes))
	for _, r := range spec.Routes {
		seen[r.Method+" "+r.Path] = true
	}
	for _, r := range rows {
		if !seen[r.method+" "+r.path] {
			return errf(exitNotFound, "This server does not have %s. It comes with our fork.", r.feature)
		}
	}
	return nil
}
