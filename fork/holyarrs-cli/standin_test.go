package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"sync"
	"testing"
	"time"
)

// The keys of the stand-in. They are invented and hold no real secret.
const (
	readKey    = "hak_read0123456789abcdef0123456789ab"
	adminKey   = "hak_admin0123456789abcdef0123456789"
	calKey     = "hak_cal0123456789abcdef0123456789ab"
	calOnlyKey = "hak_calonly0123456789abcdef0123456"
	wrongKey   = "hak_wrong0123456789abcdef0123456789"
	// writerKey may write but has no manage_library right, so it cannot
	// read jobs. controlKey holds the control scope, which even all does
	// not cover on the real server. writeOnlyKey holds the write scope
	// without the read scope, so it can queue a job but not read it.
	writerKey    = "hak_writer0123456789abcdef0123456"
	controlKey   = "hak_control0123456789abcdef012345"
	writeOnlyKey = "hak_writeonly0123456789abcdef0123"
)

// standinKey describes what one key of the stand-in may do.
type standinKey struct {
	scopes    []string
	perms     []string
	role      string
	name      string
	maxRating string
}

// recordedRequest is one request the stand-in saw.
type recordedRequest struct {
	Method      string
	Path        string
	Query       string
	Key         string
	Body        string
	ContentType string
}

// standin is a HolyArrs stand-in. It serves an invented route list, checks
// keys and scopes the way the real server does, and records every request.
type standin struct {
	t           *testing.T
	srv         *httptest.Server
	mux         *http.ServeMux
	mu          sync.Mutex
	requests    []recordedRequest
	keys        map[string]standinKey
	openapi     []byte
	failOpenAPI bool
	slowDelay   time.Duration
	redirectTo  string
	// changes lists what a write actually changed, so a test can prove
	// that a plan sent no change.
	changes []string
	// jobs holds the queued jobs and how each one ends.
	jobs          map[string]*standinJob
	jobSeq        int
	jobEndState   string // done, failed or cancelled
	jobPollsToEnd int    // polls before the end state
	jobStuck      bool   // never ends, for the time limit
	// confirms holds the open confirmation ids, like webserver.Confirms.
	confirms   map[string]string // id -> method and path
	confirmSeq int
	// previewRev changes the answer of the delete preview, so a test can
	// prove that a changed preview voids a plan.
	previewRev int
	// previewDelay holds the preview answer back, so a test can make two
	// runs overlap inside the gate. It changes no answer, only the timing.
	previewDelay time.Duration
	// uploadMax is the largest accepted upload body; above it the avatar
	// route answers 413 like the real one.
	uploadMax int64
	// pagedTotal is the row count of the paged list route.
	pagedTotal int
	// downloadRows holds the rows the downloads view answers, so a test can
	// empty the queue or lock a row.
	downloadRows []map[string]any
	// calendarDates holds the rows the calendar answers, so a test can empty
	// the list.
	calendarDates []map[string]any
	// events holds the rows the history answer gives, so a test can empty
	// the list.
	events []map[string]any
	// watched holds the answer of the my/watched route, so a test can turn
	// watch history off or unlink the person.
	watched map[string]any
	// messages holds the rows the messages list answers, so a test can empty
	// the list.
	messages []map[string]any
	// jobRows holds the rows the jobs list answers, so a test can empty the
	// list. The single job route answers them too, so the list and the single
	// read agree.
	jobRows []map[string]any
	// activeRows holds the rows the active jobs list answers.
	activeRows []map[string]any
	// checkRows holds the rows the health checks answer, so a test can set a
	// warning. The worst state is the state of the first row, like the real
	// answerChecks reads it.
	checkRows []map[string]any
	// syncRows holds the Downloader trouble rows the checks answer carries.
	syncRows []map[string]any
	// diskRows holds the rows the disks answer gives, so a test can empty the
	// list.
	diskRows []map[string]any
	// askRows holds the rows the asks list answers when a test sets them.
	// Without them the handler answers its two built-in asks.
	askRows []map[string]any
	// titleCount is how many titles the titles list answers.
	titleCount int
	// withExample adds the invented routes of the worked example, so a test
	// can run a marked command against a server with and without them.
	withExample bool
}

// standinJob is one queued job of the stand-in.
type standinJob struct {
	id     string
	polls  int
	result map[string]any // the result the job holds when it ends
}

func newStandin(t *testing.T) *standin {
	t.Helper()
	return newStandinFull(t, false)
}

// newStandinWithExample returns a stand-in that also serves the invented
// routes of the worked example in example_feature_test.go.
func newStandinWithExample(t *testing.T) *standin {
	t.Helper()
	return newStandinFull(t, true)
}

func newStandinFull(t *testing.T, withExample bool) *standin {
	t.Helper()
	s := &standin{
		t:             t,
		keys:          standinKeys(),
		openapi:       inventedOpenAPI(withExample),
		jobs:          map[string]*standinJob{},
		confirms:      map[string]string{},
		jobEndState:   "done",
		jobPollsToEnd: 2,
		uploadMax:     1 << 20,
		pagedTotal:    25,
		downloadRows:  defaultDownloadRows(),
		calendarDates: defaultCalendarDates(),
		events:        defaultEvents(),
		watched:       defaultWatched(),
		messages:      defaultMessages(),
		jobRows:       defaultJobRows(),
		activeRows:    defaultActiveRows(),
		checkRows:     defaultCheckRows(),
		diskRows:      defaultDiskRows(),
		titleCount:    25,
		withExample:   withExample,
	}
	s.mux = s.routes()
	s.srv = httptest.NewServer(s)
	t.Cleanup(func() {
		s.srv.CloseClientConnections()
		s.srv.Close()
	})
	return s
}

func standinKeys() map[string]standinKey {
	return map[string]standinKey{
		readKey: {
			scopes: []string{"read"}, perms: []string{"signed_in", "self"},
			role: "member", name: "Ada Example", maxRating: "PG-13",
		},
		adminKey: {
			scopes: []string{"all"}, perms: []string{"signed_in", "self", "manage_library", "users", "settings", "approve"},
			role: "admin", name: "Root Example", maxRating: "",
		},
		calKey: {
			// The route list itself needs the read scope, so a key that
			// reads the feed holds both.
			scopes: []string{"read", "calendar_read"}, perms: []string{"signed_in"},
			role: "member", name: "Cal Example", maxRating: "",
		},
		calOnlyKey: {
			// A key without the read scope. The route list refuses it,
			// so a test can prove that routes does not fall back to an
			// old copy on a 403.
			scopes: []string{"calendar_read"}, perms: []string{"signed_in"},
			role: "member", name: "Cal Only", maxRating: "",
		},
		writerKey: {
			// Writes but no manage_library right: the job read refuses
			// it, like the real server does.
			scopes: []string{"read", "write"}, perms: []string{"signed_in", "self"},
			role: "member", name: "Wren Example", maxRating: "",
		},
		controlKey: {
			// The control scope, which all does not cover.
			scopes: []string{"read", "write", "admin", "control"},
			perms:  []string{"signed_in", "self", "manage_library", "users", "settings", "approve"},
			role:   "admin", name: "Root Example", maxRating: "",
		},
		writeOnlyKey: {
			// The write scope without the read scope. The route list
			// refuses it, so a test warms the cache with another key
			// first and swaps this one in, like the calendar test does.
			scopes: []string{"write"}, perms: []string{"signed_in", "manage_library"},
			role: "member", name: "Wren Example", maxRating: "",
		},
	}
}

func (s *standin) url() string { return s.srv.URL }

func (s *standin) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	// The body is read here so a test can prove what a call sent, and put
	// back for the handler.
	var body []byte
	if r.Body != nil {
		body, _ = io.ReadAll(io.LimitReader(r.Body, 1<<20))
		r.Body = io.NopCloser(bytes.NewReader(body))
	}
	s.mu.Lock()
	s.requests = append(s.requests, recordedRequest{
		Method: r.Method, Path: r.URL.Path, Query: r.URL.RawQuery,
		Key: r.Header.Get("X-Api-Key"), Body: string(body),
		ContentType: r.Header.Get("Content-Type"),
	})
	s.mu.Unlock()
	s.mux.ServeHTTP(w, r)
}

// countRequests is how many requests the stand-in saw in total.
func (s *standin) countRequests() int {
	s.mu.Lock()
	defer s.mu.Unlock()
	return len(s.requests)
}

// countPath is how many requests went to one path.
func (s *standin) countPath(path string) int {
	s.mu.Lock()
	defer s.mu.Unlock()
	n := 0
	for _, r := range s.requests {
		if r.Path == path {
			n++
		}
	}
	return n
}

// requestsTo lists the recorded requests to one path.
func (s *standin) requestsTo(path string) []recordedRequest {
	s.mu.Lock()
	defer s.mu.Unlock()
	var out []recordedRequest
	for _, r := range s.requests {
		if r.Path == path {
			out = append(out, r)
		}
	}
	return out
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	b, _ := json.Marshal(v)
	_, _ = w.Write(b)
}

// scopeCovered says the key's scopes cover the route's scope. It mirrors
// ScopesCover of the real server: read covers the two feed scopes, and all
// covers everything but control and the app-only scopes.
func scopeCovered(have []string, need string) bool {
	for _, h := range have {
		if h == need {
			return true
		}
	}
	if (need == "health_read" || need == "calendar_read") && hasPerm(have, "read") {
		return true
	}
	if need == "control" || need == "mcp" || need == "compat" || need == "app" {
		return false
	}
	return hasPerm(have, "all")
}

func hasPerm(perms []string, want string) bool {
	for _, p := range perms {
		if p == want {
			return true
		}
	}
	return false
}

// auth checks the key, the scope and the permission of a route, the way the
// real server does. It writes the refusal and returns false when the call
// may not run.
func (s *standin) auth(w http.ResponseWriter, r *http.Request, scope, permission string) (standinKey, bool) {
	k, ok := s.keys[r.Header.Get("X-Api-Key")]
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]any{"error": "API key not accepted"})
		return standinKey{}, false
	}
	if !scopeCovered(k.scopes, scope) {
		// The words are the real Gate's, app/backend/internal/accounts/scopes.go:783.
		writeJSON(w, http.StatusForbidden, map[string]any{"error": "this API key's scope does not cover this route; make a key with the " + scope + " scope"})
		return standinKey{}, false
	}
	if !hasPerm(k.perms, permission) {
		// The words are the real Gate's, app/backend/internal/accounts/scopes.go:795.
		writeJSON(w, http.StatusForbidden, map[string]any{"error": "your account may not do this; ask the owner"})
		return standinKey{}, false
	}
	return k, true
}

// recordChange notes that a write changed something.
func (s *standin) recordChange(what string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.changes = append(s.changes, what)
}

// countChanges is how many writes actually changed something.
func (s *standin) countChanges() int {
	s.mu.Lock()
	defer s.mu.Unlock()
	return len(s.changes)
}

// setPreviewRev moves the answer of the delete preview, so a test can
// change what a preview says between the plan and the yes.
func (s *standin) setPreviewRev(n int) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.previewRev = n
}

// setPreviewDelay holds the preview answer back for d, so two runs that
// start together really overlap.
func (s *standin) setPreviewDelay(d time.Duration) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.previewDelay = d
}

// setUploadMax sets the largest accepted upload body.
func (s *standin) setUploadMax(n int64) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.uploadMax = n
}

// setPagedTotal sets the row count of the paged list route.
func (s *standin) setPagedTotal(n int) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.pagedTotal = n
}

// setJobEnd sets the state a job reaches and after how many polls.
func (s *standin) setJobEnd(state string, pollsToEnd int) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.jobEndState = state
	s.jobPollsToEnd = pollsToEnd
	s.jobStuck = false
}

// setJobStuck makes every job run forever, for the time limit test.
func (s *standin) setJobStuck(stuck bool) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.jobStuck = stuck
}

// newJob queues a job and returns its id as text and as a number. The real
// answers carry the id as a JSON number.
func (s *standin) newJob() (string, int64) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.jobSeq++
	num := int64(s.jobSeq)
	id := strconv.FormatInt(num, 10)
	s.jobs[id] = &standinJob{id: id}
	return id, num
}

// setJobResult gives a queued job the result it holds when it ends, like
// the real jobs hold the plan of a dry run.
func (s *standin) setJobResult(id string, result map[string]any) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if j, ok := s.jobs[id]; ok {
		j.result = result
	}
}

// defaultDownloadRows is the queue the stand-in starts with. The field names
// are the json names of DownloadRow,
// app/backend/internal/downloads/routes_downloads.go:37, which embeds
// DownloadView, download_view.go:13.
func defaultDownloadRows() []map[string]any {
	return []map[string]any{
		// An active download the tests pause and resume.
		{"id": int64(1), "state": "downloading", "label": "Downloading", "progress": 0.42, "speed": int64(1200000), "active": true,
			"phase": "downloading", "name": "Example.Movie.2026.1080p", "title_id": int64(101), "title": "Example Movie",
			"downloader": "nas", "size": int64(1500000000), "can_act": true},
		// A row whose Downloader is read only here (client_locked,
		// routes_downloads.go:62).
		{"id": int64(2), "state": "paused", "label": "Paused in the Downloader", "progress": 0.1, "active": false,
			"phase": "paused", "name": "Example.Show.S01.1080p", "title_id": int64(102), "title": "Example Show",
			"downloader": "nas", "size": int64(2000000000), "can_act": true, "client_locked": true},
		// A finished download. Pause and resume refuse it, remove takes it.
		{"id": int64(3), "state": "done", "label": "Done", "progress": 1, "active": false,
			"phase": "done", "name": "Old.Example.Movie.2025.1080p", "title_id": int64(103), "title": "Old Example Movie",
			"downloader": "nas", "size": int64(1200000000), "can_act": true},
		// An active download the earlier care tests pause by id.
		{"id": int64(4), "state": "downloading", "label": "Downloading", "progress": 0.5, "active": true,
			"phase": "downloading", "name": "Another.Example.2026.1080p", "title_id": int64(104), "title": "Another Example",
			"downloader": "nas", "size": int64(800000000), "can_act": true},
		// A row HolyArrs is putting in the Library. can_act is false
		// (routes_downloads.go:492), so remove waits.
		{"id": int64(5), "state": "done", "label": "Importing", "progress": 1, "active": false,
			"phase": "importing", "name": "Importing.Example.2026.1080p", "title_id": int64(105), "title": "Importing Example",
			"downloader": "nas", "size": int64(900000000), "can_act": false},
	}
}

