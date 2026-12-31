package main

import (
	"fmt"
	"io"
	"net/url"
	"strconv"
	"strings"
	"time"
)

// The calendar command reads GET /api/v1/calendar and prints the dates as a
// table. The answer is built in app/backend/internal/discover/calendar.go:82
// from calendarRow rows (:235) that embed library.CalendarEntry
// (app/backend/internal/library/calendar.go:18). A timed episode carries its
// exact air time in date, any other date stands at midnight UTC of its air
// day and names that day in air_day.

// localZone is the zone the times of the server print in. The server sends
// UTC with many decimals, and a person reads their own zone. Tests swap in a
// fixed zone.
var localZone = time.Local

// localTimeText reads a server time and prints it in the local zone,
// down to the minute. A text that is not a time comes back unchanged, so a
// wrong answer never disappears.
func localTimeText(s string) string {
	if s == "" {
		return ""
	}
	t, err := time.Parse(time.RFC3339Nano, s)
	if err != nil {
		return s
	}
	return t.In(localZone).Format("2006-01-02 15:04")
}

// calendarUsage is the line a wrong call points to.
const calendarUsage = "Run: holyarrs-cli calendar [--days <n>] [--from <date>] [--to <date>]"

// cmdCalendar runs calendar. It reads GET /api/v1/calendar for the days the
// person asks for and prints them as a table.
func cmdCalendar(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	if cerr := noLimitFlag(g); cerr != nil {
		return cerr
	}
	var from, to string
	days := 14
	daysSet := false
	for i := 0; i < len(args); i++ {
		a := args[i]
		switch {
		case a == "--from":
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --from needs a date like 2026-01-02.")
			}
			i++
			from = args[i]
		case strings.HasPrefix(a, "--from="):
			from = strings.TrimPrefix(a, "--from=")
		case a == "--to":
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --to needs a date like 2026-01-02.")
			}
			i++
			to = args[i]
		case strings.HasPrefix(a, "--to="):
			to = strings.TrimPrefix(a, "--to=")
		case a == "--days":
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --days needs a number of days.")
			}
			i++
			n, err := strconv.Atoi(args[i])
			if err != nil {
				return errf(exitUsage, "Flag --days needs a number of days.")
			}
			days, daysSet = n, true
		case strings.HasPrefix(a, "--days="):
			n, err := strconv.Atoi(strings.TrimPrefix(a, "--days="))
			if err != nil {
				return errf(exitUsage, "Flag --days needs a number of days.")
			}
			days, daysSet = n, true
		case strings.HasPrefix(a, "-"):
			return errf(exitUsage, "Unknown flag %s. %s", a, calendarUsage)
		default:
			return errf(exitUsage, "%s", calendarUsage)
		}
	}
	if daysSet && to != "" {
		return errf(exitUsage, "Flag --days and --to do not go together. %s", calendarUsage)
	}
	if daysSet && (days < 1 || days > 366) {
		return errf(exitUsage, "Flag --days needs a number from 1 to 366.")
	}
	// The days are read in the local zone, so the list starts on the day the
	// person is in.
	if from == "" {
		from = time.Now().In(localZone).Format("2006-01-02")
	}
	if _, err := time.Parse("2006-01-02", from); err != nil {
		return errf(exitUsage, "Flag --from needs a date like 2026-01-02.")
	}
	if to == "" {
		start, _ := time.Parse("2006-01-02", from)
		to = start.AddDate(0, 0, days).Format("2006-01-02")
	}
	start, _ := time.Parse("2006-01-02", from)
	end, err := time.Parse("2006-01-02", to)
	if err != nil {
		return errf(exitUsage, "Flag --to needs a date like 2026-01-02.")
	}
	// The server refuses the same range (discover/calendar.go:57), so the
	// command refuses it before a call is sent.
	if !end.After(start) || end.Sub(start) > 366*24*time.Hour {
		return errf(exitUsage, "The to date must be after the from date, at most a year later.")
	}
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	query := url.Values{"from": []string{from}, "to": []string{to}}
	return nameRight(spec, "GET", "/api/v1/calendar", gateCall(g, dir, name, c, spec, "GET", "/api/v1/calendar", query, nil, "", printCalendar, nil, stdout, stderr))
}

// calendarKindWords holds the plain words of the calendar kinds the English
// message catalogue of HolyArrs names (discover.json, the kindWord map of
// app/frontend/src/lib/discover/calendar.ts).
var calendarKindWords = map[string]string{
	"cinema":   "In cinemas",
	"digital":  "Movie release",
	"physical": "Movie release",
	"episode":  "Episode",
	"album":    "Album release",
}

