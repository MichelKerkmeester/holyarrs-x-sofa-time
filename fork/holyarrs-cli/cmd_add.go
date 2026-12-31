package main

import (
	"fmt"
	"io"
	"net/url"
	"strconv"
	"strings"
)

// addKinds are the kind words add and ask take, with the routes each one
// uses. The lookup route finds choices by name. The add route takes one id.
type addKind struct {
	lookupPath string
	addPath    string
	idHint     string
	// idPrefixes are the id prefixes the routes of this kind take, from the
	// real handlers. An argument is an id only when it starts with one.
	idPrefixes []string
	// addFlags are the flags the add route of this kind takes, as body
	// fields. A flag outside this list is refused with exit 2.
	addFlags map[string]bool
	// askSeasons says the ask route of this kind takes a seasons list.
	askSeasons bool
}

var addKinds = map[string]addKind{
	"movie": {
		lookupPath: "/api/v1/titles/lookup",
		addPath:    "/api/v1/titles",
		idHint:     "tmdb:<number> or imdb:<tt id>",
		// discover/title_routes.go lookupTitles takes tmdb and imdb only:
		// a tvdb or tvmaze id names a show.
		idPrefixes: []string{"tmdb:", "imdb:"},
		// discover/title_routes.go addTitle reads id, library_folder_id,
		// pick_rules_id, keep_up_to_date, release_gate, gate_delay_days,
		// search_on_add, more_versions, tags, follow. No seasons.
		addFlags: map[string]bool{
			"folder": true, "pick-rules": true, "search": true, "no-search": true, "keep-up": true,
		},
		askSeasons: false,
	},
	"show": {
		lookupPath: "/api/v1/shows/lookup",
		addPath:    "/api/v1/shows",
		idHint:     "tmdb:<id>, tvdb:<id>, tvmaze:<id> or imdb:<tt id>",
		// shows/routes_add.go addShowHelp takes tmdb, tvdb, tvmaze, imdb.
		idPrefixes: []string{"tmdb:", "tvdb:", "tvmaze:", "imdb:"},
		// shows/routes_add.go addShowHelp reads id, library_folder_id,
		// pick_rules_id, keep_up_to_date, seasons, new_seasons,
		// episode_order, details_source, search_on_add, season_numbers,
		// more_versions, tags, follow.
		addFlags: map[string]bool{
			"folder": true, "pick-rules": true, "search": true, "no-search": true, "keep-up": true,
			"seasons": true, "new-seasons": true,
		},
		askSeasons: true,
	},
	"artist": {
		lookupPath: "/api/v1/artists/lookup",
		addPath:    "/api/v1/artists",
		idHint:     "mbid:<MusicBrainz artist id>",
		// music/music.go addArtistHelp takes mbid. requests/routes_asks.go
		// makeAsk also takes musicbrainz: for an artist ask.
		idPrefixes: []string{"mbid:", "musicbrainz:"},
		// music/music.go addArtistHelp reads id, library_folder_id,
		// pick_rules_id, keep_up_to_date, albums, new_albums, album_types,
		// secondary_types, release_statuses, follow. No search_on_add, no
		// seasons.
		addFlags: map[string]bool{
			"folder": true, "pick-rules": true, "keep-up": true,
		},
		askSeasons: false,
	},
}

// looksLikeID says the argument names an id of the kind, not a name. An id
// starts with a prefix the route of that kind takes, like tmdb:693134 for a
// movie or mbid:<uuid> for an artist. Anything else is a name and is looked
// up, because a movie can be called "Mission: Impossible".
func looksLikeID(kind, s string) bool {
	for _, p := range addKinds[kind].idPrefixes {
		if strings.HasPrefix(s, p) && len(s) > len(p) {
			return true
		}
	}
	return false
}