// setDownloadRows replaces the rows the downloads view answers.
func (s *standin) setDownloadRows(rows []map[string]any) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.downloadRows = rows
}

// downloadRow finds a view row by its path id. A id that is not a number is
// no such download, the way idIn reads it (routes_downloaders.go:205).
func (s *standin) downloadRow(idText string) map[string]any {
	id, err := strconv.ParseInt(idText, 10, 64)
	if err != nil {
		return nil
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	for _, row := range s.downloadRows {
		if n, ok := row["id"].(int64); ok && n == id {
			return row
		}
	}
	return nil
}

// standinDownloadAct answers a pause or resume the way routes_control.go
// downloadAct (:85) and clientControlError (:68) do: 404 "no such download"
// for an unknown id, 409 for a read-only Downloader (read_only.go:18) or a
// download that ended (failure.go:32), and {"ok": true} (:104) when the
// change applied.
func (s *standin) standinDownloadAct(w http.ResponseWriter, r *http.Request, action string) {
	if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
		return
	}
	row := s.downloadRow(r.PathValue("id"))
	if row == nil {
		writeJSON(w, http.StatusNotFound, map[string]any{"error": "no such download"})
		return
	}
	if locked, _ := row["client_locked"].(bool); locked {
		writeJSON(w, http.StatusConflict, map[string]any{"error": "this Downloader is read only here; HolyArrs does not change it"})
		return
	}
	if active, _ := row["active"].(bool); !active {
		writeJSON(w, http.StatusConflict, map[string]any{"error": "this download is not active any more"})
		return
	}
	s.recordChange(action + " download " + r.PathValue("id"))
	writeJSON(w, http.StatusOK, map[string]any{"ok": true})
}

// standinDownloadAllAct answers a pause-all or resume-all the way
// routes_control.go allAct (:388) does: the clients the call acted on, each
// a ClientView (:310).
func (s *standin) standinDownloadAllAct(w http.ResponseWriter, r *http.Request, action string) {
	if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
		return
	}
	s.recordChange(action + " all downloads")
	writeJSON(w, http.StatusOK, map[string]any{"clients": []any{
		map[string]any{"id": int64(1), "name": "nas", "kind": "qbittorrent", "protocol": "torrent", "controls": true, "torrent_controls": true},
	}})
}

// defaultCalendarDates is the calendar the stand-in starts with. The field
// names are the json names of library.CalendarEntry,
// app/backend/internal/library/calendar.go:18, plus the follows of
// discover/calendar.go:235.
func defaultCalendarDates() []map[string]any {
	return []map[string]any{
		// A timed episode: date is the exact air time in UTC.
		{"title_id": int64(201), "name": "Example Show", "kind": "episode",
			"date": "2026-01-02T15:04:05.123456789Z", "timed": true, "air_day": "2026-01-02",
			"season": 1, "episode": 2, "episode_name": "The Example", "state": "missing",
			"following": true,
			"followers": []any{map[string]any{"id": int64(2), "name": "Ada Example", "me": true}}},
		// A cinema date: not timed, so its air day is named.
		{"title_id": int64(202), "name": "Example Movie", "year": 2026, "kind": "cinema",
			"date": "2026-01-03T00:00:00Z", "timed": false, "air_day": "2026-01-03"},
		// An album date.
		{"title_id": int64(203), "name": "Example Artist", "kind": "album",
			"date": "2026-01-05T00:00:00Z", "timed": false, "air_day": "2026-01-05",
			"album": "Example Album", "album_type": "studio", "tracks": 10, "have": 4},
	}
}

// setCalendarDates replaces the rows the calendar answers.
func (s *standin) setCalendarDates(rows []map[string]any) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.calendarDates = rows
}

// standinBriefIDs reads the ids of an ids ask the way briefIDs of
// app/backend/cmd/holyarrs/titles_brief.go:36 does, with its refusal words.
func standinBriefIDs(q url.Values, brief bool) ([]int64, string) {
	if !brief {
		return nil, "ids needs brief=1"
	}
	if strings.TrimSpace(q.Get("q")) != "" {
		return nil, "ids and q cannot be used together"
	}
	if len(q["ids"]) > 1 {
		return nil, "ids can be given once"
	}
	raw := q.Get("ids")
	if strings.Count(raw, ",") >= 500 {
		return nil, "ids takes at most 500 title ids"
	}
	var ids []int64
	for _, s := range strings.Split(raw, ",") {
		s = strings.TrimSpace(s)
		n, err := strconv.ParseInt(s, 10, 64)
		if err != nil || n <= 0 || strings.HasPrefix(s, "+") {
			return nil, "ids must be title ids joined by commas"
		}
		ids = append(ids, n)
	}
	return ids, ""
}

// standinTitleBrief answers one id of an ids read with its TitleBrief row,
// mediafiles/titles_brief.go:16. The 25 movies of the whole list answer
// too, and three further titles the activity tests name.
func standinTitleBrief(id int64) (map[string]any, bool) {
	if id >= 1 && id <= 25 {
		return map[string]any{
			"id": id, "kind": "movie", "name": fmt.Sprintf("Title %d", id),
			"artwork": []any{}, "slots": []any{map[string]any{"state": "in_library"}},
		}, true
	}
	extra := map[int64]map[string]any{
		201: {"id": int64(201), "kind": "show", "name": "Example Show", "artwork": []any{}, "slots": []any{}},
		202: {"id": int64(202), "kind": "show", "name": "Another Show", "artwork": []any{}, "slots": []any{}},
		203: {"id": int64(203), "kind": "artist", "name": "Example Artist", "artwork": []any{}, "slots": []any{}},
	}
	row, ok := extra[id]
	return row, ok
}

// standinEventDay reads a day or a full RFC 3339 time, the two shapes
// parseDay of history_events.go:60 reads.
func standinEventDay(v string) (time.Time, error) {
	if t, err := time.Parse("2006-01-02", v); err == nil {
		return t, nil
	}
	return time.Parse(time.RFC3339, v)
}

// defaultEvents is the history the stand-in starts with. The rows carry the
// Go field names of database.Event,
// app/backend/internal/core/database/events.go:36, with the json names of
// EventView, app/backend/internal/shows/history_events.go:22.
func defaultEvents() []map[string]any {
	return []map[string]any{
		{"ID": int64(41), "At": "2026-01-02T15:04:05.123456789Z",
			"Actor": map[string]any{"kind": "user", "id": int64(2)},
			"Kind":  "import_done", "TitleID": int64(101), "Summary": "Imported Example Movie",
			"title_name": "Example Movie", "actor_name": "Ada Example"},
		{"ID": int64(42), "At": "2026-01-03T09:30:00Z",
			"Actor": map[string]any{"kind": "job", "id": int64(7)},
			"Kind":  "download_sent", "TitleID": int64(201), "Summary": "Grabbed an episode of Example Show",
			"title_name": "Example Show", "episode": "S01E02", "version": "4K"},
		{"ID": int64(43), "At": "2026-01-04T18:00:00Z",
			"Actor": map[string]any{"kind": "user", "id": int64(3)},
			"Kind":  "asked", "TitleID": int64(202), "Summary": "Asked for Another Example",
			"title_name": "Another Example", "actor_name": "Wren Example",
			"asked_names": []any{"Wren Example"}},
	}
}

// setEvents replaces the rows the history answer gives.
func (s *standin) setEvents(rows []map[string]any) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.events = rows
}

// defaultWatched is the my/watched answer the stand-in starts with, the
// shape of MyWatched, app/backend/internal/mediaservers/watched_mine.go:15.
func defaultWatched() map[string]any {
	return map[string]any{
		"enabled": true,
		"linked":  true,
		"movies":  []any{int64(1), int64(2)},
		"shows": map[string]any{
			"201": map[string]any{"1": 5, "2": 3},
			"202": map[string]any{"1": 2},
		},
	}
}

// setWatched replaces the answer of the my/watched route.
func (s *standin) setWatched(m map[string]any) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.watched = m
}

// defaultMessages is the message list the stand-in starts with, newest
// first like messagesSQL2 orders (store_views.go:16). The field names are
// the json names of Message, requests/views.go:425. The oldest row is
// unread, so a test sees the unread first order.
func defaultMessages() []map[string]any {
	return []map[string]any{
		{"id": int64(3), "created_at": "2026-01-04T18:00:00Z", "kind": "ready",
			"text": "Example Movie is ready.", "title_id": int64(101), "read_at": "2026-01-04T19:00:00Z"},
		{"id": int64(2), "created_at": "2026-01-03T09:30:00Z", "kind": "approved",
			"text": "Your ask for Example Show was approved.", "ask_id": int64(7), "read_at": "2026-01-03T10:00:00Z"},
		{"id": int64(1), "created_at": "2026-01-02T15:04:05Z", "kind": "turned_down",
			"text": "Your ask for Old Example was turned down.", "ask_id": int64(5)},
	}
}

// setMessages replaces the rows the messages list answers.
func (s *standin) setMessages(rows []map[string]any) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.messages = rows
}

// defaultJobRows is the jobs list the stand-in starts with, newest id first
// like listJobs orders (wire_health.go:32). The field names are the Go names
// of the Job record (core/jobs/records.go:16), which has no json tags, and
// of database.Meta (core/database/row.go:15). AskedBy is an Actor with json
// tags (row.go:9). The ids stay above 900 so they never collide with the jobs
// newJob makes for the wait tests.
func defaultJobRows() []map[string]any {
	return []map[string]any{
		{"ID": int64(903), "CreatedAt": "2026-01-03T08:00:00Z", "CreatedBy": map[string]any{"kind": "user", "id": int64(2)},
			"UpdatedAt": "2026-01-03T08:05:00Z", "UpdatedBy": map[string]any{"kind": "user", "id": int64(2)},
			"Kind": "standin_search", "Subject": nil, "Params": map[string]any{"term": "example"}, "Priority": "normal",
			"State": "failed", "Progress": 0.2, "ProgressNote": nil, "Attempt": 2, "MaxAttempts": 3,
			"RunAfter": "2026-01-03T08:00:00Z", "StartedAt": "2026-01-03T08:00:30Z", "EndedAt": "2026-01-03T08:05:00Z",
			"Result": nil, "Error": map[string]any{"code": "standin", "message": "the stand-in search failed"},
			"AskedBy": map[string]any{"kind": "user", "id": int64(2)}, "DedupeKey": nil},
		{"ID": int64(902), "CreatedAt": "2026-01-02T15:00:00Z", "CreatedBy": map[string]any{"kind": "user", "id": int64(2)},
			"UpdatedAt": "2026-01-02T15:04:05Z", "UpdatedBy": map[string]any{"kind": "job"},
			"Kind": "standin_rescan", "Subject": map[string]any{"type": "title", "id": int64(101)}, "Params": map[string]any{},
			"Priority": "now", "State": "running", "Progress": 0.5, "ProgressNote": "Half way", "Attempt": 1, "MaxAttempts": 3,
			"RunAfter": "2026-01-02T15:00:00Z", "StartedAt": "2026-01-02T15:04:05.123456789Z", "EndedAt": nil,
			"Result": nil, "Error": nil,
			"AskedBy": map[string]any{"kind": "user", "id": int64(2)}, "DedupeKey": nil},
		{"ID": int64(901), "CreatedAt": "2026-01-01T09:00:00Z", "CreatedBy": map[string]any{"kind": "system"},
			"UpdatedAt": "2026-01-01T10:30:00Z", "UpdatedBy": map[string]any{"kind": "job"},
			"Kind": "standin_import", "Subject": nil, "Params": map[string]any{}, "Priority": "idle",
			"State": "done", "Progress": 1, "ProgressNote": nil, "Attempt": 1, "MaxAttempts": 3,
			"RunAfter": "2026-01-01T10:00:00Z", "StartedAt": "2026-01-01T10:00:00Z", "EndedAt": "2026-01-01T10:30:00Z",
			"Result": map[string]any{"imported": 3}, "Error": nil,
			"AskedBy": map[string]any{"kind": "system"}, "DedupeKey": nil},
	}
}

// setJobRows replaces the rows the jobs list answers.
func (s *standin) setJobRows(rows []map[string]any) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.jobRows = rows
}

// setAskRows replaces the rows the asks list answers. Nil restores the two
// built-in asks.
func (s *standin) setAskRows(rows []map[string]any) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.askRows = rows
}

// setTitleCount sets how many titles the titles list answers.
func (s *standin) setTitleCount(n int) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.titleCount = n
}

// defaultActiveRows is the active jobs list the stand-in starts with, running
// first like activeJobs orders (routes_schedules.go:307). The field names are
// the json names of ActiveJob (routes_schedules.go:287).
func defaultActiveRows() []map[string]any {
	return []map[string]any{
		{"id": int64(902), "kind": "standin_rescan", "label": "Standin rescan", "state": "running",
			"progress": 0.5, "note": "Half way", "queued_at": "2026-01-02T15:00:00Z",
			"started_at": "2026-01-02T15:04:05.123456789Z", "by_person": true},
		{"id": int64(904), "kind": "standin_import", "label": "Standin import", "state": "queued",
			"progress": 0, "queued_at": "2026-01-03T09:00:00Z", "by_person": false},
	}
}

