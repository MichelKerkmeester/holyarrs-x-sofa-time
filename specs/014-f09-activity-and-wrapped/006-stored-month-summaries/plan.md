---
title: "Implementation Plan: Phase 6: Stored month summaries"
description: "Add the user_month_summaries table, a loop and pre-erase hooks that fill it, and a read rule that uses it only when the sources are gone."
trigger_phrases:
  - "stored month summaries plan"
  - "user_month_summaries migration store"
  - "wrapped card after history cleared plan"
  - "phase 6 stored month summaries plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 6: Stored month summaries

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go, SQLite, TypeScript 6 |
| **Framework** | `mediaservers` module, fork migration series, `jobs.Loop` |
| **Storage** | New table `user_month_summaries` |
| **Testing** | Go tests, structure check, `make test`, Vitest, Playwright `month` |

### Overview
Store finished months without a visit and before each erase. Read live, and fall back to the row only for erased sources.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `test -d app/backend/internal/core/database/migrations/fork && echo present` prints `present`.
- [ ] `ls app/backend/internal/mediaservers/store_month.go app/backend/internal/mediaservers/routes_month.go app/frontend/src/lib/mediaservers/month.svelte.ts` lists three files.
- [ ] `ls app/frontend/src/lib/mediaservers/WrappedCard.svelte app/tests/mediaservers/month.spec.ts` lists two files.
- [ ] `pwd | grep -c ' ' | tr -d ' '` prints `0` so the web build runs on a path without spaces.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `go test ./app/backend/internal/core/database/... ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...` exits 0.
- [ ] `go test -tags structure ./app/backend/tools/structurecheck` exits 0.
- [ ] `go vet ./...` exits 0.
- [ ] `make test` exits 0 within 25 minutes.
- [ ] `npm --prefix app/frontend run test` exits 0.
- [ ] `npm --prefix app/frontend run e2e -- --project=month` exits 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Snapshot with live first

### Table `user_month_summaries`

