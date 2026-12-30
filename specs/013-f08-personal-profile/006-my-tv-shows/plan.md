---
title: "Implementation Plan: My TV shows on the profile"
description: "Add one read of the person's shows in mediaservers and library, then draw the My TV shows section on /profile with shared card parts."
trigger_phrases:
  - "my tv shows plan"
  - "profile shows grouping plan"
  - "phase 6 my tv shows plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 6: my-tv-shows

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, Svelte 5 with runes, TypeScript |
| **Framework** | HolyArrs modules `mediaservers`, `library` and the frontend `profile` module |
| **Storage** | No new storage |
| **Testing** | Go tests, Vitest, Playwright `profile`, phone audit |

### Overview
The server works out each show once: watched episodes from the one reader, aired episodes and files from the Library, and TMDB facts for a show outside it. The page only draws.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `ProfilePlays`, `ProfileTitle` and `ProfileDownload.svelte` exist

### Definition of Done
- [ ] All acceptance criteria met
- [ ] Go, frontend, phone audit, structure, design system and code skill checks exit 0
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Server-side grouping, thin Svelte view

### Key Components
- **`mediaservers/routes_my_shows.go`**: `func (h *Handlers) myShows` and `ShowsOf(ctx, userID, max, loc)`, registered beside the totals route before the vault return.
- **`library/myshows.go`**: `EpisodesOnServer(ctx, q, titleIDs)` returns the (season, episode) pairs that have a present file in the main Version, in one query per table set. Read `calendarState` at `library/calendar.go:150` first and use the same file rule.
- **`lib/profile/profile-shows.ts`**: types, `loadMyShows()` with the browser time zone, `nextWords(show)` and `serverWords(show)` as in the table below.
- **`lib/profile/ProfileShowCard.svelte`**: props `show`, `layout: 'row' | 'card'`. Poster, name, `watched/total`, bar, next words, server state. The whole row or card is one link to `/library/{title_id}`, else `detailPath('show', tmdb_id)`, else no link. `Download` (`ProfileDownload`) is a button beside the link, never inside it. The bar is a `ProgressBar` with the label `{watched} of {total} aired episodes watched`.
- **`lib/profile/ProfileShows.svelte`**: heading `My TV shows` with the number of all shows, up to 6 entries, rows in one card on desktop (the right column) and a scrolling card row under 768 pixels, which is a list that scrolls by touch and keyboard focus. It loads on mount; a reply that arrives after sign-out is dropped.

### Route

| Field | Value |
|-------|-------|
| Method and path | `GET /api/v1/my/shows` |
| Query | `tz` optional IANA name, default `UTC` |
| Permission, scope, part | `NeedSignedIn` (`accounts/scopes_my_shows.go`), `read`, `Media` (`core/parts/table_fork.go`), closed to plugins |
| Answer | `enabled`, `linked`, `shows[]` |
| Show fields | `tmdb_id`, `ref`, `title_id?`, `name`, `year?`, `poster?`, `group`, `watched`, `total`, `left`, `seasons` (aired seasons), `next?` `{season, episode, on_server, state}`, `upcoming?` `{season, episode, air_day}`, `on_server`, `last_watched_at` |
| Kid rule | Library shows through `AllowedTitleIDs`, others through the rating of the lookup, unknown is left out |

### Rules
1. Take show rows of `ProfilePlays` without `Hidden` and with season above 0. Group by show key. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and the zone of the query field `tz` as `loc`, and `title` as nil.
2. A Library show whose title is not removed reads episodes with `mediafiles.EpisodesOfTitle` and status with `mediafiles.LoadTitle`. Any other show reads both from `h.ProfileTitle`.
3. Aired: the air day is known and not after today in `tz`. Season 0 is left out. Plays match on the episode numbers of the play key; the answer shows alternate numbers when the episode has them.
4. `total` = aired episodes, `watched` = aired episodes with a play, `left` = `total - watched`.
5. `next`: first aired unwatched above the highest watched, else first aired unwatched. `next.on_server` comes from `EpisodesOnServer`. `next.state` is the main Version Slot state from `calendarState`, the field of `008/up-next-backend`, read in the same call.
6. `group`: a show whose key is in the dropped rows of the person is `dropped`, before any other rule. The keys come from `mediaservers.DroppedKeys(ctx, q, userID)`, which `008/dropped-and-rewatched-shows` exports (shared decision 127). Else `left > 0` is `in_progress`. Else `finished` when status is `ended` and no unaired episode exists, else `waiting`. `upcoming` is the first unaired episode by air day; `air_day` is empty when unknown. A running show with no listed future episode has no `upcoming`.
7. `on_server` of the show: true when the Library title has at least one episode file.
8. Order of `shows`: `in_progress` first, then `waiting` and `finished`, then `dropped`, each by `last_watched_at` newest first, ties by name. The section on `/profile` leaves `dropped` out, draws the first 6 of the rest and counts the rest. With only dropped shows the section keeps its heading with 0.

### Words per case

