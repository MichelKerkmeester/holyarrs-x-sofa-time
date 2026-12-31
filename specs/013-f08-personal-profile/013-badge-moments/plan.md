---
title: "Implementation Plan: Phase 13: badge-moments"
description: "Two small tables, date rules over the plays, a check route that tells each new thing once, a dialog and a switch."
trigger_phrases:
  - "badge moments plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 13: badge-moments

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go, Svelte 5 with runes, TypeScript |
| **Framework** | HolyArrs `mediaservers` and the frontend `profile` module |
| **Storage** | SQLite, one fork migration with two tables |
| **Testing** | Go tests, Playwright `profile` |

### Overview
The server dates each badge from the records, keeps what was reached and answers once what is new. The app asks after a save and when it opens, and shows one dialog.

More than 25 files. Build it in two commits: tables, dates and routes first, then the app.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phase 010 is built and `addPlay` and `ImportRunsForPerson` exist

### Definition of Done
- [ ] All acceptance criteria met
- [ ] Go, frontend, structure, design system and code skill checks exit 0
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Owner store, check once

### Tables

| Table | Column | Type and rule |
|-------|--------|---------------|
| `badge_awards` | `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `badge_awards` | `award` | TEXT NOT NULL, a badge id such as `movies.100`, or `level.12` |
| `badge_awards` | `reached_at` | TEXT NOT NULL DEFAULT '', empty when unknown |
| `badge_awards` | `created_at` | TEXT NOT NULL, `database.FormatTime` |
| `badge_awards` | key | PRIMARY KEY (`user_id`, `award`) |
| `level_settings` | `user_id` | INTEGER PRIMARY KEY REFERENCES `users(id)` ON DELETE CASCADE |
| `level_settings` | `enabled` | INTEGER NOT NULL DEFAULT 1 CHECK (`enabled IN (0,1)`) |
| `level_settings` | `counted_at` | TEXT NOT NULL DEFAULT '', empty before the first count |
| `level_settings` | `recount` | INTEGER NOT NULL DEFAULT 0 CHECK (`recount IN (0,1)`) |

The switch stands in its own table because shared decision 70 fixes the columns of `profile_settings`.

### Date rules (`level_dates.go`)

A time is unknown when it is empty, zero or before 1971-01-01.

1. For each family list the records that count, one per counted thing: the first play of each different episode or movie, of each show for `started`, every play after the first for `again`, the first play of each calendar month for `months` (UTC), the score time, the list `created_at`, the favourite `created_at`. For `finished` it is, per finished show, the latest of the first plays of its aired episodes.
2. Records with an unknown time go first, because they came from older history. The rest follow by time.
3. The date of a badge is the time of record number `goal`. When that record has an unknown time, the date is empty.
4. `hours` adds the running minutes of the plays in the same order and takes the play that passes the goal.
5. A level uses episodes and movies together with their points, in the same order.

A score that is changed later has a later time. The kept date does not change once stored.

### Keeping

- Level shown = the higher of the level now and the highest stored `level.N`. When the stored one is higher, the percent is 0.
- A badge is earned when its count reaches the goal or its row exists.
- `recount` = 1: the next check deletes the rows that the counts no longer reach, adds the others without telling and sets `recount` to 0.

### Routes

| Method and path | Permission, scope, part | Key group | Request | Answer |
|-----------------|------------------------|-----------|---------|--------|
| `GET /api/v1/my/level` (phase 010) | as before | `see` | none | adds `enabled` and `badges[].reached_on` (empty when unknown). With the switch off only `{"enabled": false}` |
| `POST /api/v1/my/level/check` | `NeedSignedIn`, `write`, `Media` | `control` | none | `{"news": null}` or `{"news": {"summary": false, "badges": [{"id","reached_on"}], "level": 12 or null, "count": 2}}` |
| `GET /api/v1/my/level/settings` | `NeedSignedIn`, `read`, `Media` | `see` | none | `{"enabled": true}` |
| `PUT /api/v1/my/level/settings` | `NeedSignedIn`, `write`, `Media` | `settings` | `{"enabled": false}` | the same as `GET`, 400 without the boolean |

All are closed to plugins and take no user id. A Kid uses them for the own account.

Check, in one write transaction:

1. Switch off, or a run of `ImportRunsForPerson(ctx, q, userID, 1)` is `queued` or `running` (field `h.ImportRunning`): answer no news and write nothing.
2. Count with phase 010, date with the rules above, and insert the missing rows. A row that exists is never updated.
3. `recount`: see Keeping. No news.
4. New rows are the news. `counted_at` empty, or more than three new rows, gives `summary` true with `count` the number of badges (on the first count all of them) and no list. Else the list. `level` is the highest new level row.
5. Set `counted_at`. A second call, also from another tab, finds nothing new.

Others: `ProfileLevel` of phase 010 answers nothing when the person turned levels off. It gives the higher of the delayed level and the highest `level.N` row whose `reached_at` and `created_at` are both older than 24 hours.

Import undo: `POST /api/v1/my/import/runs/{id}/undo` in `requests` calls `mediaservers.MarkRecount(ctx, store, userID)` after a successful undo.

### App

- **`lib/core/level-news.ts`**: `noteWatchSaved()` and `onWatchSaved(fn)`, a tiny list of callbacks with no imports. `addPlay` in `plays.ts` calls `noteWatchSaved` after a success.
- **`lib/profile/BadgeNews.svelte`**: mounted by `+layout.svelte` while signed in. It calls the check when it mounts, when the window becomes visible (at most once a minute), and 8 seconds after the last `noteWatchSaved`, which outlasts the Undo toast. Each new save restarts the wait. A save of a score or list is told at the next of these moments. It waits while a dialog is open or the theater plays.
- The message is a `Sheet` with `size="sm"` and `placement="center"`, phone and desktop. It shows the level sign or a `star`, the title, one line per item, `See badges` (a link to `/profile/badges`) and `Close`. The sign scales in once. The `prefers-reduced-motion` block at `app.css:445` removes dialog and transition motion, and the sign uses no other animation and no confetti.
- Dates on cards: `date()` of `lib/core/format.ts` with day, month and year, under the line. `Date unknown` when empty.
- Switch: a row in `ProfileEdit.svelte`, saved at once on change. A failed save puts it back with the toast `Couldn't save. Nothing changed.`
- Off: no card on `/profile`, `/profile/badges` shows `EmptyState` with the off words and a link to `/profile/edit`.

