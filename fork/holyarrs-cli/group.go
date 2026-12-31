package main

import (
	"net/http"
	"slices"
	"strings"
)

// The groups of HolyArrs, ported from
// app/backend/internal/ai/mcpkeys/groups.go of release 1.4.26. The server
// applies these groups to AI keys only, so this program enforces them
// itself. TestGroupsMatchRouteGroups checks every line of the release's
// route-groups.txt against groupFor.

const (
	groupSee      = "see"
	groupAdd      = "add"
	groupControl  = "control"
	groupSettings = "settings"
	groupDelete   = "delete"
	groupAdmin    = "admin"
	groupApprove  = "approve"
	groupPlugins  = "plugins"
)

// groupOverrides pin single routes whose path alone says the wrong thing.
var groupOverrides = map[string]string{
	"GET /api/v1/my/calendar-feed":                          groupAdmin, // the person's own link is a key
	"POST /api/v1/my/calendar-feed":                         groupAdmin, // the person's own link is a key
	"DELETE /api/v1/my/calendar-feed":                       groupAdmin, // the person's own link is a key
	"GET /api/v1/auth/me":                                   groupSee,
	"GET /api/v1/release-files/{id}":                        groupControl, // reads the .torrent from the Source, like a pick
	"GET /api/v1/releases/check/{id}/files/{rid}":           groupControl, // reads the .torrent from the Source, like a pick
	"POST /api/v1/explore/counts":                           groupSee,     // a read sent as POST
	"POST /api/v1/explore/strip/counts":                     groupSee,
	"POST /api/v1/live/interest":                            groupSee,
	"POST /api/v1/messages/read":                            groupSee,
	"POST /api/v1/settings/naming/example":                  groupSee,
	"POST /api/v1/collections/{id}/remove/preview":          groupSee, // shows what a removal would do; changes nothing
	"POST /api/v1/library/cleanup-rules/preview":            groupSee, // shows what a rule would remove; changes nothing
	"POST /api/v1/library/cleanup-rules":                    groupSettings,
	"PUT /api/v1/library/cleanup-rules/{id}":                groupSettings,
	"GET /mcp":                                              groupSee, // the AI route itself; tools are checked one by one
	"POST /mcp":                                             groupSee,
	"GET /api/v1/mcp":                                       groupSee,
	"POST /api/v1/mcp":                                      groupSee,
	"GET /metrics":                                          groupAdmin, // for Prometheus keys, not AI apps
	"GET /healthz":                                          groupSee,
	"HEAD /healthz":                                         groupSee,
	"GET /readyz":                                           groupSee,
	"HEAD /readyz":                                          groupSee,
	"GET /ping":                                             groupSee,
	"HEAD /ping":                                            groupSee,
	"GET /api/v1/plugin-pages":                              groupPlugins,
	"POST /api/v1/plugin-pages/{plugin}/{page}/open":        groupPlugins,
	"POST /api/v1/plugin-pages/{plugin}/call":               groupPlugins,
	"POST /api/v1/plugin-pages/{plugin}/play":               groupPlugins,
	"POST /api/v1/asks/{id}/approve":                        groupApprove,
	"POST /api/v1/asks/{id}/turn-down":                      groupApprove,
	"POST /api/v1/downloaders":                              groupSettings, // adding a download app is setup
	"POST /api/v1/manual-import/folders":                    groupAdmin,    // lists folders on the server's disks
	"PUT /api/v1/downloaders/{id}":                          groupSettings,
	"POST /api/v1/downloaders/{id}/test":                    groupSettings,
	"POST /api/v1/downloaders/{id}/category":                groupSettings,
	"GET /api/v1/downloaders/{id}/categories":               groupSettings,
	"GET /api/v1/media-servers/{id}/playback":               groupAdmin,
	"GET /api/v1/media-servers/{id}/playback/{play}/poster": groupAdmin,
	"PUT /api/v1/media-servers/{id}/playback":               groupAdmin,
	"DELETE /api/v1/media-servers/{id}/playback":            groupAdmin,
	"POST /api/v1/media-servers/{id}/playback/tautulli":     groupAdmin,
}

// wildGroupOverrides are the override patterns with a {wildcard}, sorted so
// the match never depends on map order.
var wildGroupOverrides = func() []string {
	var out []string
	for k := range groupOverrides {
		if strings.Contains(k, "{") {
			out = append(out, k)
		}
	}
	slices.Sort(out)
	return out
}()