// calendarStateWords holds the plain words of the slot states the English
// message catalogue of HolyArrs names (discover.json, titleLibrary). The
// calendar page itself shows a dot for a state, not a word, so only these
// two have one. Any other state keeps its code with the underscores as
// spaces.
var calendarStateWords = map[string]string{
	"not_out_yet": "Not out yet",
	"missing":     "Missing",
}

// printCalendar prints the calendar answer as a table. A timed row shows its
// air time in the local zone, any other row its air day. The fields beside
// the dates are named under the table, so no part of the answer is dropped
// in silence.
func printCalendar(w io.Writer, resp *response, jsonOut bool) *cliError {
	if jsonOut {
		return printAnswer(w, resp, true)
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return printAnswer(w, resp, false)
	}
	from := strFieldFold(m, "from")
	to := strFieldFold(m, "to")
	list, ok := m["dates"].([]any)
	if !ok {
		return printAnswer(w, resp, false)
	}
	if len(list) == 0 {
		fmt.Fprintf(w, "Nothing airs between %s and %s.\n", outText(from), outText(to))
	} else {
		fmt.Fprintf(w, "Airs between %s and %s.\n", outText(from), outText(to))
		head := []string{"When", "Name", "Kind", "Episode", "State", "Followed by"}
		rows := make([][]string, 0, len(list))
		for _, item := range list {
			e, ok := item.(map[string]any)
			if !ok {
				continue
			}
			name := strFieldFold(e, "name")
			if y, ok := numField(e, "year"); ok && y > 0 {
				name = fmt.Sprintf("%s (%d)", name, y)
			}
			rows = append(rows, []string{
				calendarWhen(e),
				name,
				codeText(calendarKindWords, strFieldFold(e, "kind")),
				calendarEpisode(e),
				codeText(calendarStateWords, strFieldFold(e, "state")),
				calendarFollowers(e),
			})
		}
		head, rows = dropEmptyColumns(head, rows)
		printTable(w, head, rows)
	}
	if t := strFieldFold(m, "titles"); t != "" && t != "all" {
		fmt.Fprintf(w, "This list holds %s only.\n", outText(t))
	}
	if n, ok := numField(m, "my_follows"); ok && n > 0 {
		fmt.Fprintf(w, "You follow %d titles.\n", n)
	}
	if n, ok := numField(m, "people"); ok && n > 0 {
		fmt.Fprintf(w, "%d people use this server.\n", n)
	}
	if b, ok := m["library_empty"].(bool); ok && b {
		fmt.Fprintln(w, "The Library is empty.")
	}
	if b, ok := m["personal"].(bool); ok && b {
		fmt.Fprintln(w, "This is your own calendar.")
	}
	return nil
}

// calendarWhen reads the When cell of a calendar row: the air time in the
// local zone when the row is timed, else its air day. A date that is not
// timed stands at midnight UTC of its air day (library/calendar.go:27), so
// its UTC day is the air day and the local zone must not move it.
func calendarWhen(e map[string]any) string {
	if timed, ok := e["timed"].(bool); ok && timed {
		return localTimeText(strFieldFold(e, "date"))
	}
	if day := strFieldFold(e, "air_day"); day != "" {
		return day
	}
	date := strFieldFold(e, "date")
	if t, err := time.Parse(time.RFC3339Nano, date); err == nil {
		return t.UTC().Format("2006-01-02")
	}
	return date
}

// calendarEpisode reads the Episode cell: the season and episode numbers of
// an episode with its name, or the album of a music date.
func calendarEpisode(e map[string]any) string {
	if album := strFieldFold(e, "album"); album != "" {
		return album
	}
	season, hasSeason := numField(e, "season")
	episode, hasEpisode := numField(e, "episode")
	if !hasSeason || !hasEpisode {
		return ""
	}
	label := fmt.Sprintf("S%02dE%02d", season, episode)
	if name := strFieldFold(e, "episode_name"); name != "" {
		label += " " + name
	}
	return label
}

// calendarFollowers names the people who follow the title of a row. The
// viewer is named when the row says they follow it.
func calendarFollowers(e map[string]any) string {
	var names []string
	if list, ok := e["followers"].([]any); ok {
		for _, item := range list {
			f, ok := item.(map[string]any)
			if !ok {
				continue
			}
			if n := strFieldFold(f, "name"); n != "" {
				names = append(names, n)
			}
		}
	}
	if following, ok := e["following"].(bool); ok && following && len(names) == 0 {
		names = append(names, "you")
	}
	return strings.Join(names, ", ")
}