// setActiveRows replaces the rows the active jobs list answers.
func (s *standin) setActiveRows(rows []map[string]any) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.activeRows = rows
}

// defaultCheckRows is the health checks list the stand-in starts with, all
// fine so the status command still reads a healthy server. The field names
// are the json names of HealthCheck (core/model/model.go:522).
func defaultCheckRows() []map[string]any {
	return []map[string]any{
		{"id": int64(1), "key": "downloader:1", "kind": "downloader", "subject": "nas", "state": "ok",
			"message": "", "since": "2026-01-01T08:00:00Z", "checked_at": "2026-01-02T15:04:05.123456789Z", "confirmed": "ok"},
		{"id": int64(2), "key": "disk_space", "kind": "disk_space", "subject": "/library/movies", "state": "ok",
			"message": "", "since": "2026-01-01T08:00:00Z", "checked_at": "2026-01-02T15:04:05.123456789Z", "confirmed": "ok"},
		{"id": int64(3), "key": "backups", "kind": "backups", "subject": "", "state": "ok",
			"message": "", "since": "2026-01-01T08:00:00Z", "checked_at": "2026-01-02T15:04:05.123456789Z", "confirmed": "ok"},
	}
}

// setCheckRows replaces the rows the health checks answer.
func (s *standin) setCheckRows(rows []map[string]any) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.checkRows = rows
}

// setSyncRows replaces the Downloader trouble rows the checks answer carries.
func (s *standin) setSyncRows(rows []map[string]any) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.syncRows = rows
}

// defaultDiskRows is the disks list the stand-in starts with. The field names
// are the json names of DiskView (health/routes.go:54). The kinds are the
// library folder kinds of migration 0002_domain.sql.
func defaultDiskRows() []map[string]any {
	return []map[string]any{
		{"path": "/library/movies", "kind": "movie", "label": "Movies",
			"free_bytes": int64(500000000000), "total_bytes": int64(1000000000000), "full_on": "2027-03-04"},
		{"path": "/library/shows", "kind": "show", "label": "Shows",
			"free_bytes": int64(-1), "total_bytes": int64(-1)},
	}
}

// setDiskRows replaces the rows the disks answer gives.
func (s *standin) setDiskRows(rows []map[string]any) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.diskRows = rows
}

// standinChecksAnswer builds the checks answer the way answerChecks does
// (health/routes.go:110): the rows, the worst state, which is the state of
// the first row or ok when there are none, and the sync list. The lists are
// never null, so a client reads an empty list as empty.
func standinChecksAnswer(rows, sync []map[string]any) map[string]any {
	worst := "ok"
	if len(rows) > 0 {
		if st, ok := rows[0]["state"].(string); ok && st != "" {
			worst = st
		}
	}
	checks := make([]any, 0, len(rows))
	for _, c := range rows {
		checks = append(checks, c)
	}
	syncOut := make([]any, 0, len(sync))
	for _, c := range sync {
		syncOut = append(syncOut, c)
	}
	return map[string]any{"checks": checks, "worst": worst, "sync": syncOut}
}