// knownRoots are the first path words the app serves. Anything else is
// unknown.
var knownRoots = []string{"metrics",
	"", "api", "sonarr", "radarr", "lidarr", "mcp", "oauth", ".well-known", "login", "plex-done", "live", "invite", "healthz", "readyz", "ping",
	// the old-app API, below /sonarr/ and /radarr/
	"calendar", "command", "config", "customformat", "delayprofile", "episode", "exclusions", "importlistexclusion",
	"downloadclient", "indexer", "language", "languageprofile", "mediacover", "movie", "notification", "qualitydefinition", "qualityprofile",
	"artist", "queue", "rootfolder", "series", "system", "tag", "wanted", "health", "history", "parse", "diskspace", "customfilter", "episodefile", "seasonpass",
	"release", "blocklist", "log", "update", "moviefile",
}

// adminPrefixes cover sign-in, people, keys and the whole app.
var adminPrefixes = []string{
	"/api/v1/auth", "/api/v1/users", "/api/v1/backups", "/api/v1/app", "/api/v1/system", "/api/v1/data-packs", "/api/v1/plugins",
	"/api/v1/plugin-images", "/api/v1/migrate", "/api/v1/logs", "/api/v1/storage", "/api/v1/support", "/api/v1/parts", "/api/v1/stages", "/api/v1/links",
	"/api/v1/settings/old-app-api/keys", "/api/v1/settings/import-secrets", "/api/v1/settings/url-base",
	"/oauth", "/.well-known", "/invite", "/login", "/plex-done", "/system", "/health",
}

// controlPrefixes cover running downloads, searches and imports.
var controlPrefixes = []string{
	"/api/v1/downloads", "/api/v1/downloaders/", "/api/v1/holding", "/api/v1/needs-decision", "/api/v1/releases",
	"/api/v1/manual-import", "/api/v1/rename", "/api/v1/imports", "/api/v1/search/", "/api/v1/jobs",
	"/api/v1/subtitles/", "/api/v1/library/copies/search", "/command", "/queue", "/history/failed",
}

// settingsPrefixes cover how the app is set up and each person's own setup.
var settingsPrefixes = []string{
	"/api/v1/settings", "/api/v1/downloaders", "/api/v1/sources", "/api/v1/bridges", "/api/v1/media-servers",
	"/api/v1/library-folders", "/api/v1/storage-groups", "/api/v1/subtitle-sites", "/api/v1/pick-rules", "/api/v1/own-traits",
	"/api/v1/schedules", "/api/v1/alerts", "/api/v1/ask-limits", "/api/v1/outside-lists", "/api/v1/my",
	"/api/v1/account", "/api/v1/health/checks/run", "/api/v1/tags", "/api/v1/watch-services",
	"/config", "/customformat", "/delayprofile", "/indexer", "/notification", "/qualitydefinition",
	"/downloadclient", "/qualityprofile", "/rootfolder", "/tag", "/languageprofile",
}

// deleteWords in a write path mean it takes something away.
var deleteWords = []string{"remove", "delete", "trash", "clean", "clear-now", "abandon"}

// groupFor returns the group of a route pattern or a real path. It is false
// for a route the rules do not know. The logic mirrors GroupFor of
// mcpkeys/groups.go line by line.
func groupFor(method, pattern string) (string, bool) {
	method = strings.ToUpper(method)
	if m, p, ok := strings.Cut(pattern, " "); ok {
		if !strings.EqualFold(m, method) {
			return "", false
		}
		pattern = p
	}
	if !strings.HasPrefix(pattern, "/") || !knownRoot(pattern) {
		return "", false
	}
	if g, ok := groupOverride(method, pattern); ok {
		return g, true
	}
	read := false
	switch method {
	case http.MethodGet, http.MethodHead:
		read = true
	case http.MethodDelete, http.MethodPost, http.MethodPut, http.MethodPatch:
	default:
		return "", false
	}
	// Every verb on an admin route is Admin, deletes included: a key with
	// only Delete ticked must never remove people or keys.
	if hasPrefix(pattern, adminPrefixes) {
		return groupAdmin, true
	}
	if method == http.MethodDelete {
		return groupDelete, true
	}
	if read {
		// Settings answers can carry addresses and keys.
		if strings.HasPrefix(pattern, "/api/v1/settings") {
			return groupSettings, true
		}
		return groupSee, true
	}
	for _, w := range deleteWords {
		for _, seg := range strings.Split(pattern, "/") {
			if seg == w {
				return groupDelete, true
			}
		}
	}
	switch {
	case hasPrefix(pattern, controlPrefixes), strings.HasSuffix(pattern, "/search"), strings.HasSuffix(pattern, "/rescan"), strings.HasSuffix(pattern, "/library/stats/check"):
		return groupControl, true
	case hasPrefix(pattern, settingsPrefixes):
		return groupSettings, true
	}
	return groupAdd, true
}