// cmdAdd runs add movie|show|artist <id|name> with its flags. An id posts to
// the add route at once. A name looks the title up, lists up to 10 choices
// with their ids, sends nothing and ends with exit 2. The command never picks
// a title from a name.
func cmdAdd(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	if len(args) == 0 {
		return errf(exitUsage, "Run: holyarrs-cli add movie|show|artist <id|name> [flags]")
	}
	kindName := args[0]
	kind, ok := addKinds[kindName]
	if !ok {
		return errf(exitUsage, "Run: holyarrs-cli add movie|show|artist <id|name> [flags]")
	}
	// Parse the flags. Every flag sets one body field. A field the person
	// did not set stays out of the body, so the server default holds. A flag
	// the kind does not take is refused: the server would ignore it without
	// a word.
	var positional []string
	body := map[string]any{}
	for i := 1; i < len(args); i++ {
		a := args[i]
		switch {
		case a == "--folder":
			if !kind.addFlags["folder"] {
				return errf(exitUsage, "add %s takes no --folder flag. Run: holyarrs-cli add %s <id|name> [flags]", kindName, kindName)
			}
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --folder needs a Library folder id.")
			}
			i++
			n, err := strconv.ParseInt(args[i], 10, 64)
			if err != nil {
				return errf(exitUsage, "Flag --folder needs a Library folder id.")
			}
			body["library_folder_id"] = n
		case strings.HasPrefix(a, "--folder="):
			if !kind.addFlags["folder"] {
				return errf(exitUsage, "add %s takes no --folder flag. Run: holyarrs-cli add %s <id|name> [flags]", kindName, kindName)
			}
			n, err := strconv.ParseInt(strings.TrimPrefix(a, "--folder="), 10, 64)
			if err != nil {
				return errf(exitUsage, "Flag --folder needs a Library folder id.")
			}
			body["library_folder_id"] = n
		case a == "--pick-rules":
			if !kind.addFlags["pick-rules"] {
				return errf(exitUsage, "add %s takes no --pick-rules flag. Run: holyarrs-cli add %s <id|name> [flags]", kindName, kindName)
			}
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --pick-rules needs a Pick rules id.")
			}
			i++
			n, err := strconv.ParseInt(args[i], 10, 64)
			if err != nil {
				return errf(exitUsage, "Flag --pick-rules needs a Pick rules id.")
			}
			body["pick_rules_id"] = n
		case strings.HasPrefix(a, "--pick-rules="):
			if !kind.addFlags["pick-rules"] {
				return errf(exitUsage, "add %s takes no --pick-rules flag. Run: holyarrs-cli add %s <id|name> [flags]", kindName, kindName)
			}
			n, err := strconv.ParseInt(strings.TrimPrefix(a, "--pick-rules="), 10, 64)
			if err != nil {
				return errf(exitUsage, "Flag --pick-rules needs a Pick rules id.")
			}
			body["pick_rules_id"] = n
		case a == "--search":
			if !kind.addFlags["search"] {
				return errf(exitUsage, "add %s takes no --search flag. Run: holyarrs-cli add %s <id|name> [flags]", kindName, kindName)
			}
			body["search_on_add"] = true
		case a == "--no-search":
			if !kind.addFlags["no-search"] {
				return errf(exitUsage, "add %s takes no --no-search flag. Run: holyarrs-cli add %s <id|name> [flags]", kindName, kindName)
			}
			body["search_on_add"] = false
		case a == "--keep-up":
			if !kind.addFlags["keep-up"] {
				return errf(exitUsage, "add %s takes no --keep-up flag. Run: holyarrs-cli add %s <id|name> [flags]", kindName, kindName)
			}
			body["keep_up_to_date"] = true
		case a == "--seasons":
			if !kind.addFlags["seasons"] {
				return errf(exitUsage, "add %s takes no --seasons flag. Run: holyarrs-cli add %s <id|name> [flags]", kindName, kindName)
			}
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --seasons needs a value: all, future, latest, pilot or none.")
			}
			i++
			if !validSeasonChoice(args[i]) {
				return errf(exitUsage, "Flag --seasons needs a value: all, future, latest, pilot or none.")
			}
			body["seasons"] = args[i]
		case strings.HasPrefix(a, "--seasons="):
			if !kind.addFlags["seasons"] {
				return errf(exitUsage, "add %s takes no --seasons flag. Run: holyarrs-cli add %s <id|name> [flags]", kindName, kindName)
			}
			v := strings.TrimPrefix(a, "--seasons=")
			if !validSeasonChoice(v) {
				return errf(exitUsage, "Flag --seasons needs a value: all, future, latest, pilot or none.")
			}
			body["seasons"] = v
		case a == "--new-seasons":
			if !kind.addFlags["new-seasons"] {
				return errf(exitUsage, "add %s takes no --new-seasons flag. Run: holyarrs-cli add %s <id|name> [flags]", kindName, kindName)
			}
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --new-seasons needs a value: all or none.")
			}
			i++
			if args[i] != "all" && args[i] != "none" {
				return errf(exitUsage, "Flag --new-seasons needs a value: all or none.")
			}
			body["new_seasons"] = args[i]
		case strings.HasPrefix(a, "--new-seasons="):
			if !kind.addFlags["new-seasons"] {
				return errf(exitUsage, "add %s takes no --new-seasons flag. Run: holyarrs-cli add %s <id|name> [flags]", kindName, kindName)
			}
			v := strings.TrimPrefix(a, "--new-seasons=")
			if v != "all" && v != "none" {
				return errf(exitUsage, "Flag --new-seasons needs a value: all or none.")
			}
			body["new_seasons"] = v
		case strings.HasPrefix(a, "-"):
			return errf(exitUsage, "Unknown flag %s. Run: holyarrs-cli add %s <id|name> [flags]", a, kindName)
		default:
			positional = append(positional, a)
		}
	}
	if len(positional) != 1 {
		return errf(exitUsage, "Run: holyarrs-cli add %s <id|name> [flags]", kindName)
	}
	target := positional[0]
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	if !looksLikeID(kindName, target) {
		// A name is looked up, never guessed. The choices print with
		// their ids, nothing is sent, and the run ends with exit 2.
		return lookupChoices(g, dir, name, c, spec, kindName, kind, target, stdout, stderr)
	}
	body["id"] = target
	b, err := marshalJSON(body, false)
	if err != nil {
		return errf(exitFail, "Cannot build the body: %s", err)
	}
	return gateCall(g, dir, name, c, spec, "POST", kind.addPath, nil, b, "application/json", printAdded, nil, stdout, stderr)
}