func (s *standin) routes() *http.ServeMux {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /ping", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{"status": "OK"})
	})
	mux.HandleFunc("GET /api/v1/openapi.json", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		s.mu.Lock()
		fail := s.failOpenAPI
		s.mu.Unlock()
		if fail {
			writeJSON(w, http.StatusInternalServerError, map[string]any{"error": "route list broken"})
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write(s.openapi)
	})
	mux.HandleFunc("GET /api/v1/auth/me", func(w http.ResponseWriter, r *http.Request) {
		k, ok := s.auth(w, r, "read", "self")
		if !ok {
			return
		}
		// The token field stands here to prove status hides it.
		writeJSON(w, http.StatusOK, map[string]any{
			"id": 1, "name": k.name, "role": k.role, "perms": k.perms,
			"max_rating": k.maxRating, "token": "standin-token-123",
		})
	})
	mux.HandleFunc("GET /api/v1/health", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "manage_library"); !ok {
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"ok": true, "version": "1.4.26", "schema": 338, "uptime_s": 60})
	})
	// The checks route answers the way health/routes.go answerChecks (:110)
	// does: the rows, the worst state, which is the state of the first row,
	// and the sync list of Downloaders whose background reads fail.
	mux.HandleFunc("GET /api/v1/health/checks", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "manage_library"); !ok {
			return
		}
		s.mu.Lock()
		rows := append([]map[string]any(nil), s.checkRows...)
		sync := append([]map[string]any(nil), s.syncRows...)
		s.mu.Unlock()
		writeJSON(w, http.StatusOK, standinChecksAnswer(rows, sync))
	})
	// The disks route answers {"disks": [...]} the way health/routes.go:187
	// does, with DiskView rows (:54).
	mux.HandleFunc("GET /api/v1/health/disks", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "manage_library"); !ok {
			return
		}
		s.mu.Lock()
		rows := append([]map[string]any(nil), s.diskRows...)
		s.mu.Unlock()
		out := make([]any, 0, len(rows))
		for _, d := range rows {
			out = append(out, d)
		}
		writeJSON(w, http.StatusOK, map[string]any{"disks": out})
	})
	// The run route answers the same checks shape as the read
	// (health/routes.go:92 runs and answerChecks sends). It records the
	// change, so a test proves the post only leaves after the yes.
	mux.HandleFunc("POST /api/v1/health/checks/run", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		s.recordChange("run the health checks")
		s.mu.Lock()
		rows := append([]map[string]any(nil), s.checkRows...)
		sync := append([]map[string]any(nil), s.syncRows...)
		s.mu.Unlock()
		writeJSON(w, http.StatusOK, standinChecksAnswer(rows, sync))
	})
	mux.HandleFunc("GET /api/v1/health/states", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "health_read", "manage_library"); !ok {
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"states": []string{"ok"}})
	})
	mux.HandleFunc("GET /api/v1/titles", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		q := r.URL.Query()
		kind := strings.TrimSpace(q.Get("kind"))
		if kind != "" && kind != "movie" && kind != "show" && kind != "artist" {
			// wire_titles.go listTitles refuses a bad kind with these words.
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "kind must be movie, show or artist"})
			return
		}
		brief := q.Has("brief")
		if q.Has("ids") {
			// briefIDs of titles_brief.go:36 refuses a bad ids ask with its
			// own words.
			ids, bad := standinBriefIDs(q, brief)
			if bad != "" {
				writeJSON(w, http.StatusBadRequest, map[string]any{"error": bad})
				return
			}
			out := make([]any, 0, len(ids))
			for _, id := range ids {
				if row, ok := standinTitleBrief(id); ok {
					out = append(out, row)
				}
			}
			writeJSON(w, http.StatusOK, map[string]any{"titles": out})
			return
		}
		// mediafiles/titles_brief.go TitleBrief is the brief=1 shape: id,
		// kind, name, artwork, dates and slots with their state. The full
		// list answers TitleView rows instead.
		term := strings.ToLower(strings.TrimSpace(q.Get("q")))
		s.mu.Lock()
		count := s.titleCount
		s.mu.Unlock()
		titles := make([]any, 0, count)
		for i := 1; i <= count; i++ {
			name := fmt.Sprintf("Title %d", i)
			if term != "" && !strings.Contains(strings.ToLower(name), term) {
				continue
			}
			if kind != "" && kind != "movie" {
				continue
			}
			if brief {
				titles = append(titles, map[string]any{
					"id": i, "kind": "movie", "name": name,
					"artwork": []any{},
					"slots":   []any{map[string]any{"state": "in_library"}},
				})
			} else {
				titles = append(titles, map[string]any{
					"id": i, "name": name, "kind": "movie", "year": 2000 + i,
				})
			}
		}
		writeJSON(w, http.StatusOK, map[string]any{"titles": titles})
	})
	mux.HandleFunc("POST /api/v1/titles", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		body := readStandinBody(r)
		idVal, hasID := standinField(body, "id")
		id, _ := idVal.(string)
		if !hasID {
			// A body without an id is a generic write of the care tests,
			// which use this route as their add-group endpoint. The real
			// route would refuse it; the care tests only check the gate.
			s.recordChange("add a title")
			writeJSON(w, http.StatusOK, map[string]any{"id": 26})
			return
		}
		if id == "" {
			// discover/title_routes.go addTitle refuses a missing id with
			// 400 and its help text.
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": `send {"id": "tmdb:<number>"} with optional library_folder_id, pick_rules_id, keep_up_to_date, release_gate, gate_delay_days, search_on_add, more_versions, tags, follow`})
			return
		}
		// The id tmdb:nofolder answers the missing folder refusal of
		// library.ErrNoFolder, which library.WriteError answers 409.
		if id == "tmdb:nofolder" {
			writeJSON(w, http.StatusConflict, map[string]any{"error": "no movie Library folder"})
			return
		}
		// The id tmdb:already answers the already-added refusal of
		// library.AlreadyAddedError, which WriteError answers 409.
		if id == "tmdb:already" {
			writeJSON(w, http.StatusConflict, map[string]any{"error": "this movie is already in the Library (Title 1)"})
			return
		}
		s.recordChange("add a title")
		_, num := s.newJob()
		// discover/title_routes.go addTitle answers 201 with the title
		// view and the job id.
		writeJSON(w, http.StatusCreated, map[string]any{
			"title": map[string]any{
				"id": 26, "kind": "movie", "name": "Added Movie", "year": 2001,
				"folder_path": "/library/movies/Added Movie (2001)",
				"versions":    []any{map[string]any{"id": 1, "label": "Main", "main": true, "pick_rules_name": "Standard", "folder_path": "/library/movies/Added Movie (2001)"}},
				"slots":       []any{map[string]any{"id": 1, "state": "wanted", "state_label": "Missing"}},
			},
			"job_id": num,
		})
	})
	// The lookup routes find titles by name or id. They answer the list
	// field the real routes answer: movies, shows or artists.
	mux.HandleFunc("GET /api/v1/titles/lookup", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		term := r.URL.Query().Get("term")
		if term == "" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "send ?term=<name>, tmdb:<id> or imdb:<tt id>, and &year=<year> with a name if you know it"})
			return
		}
		// The term "none" finds nothing, like a name no source knows.
		if term == "none" {
			writeJSON(w, http.StatusOK, map[string]any{"movies": []any{}, "attribution": "stand-in"})
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"movies": []any{
				map[string]any{"ids": map[string]any{"tmdb": "10378"}, "name": "Example Movie", "year": 2001},
				map[string]any{"ids": map[string]any{"tmdb": "10379"}, "name": "Example Movie Two", "year": 2002},
				map[string]any{"ids": map[string]any{"tmdb": "10380"}, "name": "Already There", "year": 2003, "title_id": 5},
			},
			"attribution": "stand-in",
		})
	})
	mux.HandleFunc("GET /api/v1/shows/lookup", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		term := r.URL.Query().Get("term")
		if term == "" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "send ?term=<name> or an id such as tmdb:1399, tvdb:121361, tvmaze:82 or imdb:tt0944947, and &source=tmdb, tvmaze or tvdb"})
			return
		}
		if term == "none" {
			writeJSON(w, http.StatusOK, map[string]any{"shows": []any{}, "source": "tmdb"})
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"shows": []any{
				map[string]any{"ids": map[string]any{"tmdb": "1399"}, "name": "Example Show", "year": 2011},
			},
			"source": "tmdb",
		})
	})
	mux.HandleFunc("GET /api/v1/artists/lookup", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		term := r.URL.Query().Get("term")
		if term == "" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "send ?term=<artist name> or an id such as mbid:5b11f4ce-a62d-471e-81fc-a69a8278c7da"})
			return
		}
		if term == "none" {
			writeJSON(w, http.StatusOK, map[string]any{"artists": []any{}, "source": "musicbrainz"})
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"artists": []any{
				map[string]any{"mbid": "5b11f4ce-a62d-471e-81fc-a69a8278c7da", "name": "Example Artist"},
			},
			"source": "musicbrainz",
		})
	})
	mux.HandleFunc("POST /api/v1/shows", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		body := readStandinBody(r)
		idVal, _ := standinField(body, "id")
		id, _ := idVal.(string)
		if id == "" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": `send {"id": "tmdb:<number>"} (or tvdb:, tvmaze:, imdb:) with optional library_folder_id, pick_rules_id, keep_up_to_date, seasons (all, future, latest, none), new_seasons (all, none), episode_order (aired, daily, absolute), details_source (tmdb, tvmaze, tvdb), search_on_add, season_numbers ([1, 2]: keep only these seasons up to date; 0 is Specials), more_versions ([{"label": "4K", "pick_rules_id": <id>, "library_folder_id": <id>}]), tags (["anime"])`})
			return
		}
		s.recordChange("add a show")
		_, num := s.newJob()
		writeJSON(w, http.StatusCreated, map[string]any{
			"title":  map[string]any{"id": 27, "name": "Added Show", "kind": "show"},
			"job_id": num,
		})
	})
	mux.HandleFunc("POST /api/v1/artists", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		body := readStandinBody(r)
		idVal, _ := standinField(body, "id")
		id, _ := idVal.(string)
		if id == "" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": `send {"id": "mbid:<MusicBrainz artist id>"} with optional library_folder_id, pick_rules_id, keep_up_to_date, albums (all, future, missing, latest, first, none), new_albums (all, new, none), album_types (album, ep, single, broadcast, other), secondary_types (studio, live, compilation, ...), release_statuses (official, promotion, bootleg, pseudo-release), follow`})
			return
		}
		s.recordChange("add an artist")
		_, num := s.newJob()
		writeJSON(w, http.StatusCreated, map[string]any{
			"title":  map[string]any{"id": 28, "name": "Added Artist", "kind": "artist"},
			"job_id": num,
		})
	})
	// The Library search reads only the local database.
	// mediafiles/routes_library_search.go librarySearch answers titles,
	// albums and people. The titles are TitleView rows.
	mux.HandleFunc("GET /api/v1/library/search", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		q := r.URL.Query().Get("q")
		kind := r.URL.Query().Get("kind")
		if kind != "" && kind != "all" && kind != "movie" && kind != "show" && kind != "music" && kind != "people" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "kind is all, movie, show, music or people"})
			return
		}
		titles := []any{}
		albums, people := []any{}, []any{}
		found := q != "" && q != "none"
		if found && kind != "people" {
			titles = append(titles, map[string]any{"id": 1, "name": "Library Hit", "kind": "movie", "year": 2001})
		}
		if found && kind == "music" {
			albums = append(albums, map[string]any{"id": 5, "title_id": 8, "name": "First Album", "artist": "The Example Band", "year": 1999})
		}
		if found && kind == "people" {
			people = append(people, map[string]any{"name": "Casey Jones", "titles": []any{
				map[string]any{"id": 1, "name": "Library Hit", "kind": "movie"},
				map[string]any{"id": 2, "name": "Second Hit", "kind": "show"},
			}})
		}
		writeJSON(w, http.StatusOK, map[string]any{"titles": titles, "albums": albums, "people": people})
	})
	// The plain-words search adds titles from outside the Library.
	// discover/plain_search.go plainSearch answers query, titles (Library
	// TitleView rows) and more (ItemView rows with tmdb_id and kind).
	mux.HandleFunc("GET /api/v1/search", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		q := r.URL.Query().Get("q")
		titles := []any{}
		more := []any{}
		if q == "plain name" {
			// The real server names no outside titles for a plain name.
			titles = append(titles, map[string]any{"id": 1, "name": "Library Hit", "kind": "movie", "year": 2001})
		} else if q != "" && q != "none" {
			titles = append(titles, map[string]any{"id": 1, "name": "Library Hit", "kind": "movie", "year": 2001})
			more = append(more, map[string]any{"tmdb_id": "10378", "kind": "movie", "name": "Outside Hit", "year": 2001})
			more = append(more, map[string]any{"tmdb_id": "603", "kind": "movie", "name": "No Year Hit"})
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"query":  map[string]any{"text": q},
			"titles": titles,
			"more":   more,
		})
	})
	// The ask routes: list, make, approve and turn down.
	// requests/routes_asks.go listAsks answers asks, counts and total. Each
	// ask is a requests.View: id, kind, name, season_words, state,
	// state_label, asked_by with name, asked_at.
	mux.HandleFunc("GET /api/v1/asks", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		state := r.URL.Query().Get("state")
		if state != "" && state != "asked" && state != "approved" && state != "turned_down" && state != "available" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "state must be asked, approved, turned_down or available"})
			return
		}
		asks := []any{}
		s.mu.Lock()
		rows := s.askRows
		s.mu.Unlock()
		if rows != nil {
			// A test set its own rows. The state filter reads the state
			// field of each row, like listAsks filters the store.
			for _, row := range rows {
				if state != "" && row["state"] != state {
					continue
				}
				asks = append(asks, row)
			}
		} else {
			if state == "" || state == "asked" {
				asks = append(asks, map[string]any{
					"id": 3, "kind": "movie", "name": "Requested Movie",
					"state": "asked", "state_label": "Asked",
					"asked_by": map[string]any{"id": 2, "name": "Ada Example"},
					"asked_at": "2026-01-02T15:04:05Z",
					"mine":     true,
				})
			}
			if state == "" || state == "approved" {
				asks = append(asks, map[string]any{
					"id": 4, "kind": "show", "name": "Requested Show", "season_words": "Seasons 1, 2",
					"state": "approved", "state_label": "Approved",
					"asked_by": map[string]any{"id": 2, "name": "Ada Example"},
					"asked_at": "2026-01-01T10:00:00Z",
					"mine":     false,
				})
			}
		}
		// total counts every ask, also the ones a limit leaves out.
		total := len(asks)
		if n, err := strconv.Atoi(r.URL.Query().Get("limit")); err == nil && n > 0 && total > n {
			asks = asks[:n]
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"asks":   asks,
			"counts": map[string]any{"pending": 1, "processing": 1, "done": 0, "failed": 0, "turned_down": 0},
			"total":  total,
		})
	})
	mux.HandleFunc("POST /api/v1/asks", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "signed_in"); !ok {
			return
		}
		body := readStandinBody(r)
		idVal, _ := standinField(body, "id")
		id, _ := idVal.(string)
		kindVal, _ := standinField(body, "kind")
		kind, _ := kindVal.(string)
		if kind == "" {
			kind = "movie"
		}
		if id == "" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "send {\"id\": \"tmdb:<number>\"} for a movie"})
			return
		}
		// A movie ask refuses seasons, like requests/routes_asks.go
		// makeAsk does with askHelp.
		if kind == "movie" {
			if _, has := standinField(body, "seasons"); has {
				writeJSON(w, http.StatusBadRequest, map[string]any{"error": "send {\"id\": \"tmdb:<number>\"} for a movie"})
				return
			}
		}
		// The id tmdb:429 answers the weekly limit, like the real route.
		if id == "tmdb:429" {
			w.Header().Set("Retry-After", "300")
			writeJSON(w, http.StatusTooManyRequests, map[string]any{"error": "weekly limit reached", "retry_at": "2026-01-01T00:00:00Z", "per_week": 5, "kind": kind})
			return
		}
		// The id tmdb:inlibrary answers the already-in-Library refusal of
		// requests.InLibraryError, which askError answers 409.
		if id == "tmdb:inlibrary" {
			writeJSON(w, http.StatusConflict, map[string]any{"error": "this movie is already in the Library; HolyArrs is looking for it", "title_id": 1, "ready": false})
			return
		}
		// The id tmdb:joined answers that someone asked already.
		joined := id == "tmdb:joined"
		already := id == "tmdb:already"
		code := http.StatusCreated
		if joined || already {
			code = http.StatusOK
		}
		s.recordChange("ask for " + id)
		// requests/routes_asks.go answerAsk answers ask, joined and
		// already. The ask is a requests.View.
		writeJSON(w, code, map[string]any{
			"ask": map[string]any{
				"id": 4, "kind": kind, "name": "Asked Title",
				"state": "asked", "state_label": "Asked",
				"asked_by": map[string]any{"id": 2, "name": "Ada Example"},
				"asked_at": "2026-01-02T15:04:05Z",
			},
			"joined":  joined,
			"already": already,
		})
	})
	mux.HandleFunc("POST /api/v1/asks/{id}/turn-down", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "approve"); !ok {
			return
		}
		if r.PathValue("id") == "999" {
			writeJSON(w, http.StatusNotFound, map[string]any{"error": "no such ask"})
			return
		}
		s.recordChange("turn down ask " + r.PathValue("id"))
		// requests/routes_asks.go answerAsk answers the ask view.
		writeJSON(w, http.StatusOK, map[string]any{
			"ask": map[string]any{
				"id": r.PathValue("id"), "kind": "movie", "name": "Requested Movie",
				"state": "turned_down", "state_label": "Turned down",
				"asked_by": map[string]any{"id": 2, "name": "Ada Example"},
				"asked_at": "2026-01-02T15:04:05Z",
			},
		})
	})
	// The search route queues a job for each slot of the title.
	// sources/routes_search_title.go searchTitle answers 202 with job_ids
	// and imports_again. A wrong id gets 404 "no such Title". No indexer
	// gets 409 with its own text.
	mux.HandleFunc("POST /api/v1/titles/{id}/search", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		if r.PathValue("id") == "999" {
			writeJSON(w, http.StatusNotFound, map[string]any{"error": "no such Title"})
			return
		}
		if r.PathValue("id") == "8" {
			writeJSON(w, http.StatusConflict, map[string]any{"error": "No Indexer to search. Add one or turn one on in Settings › Indexers."})
			return
		}
		_, num := s.newJob()
		s.recordChange("search title " + r.PathValue("id"))
		writeJSON(w, http.StatusAccepted, map[string]any{"job_ids": []int64{num}, "imports_again": 0})
	})
	mux.HandleFunc("GET /api/v1/titles/special", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"id": "special", "name": "Special Literal"})
	})
	mux.HandleFunc("GET /api/v1/titles/{id}", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		// The id 999 is the stand-in's missing title, like a wrong id on
		// the real server, which answers "no such Title".
		if r.PathValue("id") == "999" {
			writeJSON(w, http.StatusNotFound, map[string]any{"error": "no such Title"})
			return
		}
		// The id 7 is a removed title: its slot state is removed, like
		// mediafiles.StateLabels names it.
		if r.PathValue("id") == "7" {
			writeJSON(w, http.StatusOK, map[string]any{
				"id": 7, "kind": "movie", "name": "Removed Movie", "year": 1999,
				"folder_path": "/library/movies/Removed Movie (1999)",
				"versions":    []any{map[string]any{"id": 3, "label": "Main", "main": true, "pick_rules_name": "Standard", "folder_path": "/library/movies/Removed Movie (1999)"}},
				"slots":       []any{map[string]any{"id": 3, "state": "removed", "state_label": "Removed"}},
			})
			return
		}
		// discover/title_view.go TitleView is the shape: id, kind, name,
		// year, folder_path, versions with label and pick_rules_name,
		// slots with state and state_label.
		writeJSON(w, http.StatusOK, map[string]any{
			"id": r.PathValue("id"), "kind": "movie", "name": "Title " + r.PathValue("id"), "year": 2001,
			"folder_path": "/library/movies/Title " + r.PathValue("id") + " (2001)",
			"versions": []any{
				map[string]any{"id": 1, "label": "Main", "main": true, "pick_rules_name": "Standard", "folder_path": "/library/movies/Title " + r.PathValue("id") + " (2001)"},
				map[string]any{"id": 2, "label": "4K", "main": false, "pick_rules_name": "Ultra", "folder_path": "/library/movies/Title " + r.PathValue("id") + " (2001)"},
			},
			"slots": []any{
				map[string]any{"id": 1, "state": "in_library", "state_label": "In library"},
				map[string]any{"id": 2, "state": "wanted", "state_label": "Missing"},
			},
		})
	})
	mux.HandleFunc("GET /api/v1/secret-things", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"name":     "visible-name",
			"token":    "tok-123",
			"password": "pw-123",
			"api_key":  "hak_abc999",
			"nested":   map[string]any{"key": "k-123", "label": "nested-visible"},
			"list":     []any{map[string]any{"secret": "s-123", "note": "my hak_abc999 key"}},
			"count":    3,
		})
	})
	mux.HandleFunc("GET /api/v1/admin/people", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "admin", "users"); !ok {
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"people": []any{map[string]any{"name": "someone"}}})
	})
	// A write in a module the release list does not know. The path rules
	// would call it add, but the program must take the stricter answer.
	mux.HandleFunc("POST /api/v1/admin/people", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "admin", "users"); !ok {
			return
		}
		s.recordChange("add a person")
		writeJSON(w, http.StatusOK, map[string]any{"id": 7})
	})
	mux.HandleFunc("GET /api/v1/calendar.ics", func(w http.ResponseWriter, r *http.Request) {
		_, ok := s.auth(w, r, "calendar_read", "signed_in")
		if !ok {
			return
		}
		// The feed holds its own address with the key in it, like the real
		// one does. The program must hide that text.
		w.Header().Set("Content-Type", "text/calendar")
		fmt.Fprintf(w, "BEGIN:VCALENDAR\nX-URL:%s/api/v1/calendar.ics?key=%s\nEND:VCALENDAR\n", s.url(), r.Header.Get("X-Api-Key"))
	})
	mux.HandleFunc("GET /api/v1/old", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		s.mu.Lock()
		to := s.redirectTo
		s.mu.Unlock()
		w.Header().Set("Location", to+"/landing")
		w.WriteHeader(http.StatusFound)
	})
	mux.HandleFunc("GET /api/v1/slow", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		s.mu.Lock()
		delay := s.slowDelay
		s.mu.Unlock()
		time.Sleep(delay)
		writeJSON(w, http.StatusOK, map[string]any{"ok": true})
	})
	mux.HandleFunc("GET /api/v1/huge", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		w.Header().Set("Content-Type", "application/json")
		fmt.Fprintf(w, `{"pad":"%s"}`, strings.Repeat("x", maxAnswerBytes))
	})
	mux.HandleFunc("GET /api/v1/broken", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"broken": `))
	})
	mux.HandleFunc("GET /api/v1/image", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		w.Header().Set("Content-Type", "image/png")
		_, _ = w.Write([]byte{0x89, 'P', 'N', 'G', 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4})
	})
	mux.HandleFunc("GET /api/v1/echo-error", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		// The server echoes the key in its error text. The program must
		// still hide it.
		writeJSON(w, http.StatusForbidden, map[string]any{"error": "bad key " + r.Header.Get("X-Api-Key") + " echoed"})
	})
	mux.HandleFunc("GET /api/v1/limited", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		w.Header().Set("Retry-After", "30")
		writeJSON(w, http.StatusTooManyRequests, map[string]any{"error": "slow down"})
	})
	mux.HandleFunc("GET /api/v1/conflict", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		writeJSON(w, http.StatusConflict, map[string]any{"error": "this part is off"})
	})
	mux.HandleFunc("GET /api/v1/err-secret", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		// An error body without an error field. The token value must
		// never reach an output.
		writeJSON(w, http.StatusForbidden, map[string]any{"token": "tok-999", "reason": "not allowed"})
	})
	mux.HandleFunc("GET /api/v1/text-json", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		// A JSON body that arrives with a text type.
		w.Header().Set("Content-Type", "text/plain")
		_, _ = w.Write([]byte(`{"token":"tok-999","note":"hello"}`))
	})
	mux.HandleFunc("GET /api/v1/head-check", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("ETag", `"hc-1"`)
		w.Header().Set("Last-Modified", "Mon, 02 Jan 2006 15:04:05 GMT")
		_, _ = w.Write([]byte(`{"ok":true}`))
	})
	mux.HandleFunc("GET /api/v1/bignum", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		// An integer above 2^53 and a text with HTML characters.
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"big":9007199254740993,"text":"a < b & c > d"}`))
	})
	mux.HandleFunc("GET /api/v1/bignums", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"items":[{"id":9007199254740993,"name":"big"}]}`))
	})
	mux.HandleFunc("GET /api/v1/ctrl-text", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		w.Header().Set("Content-Type", "text/plain")
		_, _ = w.Write([]byte("hello\x1b[31mworld\x07\nsecond\tline\n"))
	})
	mux.HandleFunc("GET /api/v1/ctrl-table", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"items": []any{map[string]any{"id": 1, "name": "a\nb\tc\x1bd"}},
		})
	})
	mux.HandleFunc("GET /api/v1/ctrl-error", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		writeJSON(w, http.StatusForbidden, map[string]any{"error": "bad \x1b[31mkey\x1b[0m here"})
	})
	// Routes of every group, with the scopes and rights of the real ones.
	// Each one records a change only when a write really applies, so the
	// tests can see what a run sent.
	mux.HandleFunc("GET /api/v1/hidden", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "admin", "users"); !ok {
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"hidden": []any{}})
	})
	mux.HandleFunc("POST /api/v1/hidden", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "admin", "users"); !ok {
			return
		}
		s.recordChange("hide a title")
		writeJSON(w, http.StatusOK, map[string]any{"id": 1})
	})
	mux.HandleFunc("DELETE /api/v1/hidden/{id}", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "admin", "users"); !ok {
			return
		}
		s.recordChange("remove hidden " + r.PathValue("id"))
		writeJSON(w, http.StatusOK, map[string]any{"removed": true})
	})
	// The downloads view answers the shape of routes_downloads.go:600. The
	// totals count the moving rows the way viewTotals (:687) does. The real
	// limit caps the history rows and always sends the open ones
	// (store_history.go:17); the stand-in caps the whole list. No command
	// sends the limit here any more, because downloads refuses --limit:
	// the flag would not change what the person sees.
	mux.HandleFunc("GET /api/v1/downloads/view", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		s.mu.Lock()
		rows := append([]map[string]any(nil), s.downloadRows...)
		s.mu.Unlock()
		if n, err := strconv.Atoi(r.URL.Query().Get("limit")); err == nil && n > 0 && len(rows) > n {
			rows = rows[:n]
		}
		var speed, up int64
		list := make([]any, 0, len(rows))
		for _, row := range rows {
			list = append(list, row)
			active, _ := row["active"].(bool)
			state, _ := row["state"].(string)
			if active && state == "downloading" {
				if v, ok := row["speed"].(int64); ok {
					speed += v
				}
			}
			if v, ok := row["up_speed"].(int64); ok {
				up += v
			}
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"downloads": list,
			"totals":    map[string]any{"speed": speed, "up_speed": up},
			// The clients list holds ClientHealth rows, routes_client.go:32.
			"clients":       []any{map[string]any{"id": int64(1), "name": "nas", "health": "ok", "seen_at": "2026-01-02T15:04:05Z"}},
			"outside_total": 0,
			"next_cursor":   "",
			"outside_rest":  map[string]any{},
			"own_rest":      map[string]any{},
		})
	})
	mux.HandleFunc("POST /api/v1/downloads/{id}/pause", func(w http.ResponseWriter, r *http.Request) {
		s.standinDownloadAct(w, r, "pause")
	})
	mux.HandleFunc("POST /api/v1/downloads/{id}/resume", func(w http.ResponseWriter, r *http.Request) {
		s.standinDownloadAct(w, r, "resume")
	})
	mux.HandleFunc("POST /api/v1/downloads/pause-all", func(w http.ResponseWriter, r *http.Request) {
		s.standinDownloadAllAct(w, r, "pause")
	})
	mux.HandleFunc("POST /api/v1/downloads/resume-all", func(w http.ResponseWriter, r *http.Request) {
		s.standinDownloadAllAct(w, r, "resume")
	})
	// The calendar answers the shape of discover/calendar.go:82 and refuses
	// a bad date or range the way its handler does (:36-58).
	mux.HandleFunc("GET /api/v1/calendar", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		q := r.URL.Query()
		from, to := q.Get("from"), q.Get("to")
		if from != "" {
			if _, err := time.Parse("2006-01-02", from); err != nil {
				writeJSON(w, http.StatusBadRequest, map[string]any{"error": "from must be YYYY-MM-DD"})
				return
			}
		}
		if to != "" {
			if _, err := time.Parse("2006-01-02", to); err != nil {
				writeJSON(w, http.StatusBadRequest, map[string]any{"error": "to must be YYYY-MM-DD"})
				return
			}
		}
		if from != "" && to != "" {
			f, _ := time.Parse("2006-01-02", from)
			t, _ := time.Parse("2006-01-02", to)
			if !t.After(f) || t.Sub(f) > 366*24*time.Hour {
				writeJSON(w, http.StatusBadRequest, map[string]any{"error": "to must be after from, at most a year later"})
				return
			}
		}
		if v := q.Get("titles"); v != "" && v != "all" && v != "movies" && v != "shows" && v != "music" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "titles must be all, movies, shows or music"})
			return
		}
		s.mu.Lock()
		dates := append([]map[string]any(nil), s.calendarDates...)
		s.mu.Unlock()
		list := make([]any, 0, len(dates))
		for _, d := range dates {
			list = append(list, d)
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"from": from, "to": to, "titles": "all",
			"dates":         list,
			"my_follows":    2,
			"people":        3,
			"library_empty": false,
		})
	})
	// The history answer is the shape of history_events.go:337: events,
	// total, limit and offset. The filter refusals are the ones of
	// listEvents (:72), and a bad limit gives the default like QueryLimit
	// does (webserver/query_limit.go).
	mux.HandleFunc("GET /api/v1/events", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "manage_library"); !ok {
			return
		}
		q := r.URL.Query()
		var titleID int64
		if v := q.Get("title"); v != "" {
			id, err := strconv.ParseInt(v, 10, 64)
			if err != nil || id <= 0 {
				writeJSON(w, http.StatusBadRequest, map[string]any{"error": "title must be a movie or show id"})
				return
			}
			titleID = id
		}
		var kinds []string
		for _, k := range strings.Split(q.Get("kind"), ",") {
			if k = strings.TrimSpace(k); k != "" {
				if len(k) > 60 || len(kinds) >= 128 {
					writeJSON(w, http.StatusBadRequest, map[string]any{"error": "kind is a comma list of at most 128 Event kinds"})
					return
				}
				kinds = append(kinds, k)
			}
		}
		var from, to time.Time
		if v := q.Get("from"); v != "" {
			t, err := standinEventDay(v)
			if err != nil {
				writeJSON(w, http.StatusBadRequest, map[string]any{"error": "from must be a date like 2026-10-01"})
				return
			}
			from = t
		}
		if v := q.Get("to"); v != "" {
			t, err := standinEventDay(v)
			if err != nil {
				writeJSON(w, http.StatusBadRequest, map[string]any{"error": "to must be a date like 2026-10-31"})
				return
			}
			if len(v) == len("2006-01-02") {
				// A to given as a day is included (history_events.go:233).
				t = t.AddDate(0, 0, 1)
			}
			to = t
		}
		offset := 0
		if v := q.Get("offset"); v != "" {
			n, err := strconv.Atoi(v)
			if err != nil || n < 0 {
				writeJSON(w, http.StatusBadRequest, map[string]any{"error": "offset must be 0 or more"})
				return
			}
			offset = n
		}
		limit := 50
		if v := q.Get("limit"); v != "" {
			if n, err := strconv.Atoi(v); err == nil && n > 0 && n <= 500 {
				limit = n
			}
		}
		s.mu.Lock()
		all := append([]map[string]any(nil), s.events...)
		s.mu.Unlock()
		var filtered []map[string]any
		for _, e := range all {
			if titleID != 0 {
				id, _ := e["TitleID"].(int64)
				if id != titleID {
					continue
				}
			}
			if len(kinds) > 0 {
				kind, _ := e["Kind"].(string)
				match := false
				for _, k := range kinds {
					if strings.HasSuffix(k, "*") {
						if strings.HasPrefix(kind, strings.TrimSuffix(k, "*")) {
							match = true
						}
					} else if kind == k {
						match = true
					}
				}
				if !match {
					continue
				}
			}
			atText, _ := e["At"].(string)
			at, err := time.Parse(time.RFC3339Nano, atText)
			if err != nil {
				continue
			}
			if !from.IsZero() && at.Before(from) {
				continue
			}
			if !to.IsZero() && !at.Before(to) {
				continue
			}
			filtered = append(filtered, e)
		}
		total := len(filtered)
		start := offset
		if start > len(filtered) {
			start = len(filtered)
		}
		page := filtered[start:]
		if len(page) > limit {
			page = page[:limit]
		}
		out := make([]any, 0, len(page))
		for _, e := range page {
			out = append(out, e)
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"events": out, "total": total, "limit": limit, "offset": offset,
		})
	})
	// The my/watched answer is the shape of MyWatched,
	// mediaservers/watched_mine.go:15.
	mux.HandleFunc("GET /api/v1/my/watched", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		s.mu.Lock()
		out := s.watched
		s.mu.Unlock()
		writeJSON(w, http.StatusOK, out)
	})
	if s.withExample {
		// The invented route of the worked example in example_feature_test.go.
		mux.HandleFunc("GET /api/v1/my/example", func(w http.ResponseWriter, r *http.Request) {
			if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
				return
			}
			writeJSON(w, http.StatusOK, map[string]any{"examples": []string{"one", "two"}})
		})
	}
	// The messages answer is the shape of routes_asks.go:733: messages and
	// unread, plus waiting for a person who may approve and reports_open for
	// one who may manage reports (routes_reports.go:42). A bad limit gives
	// the default, like askLimitParam does (routes_asks.go:783).
	mux.HandleFunc("GET /api/v1/messages", func(w http.ResponseWriter, r *http.Request) {
		k, ok := s.auth(w, r, "read", "signed_in")
		if !ok {
			return
		}
		limit := 30
		if v := r.URL.Query().Get("limit"); v != "" {
			if n, err := strconv.Atoi(v); err == nil && n > 0 && n <= 500 {
				limit = n
			}
		}
		s.mu.Lock()
		all := append([]map[string]any(nil), s.messages...)
		s.mu.Unlock()
		if len(all) > limit {
			all = all[:limit]
		}
		unread := 0
		out := make([]any, 0, len(all))
		for _, msg := range all {
			out = append(out, msg)
			if _, ok := msg["read_at"]; !ok {
				unread++
			}
		}
		answer := map[string]any{"messages": out, "unread": unread}
		if hasPerm(k.perms, "approve") {
			answer["waiting"] = 2
		}
		if hasPerm(k.perms, "manage_library") {
			answer["reports_open"] = 1
		}
		writeJSON(w, http.StatusOK, answer)
	})
	// messages read answers 204 with no body, like routes_messages.go:39,
	// and records the change only when the call really ran.
	mux.HandleFunc("POST /api/v1/messages/read", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "signed_in"); !ok {
			return
		}
		s.recordChange("mark messages read")
		w.WriteHeader(http.StatusNoContent)
	})
	// The remove route reads its optional body the way
	// routes_downloads_decide.go:41 does, refuses a wrong type with the help
	// text of DecodeOptional (webserver/respond.go:55) and answers a
	// DownloadView with client_note and left (:92).
	mux.HandleFunc("POST /api/v1/downloads/{id}/remove", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		row := s.downloadRow(r.PathValue("id"))
		if row == nil {
			writeJSON(w, http.StatusNotFound, map[string]any{"error": "no such download"})
			return
		}
		body := readStandinBody(r)
		for _, name := range []string{"delete_files", "turn_down", "search_again"} {
			if v, ok := standinField(body, name); ok {
				if _, ok := v.(bool); !ok {
					writeJSON(w, http.StatusBadRequest, map[string]any{"error": `body is {"in_client": "remove" | "leave", "delete_files": bool, "turn_down": bool, "search_again": bool}, each optional (defaults in Settings > Downloaders)`})
					return
				}
			}
		}
		left := false
		if v, ok := standinField(body, "in_client"); ok {
			choice, ok := v.(string)
			if !ok || (choice != "remove" && choice != "leave") {
				writeJSON(w, http.StatusBadRequest, map[string]any{"error": `in_client is "remove" or "leave"`})
				return
			}
			left = choice == "leave"
		}
		if phase, _ := row["phase"].(string); phase == "importing" {
			// remove_done.go:22.
			writeJSON(w, http.StatusConflict, map[string]any{"error": "HolyArrs is putting this download's files in the library; remove it once that is done"})
			return
		}
		s.recordChange("remove download " + r.PathValue("id"))
		answer := map[string]any{
			"id": row["id"], "state": "removed", "label": "Removed", "phase": "removed",
			"name": row["name"], "title": row["title"], "downloader": row["downloader"], "size": row["size"],
			"can_act": false,
		}
		if left {
			answer["left"] = true
		}
		writeJSON(w, http.StatusOK, answer)
	})
	mux.HandleFunc("GET /api/v1/settings/naming", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "manage_library"); !ok {
			return
		}
		// Settings answers can carry keys, like the real ones do. The
		// token field stands here for the reveal tests.
		writeJSON(w, http.StatusOK, map[string]any{
			"naming": map[string]any{"pattern": "{title} ({year})"},
			"token":  "settings-token-123",
		})
	})
	mux.HandleFunc("PUT /api/v1/settings/naming", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "settings"); !ok {
			return
		}
		s.recordChange("save naming settings")
		writeJSON(w, http.StatusOK, map[string]any{"saved": true})
	})
	// A schedule write takes its id from the path. The pattern is in the
	// settings group, so every id needs the plan and the yes, also an id
	// that looks like the ending /search.
	mux.HandleFunc("PUT /api/v1/schedules/{id}", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "settings"); !ok {
			return
		}
		s.recordChange("save schedule " + r.PathValue("id"))
		writeJSON(w, http.StatusOK, map[string]any{"saved": true})
	})
	mux.HandleFunc("POST /api/v1/asks/{id}/approve", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "approve"); !ok {
			return
		}
		if r.PathValue("id") == "999" {
			writeJSON(w, http.StatusNotFound, map[string]any{"error": "no such ask"})
			return
		}
		s.recordChange("approve ask " + r.PathValue("id"))
		// requests/routes_asks.go answerAsk answers the ask view.
		writeJSON(w, http.StatusOK, map[string]any{
			"ask": map[string]any{
				"id": r.PathValue("id"), "kind": "movie", "name": "Requested Movie",
				"state": "approved", "state_label": "Approved",
				"asked_by": map[string]any{"id": 2, "name": "Ada Example"},
				"asked_at": "2026-01-02T15:04:05Z",
			},
		})
	})
	mux.HandleFunc("GET /api/v1/plugin-pages", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "admin", "signed_in"); !ok {
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"pages": []any{}})
	})
	mux.HandleFunc("POST /api/v1/plugin-pages/{plugin}/{page}/open", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "admin", "signed_in"); !ok {
			return
		}
		s.recordChange("open plugin " + r.PathValue("plugin"))
		writeJSON(w, http.StatusOK, map[string]any{"result": "ok"})
	})
	mux.HandleFunc("GET /api/v1/app/about", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "settings"); !ok {
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"version": "1.4.26", "name": "HolyArrs stand-in"})
	})
	// The restart control keeps the two-step confirm of the real server:
	// without an id it answers 202 with a new one, bound to method and
	// path, and the same call with that id does the change.
	mux.HandleFunc("POST /api/v1/app/restart", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "control", "users"); !ok {
			return
		}
		s.confirmControl(w, r, "restart HolyArrs", "restart app", map[string]any{"restarted": true})
	})
	// The cancel control sits in the control group, which the care table
	// calls free. The real confirm controls are all in the admin group
	// today. This route proves the program never answers a confirm
	// question by itself, whatever group the route is in.
	mux.HandleFunc("POST /api/v1/downloads/{id}/cancel", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		s.confirmControl(w, r, "cancel the download", "cancel download "+r.PathValue("id"), map[string]any{"cancelled": true})
	})
	// A write that answers 202 with a job id, like titles rescan does.
	// The real answer carries the id as a JSON number.
	mux.HandleFunc("POST /api/v1/titles/{id}/rescan", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		_, num := s.newJob()
		s.recordChange("rescan title " + r.PathValue("id"))
		writeJSON(w, http.StatusAccepted, map[string]any{"job_id": num})
	})
	// A write that answers 202 with several job ids, like the feed check
	// does.
	mux.HandleFunc("POST /api/v1/search/feed-check", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		_, first := s.newJob()
		_, second := s.newJob()
		s.recordChange("check feeds")
		writeJSON(w, http.StatusAccepted, map[string]any{"job_ids": []int64{first, second}})
	})
	// The jobs list answers {"jobs": [...]} the way listJobs does
	// (cmd/holyarrs/wire_health.go:30, answer :40): the Job records as Shown
	// sends them, newest id first, capped by the limit query param, which
	// QueryLimit reads with a default of 50 (webserver/query_limit.go).
	mux.HandleFunc("GET /api/v1/jobs", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "manage_library"); !ok {
			return
		}
		limit := 50
		if v := r.URL.Query().Get("limit"); v != "" {
			if n, err := strconv.Atoi(v); err == nil && n > 0 {
				limit = n
			}
		}
		s.mu.Lock()
		rows := append([]map[string]any(nil), s.jobRows...)
		s.mu.Unlock()
		if len(rows) > limit {
			rows = rows[:limit]
		}
		out := make([]any, 0, len(rows))
		for _, j := range rows {
			out = append(out, j)
		}
		writeJSON(w, http.StatusOK, map[string]any{"jobs": out})
	})
	// The active list answers {"jobs": [...]} the way activeJobs does
	// (health/routes_schedules.go:304, answer :323), with ActiveJob rows
	// (:287), running first.
	mux.HandleFunc("GET /api/v1/jobs/active", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "manage_library"); !ok {
			return
		}
		s.mu.Lock()
		rows := append([]map[string]any(nil), s.activeRows...)
		s.mu.Unlock()
		out := make([]any, 0, len(rows))
		for _, j := range rows {
			out = append(out, j)
		}
		writeJSON(w, http.StatusOK, map[string]any{"jobs": out})
	})
	// The job route answers with Go field names, like the real jobs
	// record does, and moves through queued and running to its end state.
	// A row of the jobs list answers here too, so the list and the single
	// read agree. An id that is not a number gets 404 "not found", the way
	// pathID reads it (library/routes_organise.go:447).
	mux.HandleFunc("GET /api/v1/jobs/{id}", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "manage_library"); !ok {
			return
		}
		idText := r.PathValue("id")
		if n, err := strconv.ParseInt(idText, 10, 64); err != nil || n <= 0 {
			writeJSON(w, http.StatusNotFound, map[string]any{"error": "not found"})
			return
		}
		s.mu.Lock()
		for _, row := range s.jobRows {
			if id, ok := row["ID"].(int64); ok && fmt.Sprintf("%d", id) == idText {
				s.mu.Unlock()
				writeJSON(w, http.StatusOK, row)
				return
			}
		}
		job, ok := s.jobs[idText]
		polls := 0
		var result map[string]any
		if ok {
			job.polls++
			polls = job.polls
			result = job.result
		}
		endState, pollsToEnd, stuck := s.jobEndState, s.jobPollsToEnd, s.jobStuck
		s.mu.Unlock()
		if !ok {
			writeJSON(w, http.StatusNotFound, map[string]any{"error": "no such job"})
			return
		}
		state := "running"
		switch {
		case stuck:
			state = "running"
		case polls >= pollsToEnd:
			state = endState
		case polls == 1:
			state = "queued"
		}
		answer := map[string]any{
			"Id": job.id, "Kind": "standin_rescan", "State": state, "Progress": 0.5,
			"Result": nil, "Error": nil,
		}
		if state == "done" && result != nil {
			// A done job holds its result, like the real jobs record does.
			// Without a result the real answer carries null, not an object.
			answer["Result"] = result
		}
		if state == "failed" {
			answer["Error"] = map[string]any{"code": "standin", "message": "the stand-in job failed"}
		}
		writeJSON(w, http.StatusOK, answer)
	})
	// The delete and move routes take an apply flag. False gives the
	// preview and changes nothing, true does the change.
	// library/routes_organise.go deleteTitle answers the RemovePlan of
	// library/delete.go: title_id, name, scope, choice, applied, held,
	// kept, holding_days. A wrong id gets 404 "not found".
	mux.HandleFunc("POST /api/v1/titles/{id}/delete", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		// A wrong id is a missing title on the real server, which answers
		// 404 with its own text, also for the apply false preview.
		if r.PathValue("id") == "999" {
			writeJSON(w, http.StatusNotFound, map[string]any{"error": "not found"})
			return
		}
		body := readStandinBody(r)
		applyVal, _ := standinField(body, "apply")
		apply, _ := applyVal.(bool)
		s.mu.Lock()
		rev := s.previewRev
		delay := s.previewDelay
		s.mu.Unlock()
		if !apply && delay > 0 {
			time.Sleep(delay)
		}
		if apply {
			s.recordChange("delete title " + r.PathValue("id"))
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"title_id": r.PathValue("id"), "name": "Title " + r.PathValue("id"),
			"scope":        "title",
			"choice":       map[string]any{"delete_files": false, "never_add": false},
			"applied":      apply,
			"held":         []any{map[string]any{"file_id": 21, "path": "/library/movies/Title (2001)/Title (2001).mkv"}},
			"kept":         []any{},
			"holding_days": 7,
			"rev":          rev,
		})
	})
	mux.HandleFunc("POST /api/v1/titles/delete", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		body := readStandinBody(r)
		applyVal, _ := standinField(body, "apply")
		apply, _ := applyVal.(bool)
		if apply {
			s.recordChange("delete titles")
		}
		writeJSON(w, http.StatusOK, map[string]any{"apply": apply, "titles": 2})
	})
	// The move route answers 202 with a new job id each time, like the real
	// route does. The job holds the plan as its result when it ends, and
	// the result carries no job id and no times.
	mux.HandleFunc("POST /api/v1/titles/{id}/move", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		body := readStandinBody(r)
		// The real route refuses a body without a target folder.
		if _, ok := body["library_folder_id"]; !ok {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "send {\"library_folder_id\": <id>, \"apply\": false} for a dry run, then \"apply\": true"})
			return
		}
		applyVal, _ := standinField(body, "apply")
		apply, _ := applyVal.(bool)
		id, num := s.newJob()
		s.setJobResult(id, map[string]any{
			"dry_run": !apply,
			"plans": []any{map[string]any{
				"version_id":  11,
				"from_folder": "/library/old/Example Title (2001)",
				"to_folder":   "/library/new/Example Title (2001)",
				"steps": []any{map[string]any{
					"file_id": 21, "origin": "main",
					"from": "/library/old/Example Title (2001)/Example Title (2001).mkv",
					"to":   "/library/new/Example Title (2001)/Example Title (2001).mkv",
				}},
			}},
			"files": 1,
		})
		if apply {
			s.recordChange("move title " + r.PathValue("id"))
		}
		writeJSON(w, http.StatusAccepted, map[string]any{"job_id": num, "dry_run": !apply})
	})
	// The rename routes answer a preview with a plan hash. The write
	// refuses a hash that the preview did not give.
	mux.HandleFunc("GET /api/v1/titles/{id}/rename", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "manage_library"); !ok {
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"steps":     []any{map[string]any{"from": "old.mkv", "to": "New Name.mkv"}},
			"plan_hash": "hash-title-rename",
		})
	})
	mux.HandleFunc("POST /api/v1/titles/{id}/rename", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		body := readStandinBody(r)
		if body["plan_hash"] != "hash-title-rename" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "send {\"plan_hash\": \"<from the preview>\"} to rename every file shown in the preview"})
			return
		}
		s.recordChange("rename title " + r.PathValue("id"))
		writeJSON(w, http.StatusOK, map[string]any{"renamed": true})
	})
	mux.HandleFunc("GET /api/v1/rename", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "manage_library"); !ok {
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"steps":     []any{map[string]any{"from": "a.mkv", "to": "A.mkv"}},
			"plan_hash": "hash-rename-all",
		})
	})
	mux.HandleFunc("POST /api/v1/rename", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		body := readStandinBody(r)
		if body["plan_hash"] != "hash-rename-all" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "send {\"plan_hash\": \"<from the preview>\"} to rename every file shown in the preview"})
			return
		}
		s.recordChange("rename all")
		writeJSON(w, http.StatusOK, map[string]any{"renamed": true})
	})
	// The tidy routes: the read gives a hash, the write needs it back.
	mux.HandleFunc("GET /api/v1/library-folders/{id}/tidy", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "manage_library"); !ok {
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"hash": "hash-tidy", "moves": 2})
	})
	mux.HandleFunc("POST /api/v1/library-folders/{id}/tidy", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		body := readStandinBody(r)
		if body["hash"] != "hash-tidy" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "send {\"hash\": \"<the preview's hash>\"}"})
			return
		}
		s.recordChange("tidy folder " + r.PathValue("id"))
		writeJSON(w, http.StatusOK, map[string]any{"tidied": 2})
	})
	// The disk-check routes: the read gives a report, the write needs the
	// lists of files to fix.
	mux.HandleFunc("GET /api/v1/library-folders/{id}/disk-check", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "manage_library"); !ok {
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"missing": []any{}, "present": []any{}})
	})
	mux.HandleFunc("POST /api/v1/library-folders/{id}/disk-check", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		body := readStandinBody(r)
		n := 0
		for _, k := range []string{"missing", "present", "look_again", "remove"} {
			if list, ok := body[k].([]any); ok {
				n += len(list)
			}
		}
		if n == 0 {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "send {\"missing\": [<file id>, ...], \"present\": [<file id>, ...], \"look_again\": [<file id>, ...], \"remove\": [<title id>, ...]}"})
			return
		}
		s.recordChange("fix disk of folder " + r.PathValue("id"))
		writeJSON(w, http.StatusOK, map[string]any{"fixed": n})
	})
	// The collection removal: the preview gives a token, the write needs
	// the token back unchanged.
	mux.HandleFunc("POST /api/v1/collections/{id}/remove/preview", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"review_token": "tok-remove", "title_ids": []any{1, 2}})
	})
	mux.HandleFunc("POST /api/v1/collections/{id}/remove", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "manage_library"); !ok {
			return
		}
		body := readStandinBody(r)
		if body["review_token"] != "tok-remove" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "send the unchanged review_token, title_ids and choices returned by the preview"})
			return
		}
		s.recordChange("remove collection " + r.PathValue("id"))
		writeJSON(w, http.StatusOK, map[string]any{"removed": true})
	})
	// The avatar upload refuses a body over the limit with the text of
	// the real route.
	mux.HandleFunc("PUT /api/v1/account/avatar", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "self"); !ok {
			return
		}
		s.mu.Lock()
		max := s.uploadMax
		s.mu.Unlock()
		raw, _ := io.ReadAll(io.LimitReader(r.Body, max+1))
		if int64(len(raw)) > max {
			writeJSON(w, http.StatusRequestEntityTooLarge, map[string]any{"error": "that picture is over 5 MB"})
			return
		}
		if len(raw) == 0 {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "could not read the picture"})
			return
		}
		s.recordChange("set avatar")
		writeJSON(w, http.StatusOK, map[string]any{"avatar": "/api/v1/account/avatar/1"})
	})
	mux.HandleFunc("DELETE /api/v1/account/avatar", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "write", "self"); !ok {
			return
		}
		s.recordChange("remove avatar")
		writeJSON(w, http.StatusOK, map[string]any{"removed": true})
	})
	// A paged list, like the real list routes answer: a total, an offset
	// and a limit next to the rows.
	mux.HandleFunc("GET /api/v1/paged", func(w http.ResponseWriter, r *http.Request) {
		if _, ok := s.auth(w, r, "read", "signed_in"); !ok {
			return
		}
		s.mu.Lock()
		total := s.pagedTotal
		s.mu.Unlock()
		// The real QueryLimit takes 1 to 500 and defaults otherwise.
		limit := 10
		if n, err := strconv.Atoi(r.URL.Query().Get("limit")); err == nil && n >= 1 && n <= 500 {
			limit = n
		}
		offset := 0
		if n, err := strconv.Atoi(r.URL.Query().Get("offset")); err == nil && n >= 0 {
			offset = n
		}
		items := make([]any, 0, limit)
		for i := 0; i < limit && offset+i < total; i++ {
			n := offset + i + 1
			items = append(items, map[string]any{"id": n, "name": fmt.Sprintf("Item %d", n)})
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"items": items, "total": total, "offset": offset, "limit": limit,
		})
	})
	return mux
}

// confirmControl runs the two-step confirm of webserver.Confirmed on one
// route. Without an id in the body it answers 202 with a new id bound to
// the method and the path, and with a good id it runs the change. A body
// that is not a JSON object is refused with 400, like the real server does.
func (s *standin) confirmControl(w http.ResponseWriter, r *http.Request, what, change string, answer map[string]any) {
	var body map[string]any
	raw, _ := io.ReadAll(io.LimitReader(r.Body, 4<<10))
	if len(bytes.TrimSpace(raw)) > 0 {
		if json.Unmarshal(raw, &body) != nil {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "send {} to ask, then {\"confirm\": \"<id>\"} within 60 seconds"})
			return
		}
	}
	key := r.Method + " " + r.URL.Path
	confirmVal, _ := standinField(body, "confirm")
	if id, _ := confirmVal.(string); id != "" {
		s.mu.Lock()
		bound, ok := s.confirms[id]
		if ok {
			delete(s.confirms, id)
		}
		s.mu.Unlock()
		if !ok || bound != key {
			writeJSON(w, http.StatusConflict, map[string]any{"error": "that confirmation id is unknown, used, expired or for another control; ask again"})
			return
		}
		s.recordChange(change)
		writeJSON(w, http.StatusOK, answer)
		return
	}
	s.mu.Lock()
	s.confirmSeq++
	id := fmt.Sprintf("confirm-%d", s.confirmSeq)
	s.confirms[id] = key
	s.mu.Unlock()
	writeJSON(w, http.StatusAccepted, map[string]any{
		"confirm":      id,
		"expires_in_s": 60,
		"text":         "To " + what + ", send the same request again within 60 seconds with {\"confirm\": \"" + id + "\"}.",
	})
}

// readStandinBody reads a small JSON object body. The stand-in only needs
// object bodies, and a bad one reads as empty.
func readStandinBody(r *http.Request) map[string]any {
	raw, _ := io.ReadAll(io.LimitReader(r.Body, 1<<20))
	var body map[string]any
	if len(bytes.TrimSpace(raw)) > 0 {
		_ = json.Unmarshal(raw, &body)
	}
	return body
}

// standinField reads a field of a body the way the real server reads it: the
// name is matched without looking at capitals, because the real routes decode
// into Go structs. An exact match wins. With several spellings the last in
// sorted order wins, which is the order Go writes map keys in. A map holds no
// document order, so this is the deterministic reading of it.
func standinField(body map[string]any, name string) (any, bool) {
	if v, ok := body[name]; ok {
		return v, true
	}
	var keys []string
	for k := range body {
		if strings.EqualFold(k, name) {
			keys = append(keys, k)
		}
	}
	if len(keys) == 0 {
		return nil, false
	}
	sort.Strings(keys)
	return body[keys[len(keys)-1]], true
}

// inventedOpenAPI builds the route list the stand-in serves. It holds the
// routes above plus enough dummy routes to fill more than one table page.
// withExample adds the invented routes of the worked example.
func inventedOpenAPI(withExample bool) []byte {
	type op struct {
		Summary     string           `json:"summary,omitempty"`
		Description string           `json:"description,omitempty"`
		Scope       string           `json:"x-holyarrs-scope"`
		Permission  string           `json:"x-holyarrs-permission"`
		Part        string           `json:"x-holyarrs-part"`
		Parameters  []map[string]any `json:"parameters,omitempty"`
		RequestBody map[string]any   `json:"requestBody,omitempty"`
	}
	get := func(summary, scope, perm string) op {
		return op{Summary: summary, Scope: scope, Permission: perm, Part: "core"}
	}
	paths := map[string]map[string]op{
		"/api/v1/openapi.json":   {"get": get("The route list", "read", "signed_in")},
		"/api/v1/auth/me":        {"get": get("Who am I", "read", "self")},
		"/api/v1/health":         {"get": get("Program health", "read", "manage_library")},
		"/api/v1/health/checks":  {"get": get("Health checks", "read", "manage_library")},
		"/api/v1/health/states":  {"get": get("Health states", "health_read", "manage_library")},
		"/api/v1/secret-things":  {"get": get("Things with secrets", "read", "signed_in")},
		"/api/v1/admin/people":   {"get": get("People", "admin", "users"), "post": get("Add a person", "admin", "users")},
		"/api/v1/calendar.ics":   {"get": get("Calendar feed", "calendar_read", "signed_in")},
		"/api/v1/old":            {"get": get("Old address", "read", "signed_in")},
		"/api/v1/slow":           {"get": get("Slow answer", "read", "signed_in")},
		"/api/v1/huge":           {"get": get("Huge answer", "read", "signed_in")},
		"/api/v1/broken":         {"get": get("Broken answer", "read", "signed_in")},
		"/api/v1/image":          {"get": get("An image", "read", "signed_in")},
		"/api/v1/echo-error":     {"get": get("Error with echo", "read", "signed_in")},
		"/api/v1/limited":        {"get": get("Limited route", "read", "signed_in")},
		"/api/v1/conflict":       {"get": get("Conflict route", "read", "signed_in")},
		"/api/v1/err-secret":     {"get": get("Error answer with a token", "read", "signed_in")},
		"/api/v1/text-json":      {"get": get("Text answer with a JSON body", "read", "signed_in")},
		"/api/v1/head-check":     {"get": get("Head check", "read", "signed_in")},
		"/api/v1/bignum":         {"get": get("Big number", "read", "signed_in")},
		"/api/v1/bignums":        {"get": get("Big numbers", "read", "signed_in")},
		"/api/v1/ctrl-text":      {"get": get("Text with control characters", "read", "signed_in")},
		"/api/v1/ctrl-table":     {"get": get("Table with control characters", "read", "signed_in")},
		"/api/v1/ctrl-error":     {"get": get("Error with control characters", "read", "signed_in")},
		"/api/v1/titles/special": {"get": get("One special title", "read", "signed_in")},
	}
	paths["/api/v1/titles"] = map[string]op{
		"get": {
			Summary: "List titles", Description: "Every visible title.", Scope: "read",
			Permission: "signed_in", Part: "library",
			Parameters: []map[string]any{
				{"name": "brief", "in": "query", "description": "Short entries with brief=1."},
				{"name": "q", "in": "query", "description": "Words to match."},
				{"name": "kind", "in": "query", "description": "movie, show or artist."},
				{"name": "ids", "in": "query", "description": "Title ids joined by commas, with brief=1."},
				{"name": "newest", "in": "query", "description": "The newest titles."},
			},
		},
		"post": {
			Summary: "Add a title", Scope: "write", Permission: "manage_library", Part: "library",
			RequestBody: map[string]any{
				"content": map[string]any{
					"application/json": map[string]any{
						"schema": map[string]any{
							"type": "object",
							"properties": map[string]any{
								"name": map[string]any{"type": "string"},
								"kind": map[string]any{"type": "string"},
							},
						},
					},
				},
			},
		},
	}
	paths["/api/v1/titles/{id}"] = map[string]op{
		"get": {
			Summary: "One title", Scope: "read", Permission: "signed_in", Part: "library",
			Parameters: []map[string]any{
				{"name": "id", "in": "path", "required": true, "description": "The title id."},
			},
		},
	}
	// The routes of every care group, with the scopes and rights of the
	// real ones.
	paths["/api/v1/hidden"] = map[string]op{
		"get":  get("Hidden titles", "admin", "users"),
		"post": get("Hide a title", "admin", "users"),
	}
	paths["/api/v1/hidden/{id}"] = map[string]op{
		"delete": get("Remove a hidden title", "admin", "users"),
	}
	paths["/api/v1/downloads/view"] = map[string]op{
		"get": {
			Summary: "The Downloads screen", Scope: "read", Permission: "signed_in", Part: "core",
			Parameters: []map[string]any{
				{"name": "limit", "in": "query", "description": "Rows of history to send."},
			},
		},
	}
	paths["/api/v1/downloads/{id}/pause"] = map[string]op{
		"post": get("Pause one download in its Downloader", "write", "manage_library"),
	}
	paths["/api/v1/downloads/{id}/resume"] = map[string]op{
		"post": get("Resume one download in its Downloader", "write", "manage_library"),
	}
	paths["/api/v1/downloads/pause-all"] = map[string]op{
		"post": get("Pause everything in every Downloader", "write", "manage_library"),
	}
	paths["/api/v1/downloads/resume-all"] = map[string]op{
		"post": get("Resume everything in every Downloader", "write", "manage_library"),
	}
	paths["/api/v1/downloads/{id}/remove"] = map[string]op{
		"post": get("Remove a download", "write", "manage_library"),
	}
	paths["/api/v1/calendar"] = map[string]op{
		"get": {
			Summary: "Calendar dates", Scope: "read", Permission: "signed_in", Part: "media",
			Parameters: []map[string]any{
				{"name": "from", "in": "query", "description": "First day, YYYY-MM-DD."},
				{"name": "to", "in": "query", "description": "Last day, YYYY-MM-DD."},
				{"name": "titles", "in": "query", "description": "all, movies, shows or music."},
			},
		},
	}
	paths["/api/v1/events"] = map[string]op{
		"get": {
			Summary: "History", Scope: "read", Permission: "manage_library", Part: "core",
			Parameters: []map[string]any{
				{"name": "title", "in": "query", "description": "A movie or show id."},
				{"name": "kind", "in": "query", "description": "A comma list of Event kinds."},
				{"name": "from", "in": "query", "description": "A day or a full time."},
				{"name": "to", "in": "query", "description": "A day or a full time."},
				{"name": "limit", "in": "query", "description": "1 to 500, default 50."},
				{"name": "offset", "in": "query", "description": "Rows to skip."},
			},
		},
	}
	paths["/api/v1/my/watched"] = map[string]op{
		"get": {Summary: "What I watched", Scope: "read", Permission: "signed_in", Part: "media"},
	}
	if withExample {
		// The invented route of the worked example in example_feature_test.go.
		paths["/api/v1/my/example"] = map[string]op{
			"get": {Summary: "My example things", Scope: "read", Permission: "signed_in", Part: "media"},
		}
	}
	paths["/api/v1/messages"] = map[string]op{
		"get": {
			Summary: "My messages", Scope: "read", Permission: "signed_in", Part: "wishlist",
			Parameters: []map[string]any{
				{"name": "limit", "in": "query", "description": "1 to 500, default 30."},
			},
		},
	}
	paths["/api/v1/messages/read"] = map[string]op{
		"post": {Summary: "Mark my messages read", Scope: "write", Permission: "signed_in", Part: "wishlist"},
	}
	paths["/api/v1/downloads/{id}/cancel"] = map[string]op{
		"post": get("Cancel a download", "write", "manage_library"),
	}
	paths["/api/v1/schedules/{id}"] = map[string]op{
		"put": get("Save a schedule", "write", "settings"),
	}
	paths["/api/v1/settings/naming"] = map[string]op{
		"get": get("Naming settings", "read", "manage_library"),
		"put": get("Save naming settings", "write", "settings"),
	}
	paths["/api/v1/asks/{id}/approve"] = map[string]op{
		"post": get("Approve an ask", "write", "approve"),
	}
	paths["/api/v1/plugin-pages"] = map[string]op{
		"get": get("Plugin pages", "admin", "signed_in"),
	}
	paths["/api/v1/plugin-pages/{plugin}/{page}/open"] = map[string]op{
		"post": get("Open a plugin page", "admin", "signed_in"),
	}
	paths["/api/v1/app/about"] = map[string]op{
		"get": get("About the app", "read", "settings"),
	}
	paths["/api/v1/app/restart"] = map[string]op{
		"post": get("Restart the app", "control", "users"),
	}
	paths["/api/v1/titles/{id}/rescan"] = map[string]op{
		"post": get("Rescan a title", "write", "manage_library"),
	}
	paths["/api/v1/search/feed-check"] = map[string]op{
		"post": get("Check feeds now", "write", "manage_library"),
	}
	paths["/api/v1/jobs"] = map[string]op{
		"get": {
			Summary: "Jobs", Scope: "read", Permission: "manage_library", Part: "core",
			Parameters: []map[string]any{
				{"name": "limit", "in": "query", "description": "1 to 500, default 50."},
			},
		},
	}
	paths["/api/v1/jobs/active"] = map[string]op{
		"get": get("Jobs running or waiting now", "read", "manage_library"),
	}
	paths["/api/v1/jobs/{id}"] = map[string]op{
		"get": {
			Summary: "One Job", Scope: "read", Permission: "manage_library", Part: "core",
			Parameters: []map[string]any{
				{"name": "id", "in": "path", "required": true, "description": "The record id."},
			},
		},
	}
	paths["/api/v1/health/disks"] = map[string]op{
		"get": get("Free and total space per Library folder", "read", "manage_library"),
	}
	paths["/api/v1/health/checks/run"] = map[string]op{
		"post": get("Run the health checks now", "write", "manage_library"),
	}
	paths["/api/v1/titles/{id}/delete"] = map[string]op{
		"post": get("Delete a title", "write", "manage_library"),
	}
	paths["/api/v1/titles/delete"] = map[string]op{
		"post": get("Delete titles", "write", "manage_library"),
	}
	paths["/api/v1/titles/{id}/move"] = map[string]op{
		"post": get("Move a title", "write", "manage_library"),
	}
	paths["/api/v1/titles/{id}/rename"] = map[string]op{
		"get":  get("Rename preview", "read", "manage_library"),
		"post": get("Rename a title", "write", "manage_library"),
	}
	paths["/api/v1/rename"] = map[string]op{
		"get":  get("Rename preview for all", "read", "manage_library"),
		"post": get("Rename all", "write", "manage_library"),
	}
	paths["/api/v1/library-folders/{id}/tidy"] = map[string]op{
		"get":  get("Tidy preview", "read", "manage_library"),
		"post": get("Tidy a folder", "write", "manage_library"),
	}
	paths["/api/v1/library-folders/{id}/disk-check"] = map[string]op{
		"get":  get("Disk check", "read", "manage_library"),
		"post": get("Fix a disk check", "write", "manage_library"),
	}
	paths["/api/v1/collections/{id}/remove/preview"] = map[string]op{
		"post": get("Collection removal preview", "write", "manage_library"),
	}
	paths["/api/v1/collections/{id}/remove"] = map[string]op{
		"post": get("Remove from a collection", "write", "manage_library"),
	}
	paths["/api/v1/account/avatar"] = map[string]op{
		"put":    get("Set the avatar", "write", "self"),
		"delete": get("Remove the avatar", "write", "self"),
	}
	paths["/api/v1/paged"] = map[string]op{
		"get": {
			Summary: "A paged list", Scope: "read", Permission: "signed_in", Part: "library",
			Parameters: []map[string]any{
				{"name": "limit", "in": "query", "description": "Rows per page, 1 to 500."},
				{"name": "offset", "in": "query", "description": "Rows to skip."},
			},
		},
	}
	// The routes of the everyday library commands.
	paths["/api/v1/titles/lookup"] = map[string]op{
		"get": {
			Summary: "Look up movies", Scope: "read", Permission: "signed_in", Part: "library",
			Parameters: []map[string]any{
				{"name": "term", "in": "query", "required": true, "description": "A name or an id."},
			},
		},
	}
	paths["/api/v1/shows/lookup"] = map[string]op{
		"get": {
			Summary: "Look up shows", Scope: "read", Permission: "signed_in", Part: "library",
			Parameters: []map[string]any{
				{"name": "term", "in": "query", "required": true, "description": "A name or an id."},
			},
		},
	}
	paths["/api/v1/artists/lookup"] = map[string]op{
		"get": {
			Summary: "Look up artists", Scope: "read", Permission: "signed_in", Part: "library",
			Parameters: []map[string]any{
				{"name": "term", "in": "query", "required": true, "description": "A name or an id."},
			},
		},
	}
	paths["/api/v1/shows"] = map[string]op{
		"post": get("Add a show", "write", "manage_library"),
	}
	paths["/api/v1/artists"] = map[string]op{
		"post": get("Add an artist", "write", "manage_library"),
	}
	paths["/api/v1/library/search"] = map[string]op{
		"get": {
			Summary: "Search the Library", Scope: "read", Permission: "signed_in", Part: "library",
			Parameters: []map[string]any{
				{"name": "q", "in": "query", "description": "Words to match."},
				{"name": "kind", "in": "query", "description": "all, movie, show, music or people."},
			},
		},
	}
	paths["/api/v1/search"] = map[string]op{
		"get": {
			Summary: "Search in plain words", Scope: "read", Permission: "signed_in", Part: "library",
			Parameters: []map[string]any{
				{"name": "q", "in": "query", "description": "Words to match."},
			},
		},
	}
	paths["/api/v1/asks"] = map[string]op{
		"get": {
			Summary: "List asks", Scope: "read", Permission: "signed_in", Part: "library",
			Parameters: []map[string]any{
				{"name": "state", "in": "query", "description": "asked, approved, turned_down or available."},
				{"name": "mine", "in": "query", "description": "Only the person's own asks."},
				{"name": "limit", "in": "query"},
			},
		},
		"post": get("Ask for a title", "write", "signed_in"),
	}
	paths["/api/v1/asks/{id}/turn-down"] = map[string]op{
		"post": get("Turn down an ask", "write", "approve"),
	}
	paths["/api/v1/titles/{id}/search"] = map[string]op{
		"post": get("Search a title now", "write", "manage_library"),
	}
	for i := 0; i < 25; i++ {
		p := fmt.Sprintf("/api/v1/dummy/%02d", i)
		paths[p] = map[string]op{"get": get(fmt.Sprintf("Dummy route %d", i), "read", "signed_in")}
	}
	// A server can echo a key text into its own route list. The program
	// must hide it in every output and in the cache.
	paths["/api/v1/dummy/secret"] = map[string]op{
		"get": {Summary: "Route hak_abc999 in summary", Scope: "read", Permission: "signed_in", Part: "core"},
	}
	doc := map[string]any{
		"openapi": "3.0.0",
		"info":    map[string]any{"title": "Stand-in API", "version": "5.15"},
		"paths":   paths,
	}
	b, err := json.Marshal(doc)
	if err != nil {
		panic(err)
	}
	return b
}

// testEnv points the program at a fresh settings folder for one test.
func testEnv(t *testing.T) string {
	t.Helper()
	dir := t.TempDir()
	t.Setenv(configEnv, dir)
	t.Setenv(serverEnv, "")
	return dir
}

// runCLI runs the program once. stdinText becomes the standard input, so a
// test never needs a terminal.
func runCLI(t *testing.T, stdinText string, args ...string) (int, string, string) {
	t.Helper()
	f := filepath.Join(t.TempDir(), "stdin")
	if err := os.WriteFile(f, []byte(stdinText), 0o600); err != nil {
		t.Fatal(err)
	}
	in, err := os.Open(f)
	if err != nil {
		t.Fatal(err)
	}
	defer in.Close()
	var outBuf, errBuf bytes.Buffer
	code := run(args, in, &outBuf, &errBuf)
	return code, outBuf.String(), errBuf.String()
}

// addServer adds a server with the key on standard input and the key kept in
// a file, so no keychain is needed.
func addServer(t *testing.T, st *standin, name, key string) string {
	t.Helper()
	dir := os.Getenv(configEnv)
	keyFile := filepath.Join(dir, "keys", name)
	code, out, errOut := runCLI(t, key+"\n", "server", "add", name, st.url(), "--key-file", keyFile)
	if code != 0 {
		t.Fatalf("server add %s: code %d, out %q, err %q", name, code, out, errOut)
	}
	return keyFile
}

// securityStandinScript replaces the macOS security tool. It knows only
// add-generic-password, find-generic-password and delete-generic-password,
// with the flags of the real tool, and answers every other command the way
// the real tool does: "security: unknown command" on standard error and
// exit 1. Items stand in files under $SECURITY_STANDIN_DIR, one per
// account. The script records its arguments and its standard input, and
// fails when an argument holds a key. It never touches the real keychain.
const securityStandinScript = `#!/bin/sh
set -f
dir="$SECURITY_STANDIN_DIR"
printf '%s\n' "$@" >> "$dir/argv.txt"
for a in "$@"; do
	case "$a" in
	*hak_*) printf 'leak\n' >> "$dir/leak.txt"
		exit 1
		;;
	esac