// groupOverride finds the pinned group of a pattern, or of a real path such
// as /api/v1/asks/3/approve that a {wildcard} pattern matches.
func groupOverride(method, path string) (string, bool) {
	if g, ok := groupOverrides[method+" "+path]; ok {
		return g, true
	}
	segs := strings.Split(path, "/")
	for _, k := range wildGroupOverrides {
		g := groupOverrides[k]
		m, p, _ := strings.Cut(k, " ")
		if m != method {
			continue
		}
		ps := strings.Split(p, "/")
		if len(ps) != len(segs) {
			continue
		}
		match := true
		for i := range ps {
			if ps[i] != segs[i] && !(strings.HasPrefix(ps[i], "{") && segs[i] != "") {
				match = false
				break
			}
		}
		if match {
			return g, true
		}
	}
	return "", false
}

func knownRoot(path string) bool {
	if strings.HasPrefix(path, "/api/") {
		return strings.HasPrefix(path, "/api/v1/")
	}
	first, _, _ := strings.Cut(strings.TrimPrefix(path, "/"), "/")
	return slices.Contains(knownRoots, first)
}

// hasPrefix reports whether path is one of the prefixes or lies under one,
// by whole path segments: /api/v1/storage covers /api/v1/storage/limits but
// not /api/v1/storage-groups.
func hasPrefix(path string, prefixes []string) bool {
	for _, p := range prefixes {
		if rest, ok := strings.CutPrefix(path, p); ok && (rest == "" || strings.HasPrefix(rest, "/") || strings.HasSuffix(p, "/")) {
			return true
		}
	}
	return false
}

// moduleOf names the module of a path: the first word under /api/v1/, else
// the first word of the path. The root path has the empty module.
func moduleOf(path string) string {
	segs := strings.Split(strings.TrimPrefix(path, "/"), "/")
	if len(segs) >= 3 && segs[0] == "api" && segs[1] == "v1" {
		return segs[2]
	}
	return segs[0]
}

// knownModules are the modules the place list names. A write in a module
// outside this list needs a plan and a yes, so a route of a newer release
// fails safe until the list is updated. TestGroupsMatchRouteGroups keeps the
// list equal to the modules of route-groups.txt.
var knownModules = places.modules()

// knownModule says the module of path is one the place list names.
func knownModule(path string) bool {
	return knownModules[moduleOf(path)]
}

// routeGroup returns the group of a route and whether this program knows the
// route. A route is known when the path rules give it a group and the place
// list gives it a place. The module alone is not enough: closed lines name
// single routes, so a new route beside them has no place yet. Anything else
// is unknown and takes the stricter answer, so a route of a newer release
// waits for a yes until the list is updated.
func routeGroup(method, path string) (string, bool) {
	g, ok := groupFor(method, path)
	if !ok || !knownModule(path) {
		return g, false
	}
	if _, placed := places.placeOf(method, path); !placed {
		return g, false
	}
	return g, true
}

// groupCare ranks how much care a group takes. Lower is stricter. Unknown
// is the strictest, then the groups whose writes wait for a plan and a yes,
// then the groups whose writes run at once.
func groupCare(g string, known bool) int {
	if !known {
		return 0
	}
	switch g {
	case groupAdmin:
		return 1
	case groupDelete:
		return 2
	case groupSettings:
		return 3
	case groupApprove:
		return 4
	case groupPlugins:
		return 5
	case groupControl:
		return 6
	case groupAdd:
		return 7
	default:
		return 8
	}
}

// careGroup works out the group of a call from the pattern of the matched
// route and from the real path, and takes the stricter of the two. A real
// path can read as a freer group than its pattern, such as an id that looks
// like the ending /search, and as a stricter one, such as an id that is a
// delete word. The stricter answer wins, so an id can never lower the care.
// Unknown is the strictest.
func careGroup(method, pattern, path string) (string, bool) {
	gp, okp := routeGroup(method, pattern)
	gr, okr := routeGroup(method, path)
	if !okp || !okr {
		return "", false
	}
	if groupCare(gp, true) <= groupCare(gr, true) {
		return gp, true
	}
	return gr, true
}