// validSeasonChoice says the value is one the show add route takes, from
// library.ValidSeasonChoice in app/backend/internal/library/show_shared.go.
func validSeasonChoice(v string) bool {
	switch v {
	case "all", "future", "latest", "pilot", "none":
		return true
	}
	return false
}

// lookupChoices looks a name up and prints up to 10 choices with their ids.
// It sends no write and ends with exit 2, so the person picks the id. One
// match says "Found one match. Run:". Results already in the Library are
// named before the list. With --json the answer is an object with choices
// and in_library.
func lookupChoices(g *globals, dir, name string, c *client, spec *serverSpec, kindName string, kind addKind, term string, stdout, stderr io.Writer) *cliError {
	query := url.Values{"term": []string{term}}
	decoded, cerr := decodePath(kind.lookupPath)
	if cerr != nil {
		return cerr
	}
	op := spec.match("GET", decoded)
	if op == nil {
		return errf(exitNotFound, "This server has no such route. Try: holyarrs-cli routes <words>")
	}
	resp, cerr := c.do("GET", kind.lookupPath, query)
	if cerr != nil {
		return cerr
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return errf(exitFail, "The server did not answer with JSON.")
	}
	// The list field is movies, shows or artists, after the kind.
	listField := map[string]string{"movie": "movies", "show": "shows", "artist": "artists"}[kindName]
	list, ok := m[listField].([]any)
	if !ok || len(list) == 0 {
		if g.json {
			printJSON(stdout, choicesJSON(nil, nil))
		} else {
			fmt.Fprintf(stdout, "Nothing found for %s.\n", outText(term))
		}
		return errf(exitUsage, "")
	}
	// rows holds id, label and year text per choice. inLibrary holds the
	// lines for results already in the Library.
	rows := make([][]string, 0, 10)
	var inLibrary []string
	for _, item := range list {
		if len(rows) >= 10 {
			break
		}
		entry, ok := item.(map[string]any)
		if !ok {
			continue
		}
		id := lookupID(entry, kindName)
		if id == "" {
			continue
		}
		label := nameYear(entry)
		year := yearText(entry)
		if tid := strField(entry, "title_id"); tid != "" && tid != "0" {
			line := fmt.Sprintf("%s is already in the Library (title %s).", outText(label), outText(tid))
			if g.json {
				inLibrary = append(inLibrary, line)
			} else {
				fmt.Fprintln(stdout, line)
			}
			continue
		}
		rows = append(rows, []string{id, label, year})
	}
	if len(rows) == 0 && len(inLibrary) == 0 {
		if g.json {
			printJSON(stdout, choicesJSON(nil, nil))
		} else {
			fmt.Fprintf(stdout, "Nothing found for %s.\n", outText(term))
		}
		return errf(exitUsage, "")
	}
	if g.json {
		printJSON(stdout, choicesJSON(rows, inLibrary))
		return errf(exitUsage, "")
	}
	printChoices(stdout, kindName, rows, nil)
	return errf(exitUsage, "")
}