| Column | Type and rule |
|--------|---------------|
| `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `month` | TEXT NOT NULL CHECK (`strftime('%Y-%m', month \|\| '-01') IS month`) |
| `timezone` | TEXT NOT NULL |
| `plays`, `episodes`, `movies`, `watch_ms` | INTEGER NOT NULL DEFAULT 0, each CHECK (>= 0) |
| `estimated`, `sources_gone` | INTEGER NOT NULL DEFAULT 0 CHECK IN (0, 1) |
| `busiest_date` | TEXT NOT NULL DEFAULT '' |
| `busiest_plays`, `top_show_plays` | INTEGER NOT NULL DEFAULT 0 |
| `top_show_kind`, `top_show_tmdb_id`, `top_show_ref`, `top_show_title`, `top_show_poster`, `top_show_backdrop`, `top_genre` | TEXT NOT NULL DEFAULT '' |
| `top_show_title_id` | INTEGER NOT NULL DEFAULT 0 |
| `updated_at` | TEXT NOT NULL, `database.TimeLayout` |

Primary key `(user_id, month)`. File `migrations/fork/<next>_user_month_summaries.sql`, `<next>` the first free number.

### Key Components
- **`store_month_summaries.go`**: `StoredMonth(ctx, q, userID, month)` (exported for feature 10), `StoredMonths(ctx, q, userID)` for phase 007, `saveMonthSummary(ctx, tx, row)`, `deleteMonthSummary`, `monthEnded(month, loc, now)`.
- **`month_jobs.go`**: `StoreFinishedMonths(ctx)` goes through every person who is not removed and whose view is not limited. It calls `h.readMonths(ctx, userID, metadata.View{}, loc, time.Time{}, time.Time{})` of phase 002 once per person, so playback rows, doubles and lookups follow the month route exactly, and saves each finished month whose values differ from the row, in one short `Store.Write` per person. `KeepMonths(ctx)` does the same, then sets `sources_gone = 1` on the finished months that have plays now and deletes unmarked rows of months that have none. Never add up plays here a second way: a stored month from `ProfilePlays` alone would lose the exact days that clearing is about to erase. A limited view is one with an age limit (a member, as `accounts.KidMax` applies it) or hidden parts.
- **Loop**: `cmd/holyarrs/main.go` adds `optional(jobs.Loop{Name: "month_summaries", Label: "Month summaries", Every: 6 * time.Hour, Run: ...})`, beside the loops near line 685. It is a loop, not a queued job kind, so it needs no pool.
- **Hooks**: call `KeepMonths` after the permission checks and before the change, only when the change really erases. An error answers 500 and nothing is changed.
  - `clearPlayback` (`routes_playback.go:201`), before `resetPlayback(..., true)`.
  - `setPlaybackMonitoring` (`routes_playback.go:135`), when the server is monitored and `enabled` is false.
  - `edit` (`routes.go`, after `guardPlayback`), when the server is monitored and `in.MonitorPlayback` is false. This form turns monitoring off too (`service.go:200`).
  - `putWatchHistory` (`routes_watch.go:31`), when `enabled` is false and watch history is on.
  - `remove` (`routes.go:161`), before `Remove`. `RemoveKind` needs no hook: it runs only for a first-run link (`accounts/media_link.go:421`), before there is history.
- **Read rule** in `store_month.go`:
  1. Work the month out live under the caller's view.
  2. A limited view (as above) or a running month: answer it, touch no row. A running month is one that has not ended in the requested zone.
  3. A row with `sources_gone = 1` and more plays than the live month: answer its totals and summary with `source: "stored"`. `days` stay what the live read found.
  4. Otherwise answer live. With plays, save the row with `sources_gone = 0` after the read, in `Store.Write`. Without plays, delete an unmarked row.
- **Person delete**: `DELETE FROM user_month_summaries WHERE user_id = ?` in `removePersonRow`.
- **Code skill**: add the stored summary rule to `references/recipes/add-a-table-and-migration.md`. No recipe per feature (shared decision 76).
- **`allow.go`**: `"user_month_summaries": "mediaservers"`.
- **`DayPlays.svelte`**: with `monthSource` `stored` and a tile of 0 plays it shows `mediaservers.month.day.erased`, `The plays of this month were erased. Only its totals are kept.`, in place of `day.empty`. The day route stays as it is.
- **`month.svelte.ts`**: `source: 'plays' | 'stored'`. `wrappedHasData` of phase 004 already accepts `stored`.

### Data Contract
No new route or field besides `source: "stored"`. Permission, scope, part and Kid rule are those of the month route.

### Upstream Files and Release Conflict
Upstream files edited: `store_delete_person.go`, `delete_person_test.go`, `allow.go`, `main.go`, `routes_playback.go`, `routes_watch.go`, `routes.go`. Re-add the lines after a conflict, then run the Go tests, above all `TestKeepBeforeErase`. Never move a fork migration to `migrations/main`.

### Data Flow
Loop or hook, plays, months, rows. Request, live month, row only when its sources are gone.
### Mockups

Round `feature-09` of `016-build-loop/001-graph/loop.md`. Each proposal carries the phase `014/006`. Make each on phone and desktop, light and dark, with the design system, real parts of HolyArrs and made-up data. Start from the concept pictures and `context/holyarrs/`.

- Day view of a stored month whose plays were erased: the day says the plays were erased. Beside it, the normal empty day for comparison.
- Viewing activity and Wrapped of a stored month. Kid: no stored card.

Example screens (see the topic `spec.md`). What to take from each:

- `context/inspiration/phone/Apple Music - Replay - 02.webp`: a month that has no full numbers says so in one sentence.
- `context/inspiration/desktop/YouTube - Video analytics - 05.webp`: say in words what cannot be shown.
- `context/inspiration/desktop/SoundCloud - Deleting history - 02.webp`: the history is cleared, asked once.
- `context/inspiration/desktop/YouTube Music - Pausing watch history - 02.webp`: a dialog that says what stays when history stops.
- `context/inspiration/phone/Apple Podcasts - Saved - 02.webp`: empty day with icon and one sentence.
- `context/inspiration/phone/Tubi - Notifications - 02.webp`: empty state with one line.
- `context/inspiration/desktop/Prime Video - My stuff - 02.webp`: empty state that explains itself on desktop.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow `tasks.md`. Setup confirms the series and month read. Implementation adds table, store, loop, hooks, read rule and tests. Verification runs the Go, frontend and document checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Commands run from the root of the repository. Each exits 0.

- `go test ./app/backend/internal/core/database/... ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...` with a fixed `now`.
- `go test -tags structure ./app/backend/tools/structurecheck && go vet ./...`
- `make test`
- `npm --prefix app/frontend run test && npm --prefix app/frontend run e2e -- --project=month`
- `node design-system/scripts/check.mjs`
- `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .`
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `014/month-read-api`, `014/wrapped-card`, `006/fork-migration-series`.
- `accounts.ProfileFactsOf` from `013/profile-tables-cleanup` for the age limit of a person in the loop.
- No new Go module or npm package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: an old number shows while plays exist, a limited view reads a row, or an erase is blocked wrongly. Revert the phase commit. Do not delete an applied migration from existing databases. To drop the table there, add a later fork migration after a backup. Rows of erased months cannot be rebuilt once dropped.
<!-- /ANCHOR:rollback -->

---