| Case | Next words | Server line |
|------|------------|-------------|
| `in_progress`, two or more aired seasons | `Next S2 E4 +26` on desktop, `S2 E4 +26` on a phone card | `On server` when `nextKind(next.state)` is `on_server`, the state word of `stateKey` when it is `getting`, else `Next episode not on server`. `nextKind` and `stateKey` come from `008/watch-page-list-view` through `lib/mediafiles/index.ts`, so there is one list of states |
| `in_progress`, one aired season | `Next E3 +2`, phone `E3 +2` | same |
| `left` is 1 | the same without `+n` | same |
| `waiting` with `air_day` | `S3 E1 airs today`, `S3 E1 airs tomorrow`, else `S5 E1 airs 25 Dec` | `On server` or `Not on the server` from `on_server` |
| `waiting` without `air_day` | `No date yet` | same |
| `finished` | `{watched} of {total} watched` | same |
| lookup failed (`total` 0) | no `watched/total`, no bar, no next words | `On server` or `Not on the server` |

On a phone card, when the server line would say `Next episode not on server` or `Not on the server`, a person who may add or ask gets `Download` in its place, as the picture shows. On a show outside the Library it opens the add or ask sheet (`ProfileDownload`). On a Library show it is a link to the title page, where the Download button of feature 2 stands, because an add sheet would only say the show is already there. A person who may neither add nor ask keeps the words. Desktop rows keep the words only, as the picture shows. A day is today or tomorrow in the zone of `tz`; other days use `date()` of `lib/core/format.ts` with day and short month, and the year when it is not this year.

Keys in `messages/en/profile.json`: `profile.shows.title` (`My TV shows`), `profile.shows.count` (`{count}`), `profile.shows.next` (`Next {code} +{n}`), `profile.shows.nextLast` (`Next {code}`), `profile.shows.left` (`{code} +{n}`), `profile.shows.code` (`S{season} E{episode}`), `profile.shows.codeOne` (`E{episode}`), `profile.shows.plain` (`{watched}/{total}`), `profile.shows.airsToday` (`{code} airs today`), `profile.shows.airsTomorrow` (`{code} airs tomorrow`), `profile.shows.airs` (`{code} airs {date}`), `profile.shows.noDate` (`No date yet`), `profile.shows.watched` (`{watched} of {total} watched`), `profile.shows.onServer` (`On server`), `profile.shows.nextMissing` (`Next episode not on server`), `profile.shows.notOnServer` (`Not on the server`), `profile.shows.bar` (`{watched} of {total} aired episodes watched`).

The route reads `ProfilePlays` once per call. Episode files of all Library shows come from one `EpisodesOnServer` call and `EpisodesOfTitle` runs once per show.

The desktop rows and phone cards follow the picture. Screens that shaped the choices: Fable (Library, lists with their counts) and Netflix (My list, poster row).

Upstream files edited: `mediaservers/routes.go`, `plugin_scopes.json`, `openapi.json`, `route-table.txt`, `docs/dev/api-routes.md`. Regenerate the last three after a release move.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/shows`. Why: it only reads.

### Mockups

Made before the build, in the live artifact of shared decision 132, with the design system, real parts of HolyArrs and made-up data. Each one in phone and desktop, light and dark. The concept pictures are the start.

- The My TV shows section on `/profile`: rows on desktop and a row of cards on phone.
- One card or row for each group: in progress, waiting, finished, and not on the server.
- States: loading, no show, watch history off, a long name, one season, `+n` at many and at none, and a Kid.

Example screens, what to take from each:

- `context/inspiration/phone/Hulu - My stuff - 01.webp`: how many are unwatched and what comes next.
- `context/inspiration/phone/HBO Max - My stuff - 04.webp`: poster, episode code and progress bar per row.
- `context/inspiration/phone/HBO Max - My Stuff (2) - 03.webp`: a new episode mark on a row.
- `context/inspiration/phone/Netflix - My list - 04.webp`: filters over a compact list.
- `context/inspiration/phone/Audible - Library - 01.webp`: progress and time left in words.
- `context/inspiration/phone/Letterboxd - Profile - 05.webp`: a shelf that fits under the profile header.
- `context/inspiration/desktop/Hulu - My stuff - 03.webp`: cards that say the next episode.
- `context/inspiration/desktop/HBO Max - My Stuff (2) - 06.webp`: next episode under the profile header.
- `context/inspiration/desktop/HBO Max - My stuff - 03.webp`: progress bar on the picture.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow `tasks.md`: route and tests first, then the frontend parts, then pictures, the general recipe and checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Go tests build a temporary database with own, imported and synced plays and a stub `ProfileTitle`. They cover the groups, specials, future and undated episodes, the time zone, alternate order, removed titles and a Kid. Vitest covers every row of the words table, `+n` at 27, 2 and 1 left, and the order. Playwright stubs `/my/shows` and checks rows on desktop, cards on a phone, `+n`, the one season form and the server states. Run all commands from the root of the repository.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `006/synced-join-and-dedupe`, `013/own-profile-first-cut`, `013/open-favourites-screen`.
- `008/dropped-and-rewatched-shows` and `007/aired-count-everywhere`.
- `008-f03-up-next/002-up-next-backend` adds the same Kid fields to `mediaservers`; add them only when absent.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Revert the phase commit. The route, the section and its words go. No table or stored data changes.
<!-- /ANCHOR:rollback -->

---