// lookupID reads the id to add of one lookup result. A movie carries its
// tmdb id in the ids map, a show its tmdb id too, and an artist its mbid.
func lookupID(entry map[string]any, kindName string) string {
	if ids, ok := entry["ids"].(map[string]any); ok {
		switch kindName {
		case "movie", "show":
			if id := strField(ids, "tmdb"); id != "" {
				return "tmdb:" + id
			}
			if id := strField(ids, "imdb"); id != "" {
				return "imdb:" + id
			}
		case "artist":
			if id := strField(ids, "mbid"); id != "" {
				return "mbid:" + id
			}
		}
	}
	// An artist answer can carry the mbid at the top level.
	if kindName == "artist" {
		if id := strField(entry, "mbid"); id != "" {
			return "mbid:" + id
		}
	}
	return ""
}

// cmdAsk runs ask movie|show|artist <id> [--seasons 1,2]. It posts kind, id
// and seasons to POST /api/v1/asks. The answer says joined or already asked
// when the server says so. A kind whose ask route takes no seasons refuses
// the flag, like requests/routes_asks.go makeAsk refuses seasons for a movie.
func cmdAsk(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	if len(args) == 0 {
		return errf(exitUsage, "Run: holyarrs-cli ask movie|show|artist <id> [--seasons 1,2]")
	}
	kindName := args[0]
	kind, ok := addKinds[kindName]
	if !ok {
		return errf(exitUsage, "Run: holyarrs-cli ask movie|show|artist <id> [--seasons 1,2]")
	}
	var positional []string
	body := map[string]any{"kind": kindName}
	for i := 1; i < len(args); i++ {
		a := args[i]
		switch {
		case a == "--seasons":
			if !kind.askSeasons {
				return errf(exitUsage, "ask %s takes no --seasons flag. Run: holyarrs-cli ask %s <id>", kindName, kindName)
			}
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --seasons needs a list like 1,2.")
			}
			i++
			seasons, cerr := parseSeasons(args[i])
			if cerr != nil {
				return cerr
			}
			body["seasons"] = seasons
		case strings.HasPrefix(a, "--seasons="):
			if !kind.askSeasons {
				return errf(exitUsage, "ask %s takes no --seasons flag. Run: holyarrs-cli ask %s <id>", kindName, kindName)
			}
			seasons, cerr := parseSeasons(strings.TrimPrefix(a, "--seasons="))
			if cerr != nil {
				return cerr
			}
			body["seasons"] = seasons
		case strings.HasPrefix(a, "-"):
			return errf(exitUsage, "Unknown flag %s. Run: holyarrs-cli ask %s <id> [--seasons 1,2]", a, kindName)
		default:
			positional = append(positional, a)
		}
	}
	if len(positional) != 1 {
		return errf(exitUsage, "Run: holyarrs-cli ask %s <id> [--seasons 1,2]", kindName)
	}
	id := positional[0]
	if !looksLikeID(kindName, id) {
		return errf(exitUsage, "Ask needs an id, not a name. Find the id with: holyarrs-cli add %s <name>", kindName)
	}
	body["id"] = id
	b, err := marshalJSON(body, false)
	if err != nil {
		return errf(exitFail, "Cannot build the body: %s", err)
	}
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	return gateCall(g, dir, name, c, spec, "POST", "/api/v1/asks", nil, b, "application/json", printAsked, nil, stdout, stderr)
}

// parseSeasons reads a --seasons list like 1,2 into a list of numbers.
func parseSeasons(s string) ([]int, *cliError) {
	var out []int
	for _, part := range strings.Split(s, ",") {
		part = strings.TrimSpace(part)
		if part == "" {
			continue
		}
		n, err := strconv.Atoi(part)
		if err != nil || n < 0 {
			return nil, errf(exitUsage, "Flag --seasons needs a list of numbers like 1,2.")
		}
		out = append(out, n)
	}
	if len(out) == 0 {
		return nil, errf(exitUsage, "Flag --seasons needs a list of numbers like 1,2.")
	}
	return out, nil
}