### Words

| Key | English |
|-----|---------|
| `profile.news.badgeTitle`, `profile.news.levelTitle` | `New badge`, `You reached level {n}` |
| `profile.news.summaryTitle` | `Your badges are counted` |
| `profile.news.summary` / `summaryOne` | `{count} badges so far, level {n}.` / `1 badge so far, level {n}.` |
| `profile.news.newBadges` | `{count} new badges` |
| `profile.news.see`, `profile.news.close` | `See badges`, `Close` |
| `profile.level.reached`, `profile.level.noDate` | `Reached {date}`, `Date unknown` |
| `profile.level.switch`, `profile.level.switchHint` | `Levels and badges`, `Show my level and badges. Turning this off deletes nothing.` |
| `profile.level.offTitle`, `profile.level.offText` | `Levels and badges are off`, `You can turn them on in Edit profile.` |

Screens that shaped the choices: Goodreads (Achievement detail, one badge with its reason and date), YouTube (View premium badges, one screen with one button) and Apple Music (Milestones, the date under each badge).

Upstream files edited: `allow.go`, `store_delete_person.go`, `cmd/holyarrs/routes.go`, `+layout.svelte`, `plugin_scopes.json`, `openapi.json`, `route-table.txt`, `api-routes.md`, `route-groups.txt`. `plays.ts`, `routes_my_import.go` and `ProfileEdit.svelte` are fork files of other phases.

### Mockups

Made before the build, in the live artifact of shared decision 132, with the design system, real parts of HolyArrs and made-up data. Each one in phone and desktop, light and dark. The concept pictures are the start.

- The message for one new badge, a new level and a summary after an import, phone and desktop.
- Dates on `/profile/badges` and the level card, and the `Levels and badges` switch on Edit profile.
- States: one new thing, many at once, date unknown, switched off, and reduced motion.

Example screens, what to take from each:

- `context/inspiration/phone/YouTube - View premium badges - 02.webp`: one badge told on its own with OK.
- `context/inspiration/phone/Goodreads - Achievement detail - 02.webp`: the date a badge was collected.
- `context/inspiration/phone/Apple Music - Milestones - 01.webp`: reached dates on the cards.
- `context/inspiration/phone/Apple Music - Milestones - 02.webp`: a dated grid.
- `context/inspiration/phone/Audible - Badge collection - 05.webp`: a small dialog over the grid.
- `context/inspiration/phone/Spotify - Sharing listening activity - 02.webp`: a switch with one explaining line.
- `context/inspiration/desktop/Apple Music - Milestone detail - 03.webp`: one badge with the day it was reached.
- `context/inspiration/desktop/Apple Music - Replay monthly - 04.webp`: dated badges inside a page.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`: tables, dates and routes, then the app, then the checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Go tests use a temporary database with own, synced, imported and undated plays. `level.spec.ts` stubs the three routes and uses the Playwright clock for the eight seconds, reduced motion for the dialog and both widths.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `013/level-and-badges`, `013/edit-profile-screen`, `006/episode-tick`, `010/import-run-ledger`, `010/confirmed-import-job`.
- `005/fork-feature-commands`: the HolyArrs CLI is groundwork and is built first (shared decision 117).
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Revert the phase commits. The two tables stay unused. Do not remove an applied migration file from a database that ran it: restore the backup, or add a later migration that drops `badge_awards` and `level_settings`.
<!-- /ANCHOR:rollback -->

---