done

# itemFile prints the file that holds the item of one account.
itemFile() {
	printf '%s/item-%s' "$dir" "$1"
}

# notFound answers like the real tool when no item matches.
notFound() {
	printf 'security: SecKeychainSearchCopyNext: The specified item could not be found in the keychain.\n' >&2
}

# runCommand runs one security command with its arguments.
runCommand() {
	cmd="$1"
	shift
	case "$cmd" in
	add-generic-password)
		account=""
		service=""
		password=""
		update=0
		while [ $# -gt 0 ]; do
			case "$1" in
			-a | -s | -w | -p | -l | -j | -c | -C | -D | -G | -X | -T)
				if [ $# -lt 2 ]; then
					printf 'security: option %s needs a value\n' "$1" >&2
					return 1
				fi
				opt="$1"
				val="$2"
				shift 2
				case "$opt" in
				-a) account="$val" ;;
				-s) service="$val" ;;
				-w | -p) password="$val" ;;
				esac
				;;
			-U)
				update=1
				shift
				;;
			-A)
				shift
				;;
			*)
				printf 'security: unknown option "%s"\n' "$1" >&2
				return 1
				;;
			esac
		done
		if [ -z "$account" ] || [ -z "$service" ]; then
			printf 'security: no account or service given\n' >&2
			return 1
		fi
		if [ -f "$dir/failwrite" ]; then
			printf 'security: SecKeychainItemCreateFromContent: The keychain cannot be written.\n' >&2
			return 1
		fi
		f=$(itemFile "$account")
		if [ -f "$f" ] && [ "$update" -eq 0 ]; then
			printf 'security: SecKeychainItemCreateFromContent: The specified item already exists in the keychain.\n' >&2
			return 1
		fi
		if [ -f "$dir/alter" ]; then
			printf 'altered-%s\n' "$password" > "$f"
		else
			printf '%s\n' "$password" > "$f"
		fi
		return 0
		;;
	find-generic-password)
		account=""
		show=0
		while [ $# -gt 0 ]; do
			case "$1" in
			-a | -s | -l | -j | -c | -C | -D | -G)
				if [ $# -lt 2 ]; then
					printf 'security: option %s needs a value\n' "$1" >&2
					return 1
				fi
				opt="$1"
				val="$2"
				shift 2
				case "$opt" in
				-a) account="$val" ;;
				esac
				;;
			-w | -g)
				show=1
				shift
				;;
			*)
				printf 'security: unknown option "%s"\n' "$1" >&2
				return 1
				;;
			esac
		done
		if [ -f "$dir/fail" ]; then
			notFound
			return 1
		fi
		f=$(itemFile "$account")
		if [ ! -f "$f" ]; then
			notFound
			return 1
		fi
		if [ "$show" -eq 1 ]; then
			cat "$f"
		fi
		return 0
		;;
	delete-generic-password)
		account=""
		while [ $# -gt 0 ]; do
			case "$1" in
			-a | -s | -l | -j | -c | -C | -D | -G)
				if [ $# -lt 2 ]; then
					printf 'security: option %s needs a value\n' "$1" >&2
					return 1
				fi
				opt="$1"
				val="$2"
				shift 2
				case "$opt" in
				-a) account="$val" ;;
				esac
				;;
			*)
				printf 'security: unknown option "%s"\n' "$1" >&2
				return 1
				;;
			esac
		done
		f=$(itemFile "$account")
		if [ ! -f "$f" ]; then
			notFound
			return 1
		fi
		rm -f "$f"
		return 0
		;;
	*)
		printf 'security: unknown command "%s"\n' "$cmd" >&2
		return 1
		;;
	esac
}

