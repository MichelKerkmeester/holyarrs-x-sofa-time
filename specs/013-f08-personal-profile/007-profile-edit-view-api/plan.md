---
title: "Implementation Plan: Profile settings, cover and other-person API"
description: "Three routes in mediafiles with functions wired for totals, days and scores."
trigger_phrases:
  - "profile edit view api plan"
  - "profile settings and cover routes plan"
  - "other person profile route plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 7: profile-edit-view-api

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, SQLite |
| **Framework** | `mediafiles` route handlers |
| **Storage** | Reads and writes `profile_settings` through `accounts`. No new table |
| **Testing** | Go handler tests |

### Overview
`mediafiles` owns the handlers because it owns favourites and titles. Parts that live in higher modules arrive as function fields.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] The stores and `TotalsOf`, `ProfilePlays`, `RatingsForProfile` exist

### Definition of Done
- [ ] All acceptance criteria met
- [ ] Go tests and the structure check exit 0
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Thin handlers over module stores

### Key Components
- **`mediafiles/routes_profile_view.go`**: `profileViewRoutes(m)`, `getProfileSettings`, `putProfileSettings`, `getProfileView`, `CoverOfSettings`. No SQL.
- **Function fields on `mediafiles.Handlers`**: `ProfileTotals(ctx, userID, max, before)`, `ProfileDays(ctx, userID, loc, before)`, `ProfileScores(ctx, userID)`, wired in `cmd/holyarrs/routes.go` from `mediaservers.TotalsOf`, `ProfilePlays` without hidden and imported rows and `requests.RatingsForProfile`. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. For the days this phase passes `from` as `time.Time{}`, the `before` time of the delay of a day as `to`, and the time zone of the viewer as `loc`, and `title` as nil.

### Routes

| Method and path | Permission | Scope | Part | Request | Answer | Kid rule |
|-----------------|------------|-------|------|---------|--------|----------|
| `GET /api/v1/my/profile-settings` | `NeedSignedIn` | read | Core | none | `favourites`, `shared_lists`, `totals`, `activity`, `scores`, `cover {kind,tmdb_id}` or null, `cover_url` or null, `cover_choices [{kind,tmdb_id,name,backdrop}]` | Own only. Choices keep the Kid limit |
| `PUT /api/v1/my/profile-settings` | `NeedSignedIn` | write | Core | the five booleans and `cover` | the same as `GET` | Own only. A Kid's profile is never shown to others |
| `GET /api/v1/users/{id}/profile` | `NeedSignedIn` | read | Core | `tz` optional | `id`, `name`, `avatar`, `cover`, `favourites?`, `shared_lists` boolean, `totals? {episodes,movies,shows,minutes}`, `days?` (array of `YYYY-MM-DD` in the zone of `tz`), `scores? [{kind,tmdb_id,name,season,score}]` | 404 for a Kid viewer or Kid target |

Rules:
0. `cover_choices` are built from `FavouritesOf`, filled by the same helper `GET /api/v1/my/favourites` of phase 004 uses for titles outside the Library, filtered like that route and cut to entries with a `tmdb_id` and a backdrop, newest favourite first, not paged. The switches and the cover are saved in one write, so a save is whole or not at all. Two tabs: the last save wins. A `{id}` that is not a positive number answers the same 404.
1. `name` is `ProfileFacts.DisplayName`, empty when unset. `Username` is never put in the answer. `avatar` is `ProfileFacts.AvatarURL`.
2. A target that is missing, removed, not active or a Kid answers 404, and so does a Kid viewer. Asking for your own id gives what others see.
3. `favourites` uses the item form of phase 004 and drops parts hidden from the viewer. `scores` does the same, newest `updated_at` first, and takes names from `TitleFacts`, at most 4 lookups at a time. A score with no name keeps an empty `name`.
4. `CoverOfSettings` returns the backdrop of the chosen favourite, else of the newest favourite with one, else nil. For another viewer with `favourites` off it returns nil. `GET /my/profile-settings` returns `cover` null only when the stored pair is no longer a favourite. `cover_url` is that title's backdrop, or null when none is known right now. `PUT` accepts the stored pair unchanged while it is a favourite and checks any other pair against `cover_choices`.
5. A bad `tz` answers 400.
6. The profile route sets `before` to now minus 24 hours. It passes it to totals and days, and leaves out scores with a later `updated_at` and favourites with a later `created_at`, also for the cover. This holds for the person's own id too (shared decision 81).

Upstream files edited: `mediafiles/routes.go`, `cmd/holyarrs/routes.go`, `plugin_scopes.json`, `openapi.json`, `route-table.txt`, `docs/dev/api-routes.md`. Regenerate generated files after a release move.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/profile-settings`, `GET /api/v1/users/{id}/profile`. Why: it only reads.
- `settings`: `PUT /api/v1/my/profile-settings`. Why: it changes a setting of the person, so Settings is meant here.

The path rules of `ai/mcpkeys/groups.go` would give another group for `GET /api/v1/users/{id}/profile`. Add one line for each of these to the `overrides` map in that file.

No mockup needed: this phase changes no screen.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow `tasks.md`: handlers and wiring, permission rows and generated files, tests, checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Handler tests run on a temporary database with stub functions. They cover each switch, the defaults, a bad body, a cover that is not a favourite, every 404 case, the cover rules, a removed favourite followed by a save, an empty display name, the day of delay and imported plays. Run from the root of the repository.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `013/profile-tables-cleanup`, `013/own-profile-first-cut`, `013/favourites-api-store`, `006/synced-join-and-dedupe`, `012/ratings-table-store`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Revert the single phase commit. The three routes go. Saved rows in `profile_settings` stay and are unused.
<!-- /ANCHOR:rollback -->

---
