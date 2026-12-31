---
title: "Recipe: Add an Event"
description: "Copy-ready steps and code for a new history event in the HolyArrs 1.4.26 Go backend. Covers the kind string, the event fields, the best-effort write, the hooks and the visible summary words."
trigger_phrases:
  - "holyarrs add an event"
  - "holyarrs new history event recipe"
  - "holyarrs event kind steps"
importance_tier: "normal"
contextType: "implementation"
version: 1.0.0.0
---

# Recipe: Add an Event

The worked example adds a kind called `example_marked`. Replace every example name with the names from your feature spec.

The rules behind the steps live in [Backend Jobs and Events](../backend-jobs-and-events.md), in its events section. This recipe gives the order of work and the code. It does not repeat the rules.

---

## 1. OVERVIEW

### Purpose

A reader adds a history event kind that writes best effort after the commit and shows readable words in History.

### When to Use

- A change should leave a line in History.
- An event kind needs its fields, hooks or summary words.
- The server sends a new line a person reads.

---

## 2. PICK THE KIND STRING

Event kinds are stored in history rows. Keep the old names and add a new one. The kind constants live in `app/backend/internal/core/model/events.go`. [SOURCE: app/backend/internal/core/model/events.go:3-20]

The worked example uses `example_marked`.

A kind that ends in `*` works as a prefix filter in `EventFilter.Kinds`. [SOURCE: app/backend/internal/core/database/events.go:52-57] A filter of `example_*` then matches every event of your new family.

---

## 3. BUILD THE EVENT

`domain.Event` is an alias of the `Event` struct in the database package. [SOURCE: app/backend/internal/core/model/model.go:14-24] The fields are `Actor`, `Kind`, `TitleID`, `SlotID`, `DownloadID`, `JobID`, `Summary`, `Data` and `GroupKey`. [SOURCE: app/backend/internal/core/database/events.go:35-50]

```go
e := &domain.Event{
	Actor:    by,
	Kind:     "example_marked",
	TitleID:  &titleID,
	Summary:  "Marked an example title",
	Data:     map[string]any{"title_id": titleID, "by_hand": true},
	GroupKey: "title:" + strconv.FormatInt(titleID, 10),
}
```

`Summary` is the sentence a person reads in History. `Data` holds the extra facts as a JSON map. `GroupKey` groups the rows that belong together. Only set the id fields your event actually has.

---

## 4. WRITE IT AFTER THE COMMIT, BEST EFFORT

Call `Store.AddEvent` after the store write that caused the event has committed. `AddEvent` fills a zero time with now, a nil `Data` with an empty map and an empty actor with the system actor. It then runs every registered hook. [SOURCE: app/backend/internal/core/database/events.go:96-126]

Treat a failure as best effort. Log it and continue. The requests module shows that shape. [SOURCE: app/backend/internal/requests/lifecycle.go:20-24] The importer only publishes the event when the write succeeded. [SOURCE: app/backend/internal/importer/import_run.go:303-307]

```go
if err := s.Store.AddEvent(ctx, e); err != nil {
	log.Printf("example: event %s: %v", e.Kind, err)
}
```

An event is history. It must never roll back the change that caused it.

---

## 5. KEEP HOOKS QUICK

`OnEvent` adds a function that hears about every event once it is stored. The function runs on the writer's caller and must return quickly. Start a goroutine for slow work. [SOURCE: app/backend/internal/core/database/events.go:87-94]

You only need this step when something must react to your new event.

---

## 6. REGISTER THE VISIBLE SUMMARY WORDS

When the summary is a sentence a person reads, run the word script in `app/frontend` and review the diff it writes to `messages/en/server-lines.json`. [SOURCE: app/frontend/scripts/server-words.mjs:1-9]

```sh
cd app/frontend
node scripts/server-words.mjs
node scripts/server-words.mjs --check
```

The script builds `server-lines.json` from the backend sources. The `--check` run writes nothing and fails when the server sends a line the file lacks. [SOURCE: app/frontend/scripts/server-words.mjs:5-7]

---

## 7. CHECKS

Run these from the repository root after the steps above.

```sh
go test ./app/backend/internal/core/database -run Event
cd app/frontend && node scripts/server-words.mjs --check
go build ./app/backend/...
```

---

## 8. SOURCES

- [SOURCE: app/backend/internal/core/model/events.go:3-20]
- [SOURCE: app/backend/internal/core/database/events.go:35-50]
- [SOURCE: app/backend/internal/core/database/events.go:52-57]
- [SOURCE: app/backend/internal/core/database/events.go:87-94]
- [SOURCE: app/backend/internal/core/database/events.go:96-126]
- [SOURCE: app/backend/internal/core/model/model.go:14-24]
- [SOURCE: app/backend/internal/requests/lifecycle.go:20-24]
- [SOURCE: app/backend/internal/importer/import_run.go:303-307]
- [SOURCE: app/frontend/scripts/server-words.mjs:1-9]
- [SOURCE: app/frontend/scripts/server-words.mjs:5-7]