if [ "$1" = "-i" ]; then
	# Interactive mode reads one command per line, like the real tool. It
	# answers each failure and leaves with the status of the last command.
	cat > "$dir/stdin.txt"
	status=0
	while IFS= read -r line; do
		[ -n "$line" ] || continue
		set -- $line
		runCommand "$@"
		rc=$?
		if [ "$rc" -ne 0 ]; then
			printf '%s: returned %s\n' "$1" "$rc" >&2
		fi
		status=$rc
	done < "$dir/stdin.txt"
	exit "$status"
fi
runCommand "$@"
exit $?
`

// installSecurityStandin puts the stand-in security first on the PATH and
// returns the folder it records into.
func installSecurityStandin(t *testing.T) string {
	t.Helper()
	dir := t.TempDir()
	script := filepath.Join(dir, "security")
	if err := os.WriteFile(script, []byte(securityStandinScript), 0o755); err != nil {
		t.Fatal(err)
	}
	t.Setenv("SECURITY_STANDIN_DIR", dir)
	t.Setenv("PATH", dir+string(os.PathListSeparator)+os.Getenv("PATH"))
	return dir
}

// forceFileStore makes new servers keep their key in a file, on any system.
func forceFileStore(t *testing.T) {
	t.Helper()
	old := useKeychain
	useKeychain = false
	t.Cleanup(func() { useKeychain = old })
}

// readFile reads a test file.
func readFile(t *testing.T, path string) string {
	t.Helper()
	b, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	return string(b)
}

// guardScript stands where the real security tool would be. No test may
// reach the real keychain, so this guard fails every call.
const guardScript = `#!/bin/sh
echo "a test tried to reach the real security tool" >&2
exit 1
`

// TestMain puts the guard first on the PATH for the whole test run. Tests
// that need the recording stand-in put their own first, ahead of the guard.
func TestMain(m *testing.M) {
	dir, err := os.MkdirTemp("", "holyarrs-cli-test-guard")
	if err == nil {
		_ = os.WriteFile(filepath.Join(dir, "security"), []byte(guardScript), 0o755)
		os.Setenv("PATH", dir+string(os.PathListSeparator)+os.Getenv("PATH"))
	}
	code := m.Run()
	if dir != "" {
		_ = os.RemoveAll(dir)
	}
	os.Exit(code)
}
