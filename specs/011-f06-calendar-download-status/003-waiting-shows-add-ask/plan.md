---
title: "Implementation Plan: Waiting shows get Add or Ask, never Search"
description: "Guard waiting show rows out of Calendar search paths and give them one Add or Ask link to the existing show page, with unit and Playwright proof and docs in the same change."
trigger_phrases:
  - "waiting shows add ask plan"
  - "calendar waiting show path plan"
  - "phase 3 waiting shows add ask plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 3: waiting-shows-add-ask

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript 6 and Svelte 5 in the HolyArrs web app, with Go backend read only |
| **Framework** | SvelteKit web app with Vitest and Playwright |
| **Storage** | None. No table, column or migration changes. |
| **Testing** | Vitest, Playwright project `calendarstatus`, Go discover tests, Svelte check, ESLint and design system checks |

### Overview
Extend the status helper from phase 002 to identify waiting shows and choose one Add or Ask link. Guard `canSearch`, `missingToSearch` and the details sheet, and through them the week batch, so no waiting show reaches `/titles/0/search`. Prove the work with unit cases, a Playwright waiting fixture, Go discover tests and the design system and skill checks.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `test -f app/frontend/src/lib/discover/calendar-status.ts && test -f app/frontend/src/lib/discover/CalStatus.svelte && test -f app/frontend/src/lib/discover/calendar-status.test.ts && echo ok` prints `ok`.
- [ ] `rg -n "export function canSearch|export function missingToSearch" app/frontend/src/lib/discover/calendar.ts` prints two lines.
- [ ] `rg -n "const wanted|/titles/\\$\\{x.title_id\\}/search" app/frontend/src/lib/discover/CalWindow.svelte` finds both lines.
- [ ] `rg -n "waitingShowCap|TitleID" app/backend/internal/discover/calendar_waiting.go app/backend/internal/library/calendar.go` finds the cap and the `TitleID` field.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(npm --prefix app/frontend run test -- calendar-status calendar)` exits 0.
- [ ] `(npm --prefix app/frontend run check)` exits 0.
- [ ] `(npm --prefix app/frontend run lint)` exits 0.
- [ ] `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` exits 0.
- [ ] `(go test ./app/backend/internal/discover ./app/backend/cmd/holyarrs)` exits 0.
- [ ] `(node design-system/scripts/check.mjs)` exits 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Component with pure helper

### Key Components
- **`calendar-status.ts`**: Adds `isWaitingShow(e)` for an episode with `!e.title_id` and a `tmdb` string, and `waitingAction(e, canManage, canAsk)` returning `'add'`, `'ask'` or `null`. `statusKey` returns `notInLibrary` for a waiting show. `actionEntries` and `keepEntries` stay empty for it, and the phase 002 rule already asks for `title_id > 0`.
- **`CalStatus.svelte`**: For a waiting show renders the status word and one `Button` with `href={to(entryHref(lead))}`, which is `/title/show/<tmdb>`, and an `aria-label` that names the show. It takes the place of the action buttons in every variant and keeps their z-index above `.hit`. It never renders Download, Keep or Search.
- **`calendar.ts`**: `canSearch` returns false when `!e.title_id`. `missingToSearch` skips entries without a real `title_id`. `entryHref` already returns `/title/show/<tmdb>` for a row with no `title_id` and a `tmdb` at `calendar.ts:78-81`.
- **`CalWindow.svelte`**: Uses `canSearch` for `wanted`, skips zero `title_id` in its search loop and hides Search now for waiting rows. For a waiting row the footer shows the same single Add or Ask link.
- **`+page.svelte`**: No edit. `missingInWeek` is `missingToSearch(...)`, so the guard there covers the Search missing button and its count.
- **`index.ts`**: Exports `isWaitingShow` and `waitingAction`.

### Data Flow
`waitingEpisodes` in `discover/calendar_waiting.go:65-154` builds a `CalendarEntry` with name, TMDB id, artwork, season, episode and air date. It leaves `TitleID` at zero, and `library.CalendarEntry` sends `title_id` with no `omitempty` at `library/calendar.go:19`. The frontend filters the row with `entryDay` and `followsOk` as today. `CalStatus` sees `isWaitingShow` true, shows `Not in the Library yet`, and renders Add for a manager, Ask for a person with ask permission, or no link. The Add and Ask actions themselves stay on the existing title page.

### Data and API Contract

| Contract item | Exact value for this phase |
|---|---|
| Tables | None. Waiting shows already come from `tmdb_follows` and `titles`. |
| Table columns and types | None. No SQL file is opened for edit. |
| Route methods | No route is added or changed. Calendar uses existing `GET /api/v1/calendar`. The link opens the existing page route `/title/[kind]/[tmdb]`. The existing show page uses `POST /api/v1/shows` for Add and `POST /api/v1/asks` for Ask. |
| Request and answer fields | `POST /api/v1/shows` takes `{"id":"tmdb:<number>"}` plus optional `library_folder_id`, `pick_rules_id`, `keep_up_to_date`, `seasons`, `new_seasons`, `episode_order`, `details_source`, `search_on_add`, `season_numbers`, `more_versions`, `tags` and `follow`. Answer 201 `{"title":TitleView,"job_id":integer}`. `POST /api/v1/asks` takes `{"kind":"show","id":"tmdb:<number>"}` plus optional `seasons` int array, `episodes`, `future_only` bool, `follow` bool, `four_k` bool and `quality` string. Answer 201 `{"ask":AskView,"joined":bool,"already":bool}`, or 200 when joined or already asked. In-Library refusal is 409 `{"error","title_id","ready","server?"}`. `GET /api/v1/calendar` still answers `{"from","to","titles","dates":CalendarEntry[],"my_follows","people","library_empty","personal?"}` and a waiting row has `title_id` 0, no `item_id`, no `state` and a `tmdb` string. |
| Permission | `POST /api/v1/shows` needs `PermManageLibrary` at `accounts/scopes.go:385`. `POST /api/v1/asks` needs `PermAsk` at `accounts/scopes.go:297`. `GET /api/v1/calendar` needs `NeedSignedIn` at `accounts/scopes.go:473`. The title page Add is behind `session.can('manage_library')` and its Ask is behind `session.can('ask') && !manage` at `TitlePage.svelte:157`. No permission row changes. |
| Scope | `POST /api/v1/shows` and `POST /api/v1/asks` need `write` by the default method rule in `accounts/scope_routes.go`. `GET /api/v1/calendar` needs `read` because it is in `ReadRoutes` at `accounts/scope_routes.go:312`. No scope row changes. |
| Part owner | `GET /api/v1/calendar` is owned by `Media` at `core/parts/table.go:536`. `POST /api/v1/shows` is owned by `shows` at `table.go:711`. `POST /api/v1/asks` is owned by `wishlist` at `table.go:766`. No part ownership changes. |
| Kid rule | A Kid may hold `PermAsk` but `kidLimit` refuses `PermManageLibrary` at `accounts/users.go:98-122`. The Calendar hides Add with `canManageCalendar` and shows Ask only when `session.can('ask')` is true. The backend hides waiting shows above the Kid rating in `discover/calendar.go:113-130` and at `discover/calendar_waiting.go:105` in `waitingEpisodes` (`discover/calendar_waiting.go:65-154`). The existing title page and `PermAsk` remain the server gate. |
| Component names | `CalStatus`, `CalWindow`, `CalListRows`, `CalTile`, `Button` with `variant="secondary"` for the link and `Icon` names `plus` for Add and `wish` for Ask. `entryHref` and `to` build the `/title/show/<tmdb>` address. |
| Message files | `app/frontend/src/lib/core/i18n/messages/en/discover.json` adds `discover.calendarStatus.add` (`Add`), `ask` (`Ask`), `addNamed` (`Add {name}`) and `askNamed` (`Ask for {name}`). The status word reuses `discover.calendarStatus.notInLibrary` from phase 002. |

### Waiting Show Rules
- `isWaitingShow` is true only for `kind === 'episode'`, a falsy `title_id` and a non-empty `tmdb`.
- `waitingAction` returns `'add'` when `canManageCalendar` is true, else `'ask'` when `session.can('ask')` is true, else `null`.
- A manager who also has ask permission gets Add only, matching the title page.
- A Kid with `max_rating` never gets Add or Download. A Kid may get Ask only when `session.can('ask')` is true.
- The Add or Ask link is a plain link to the existing show page. The Calendar sends no `POST /api/v1/shows` and no `POST /api/v1/asks` itself.
- A removed Library show that a person still follows in `tmdb_follows` comes back as a waiting row with `title_id` 0, so it gets the same link and no Download.
- The upstream cap of 30 waiting shows in `discover/calendar_waiting.go:57-59` stays unchanged and recorded as a known limit.
- No button shows for a member without ask permission. Only the words `Not in the Library yet` show.

### Upstream Files and Release Conflict
- Upstream files edited: `calendar.ts`, `index.ts`, `CalWindow.svelte`, `app/frontend/src/lib/discover/calendar.test.ts` and `app/frontend/src/lib/core/i18n/messages/en/discover.json`. Files of this feature edited again: `calendar-status.ts`, `calendar-status.test.ts`, `CalStatus.svelte` and `app/tests/discover/calendar-status.spec.ts`.
- Fork-owned docs changed: `design-system/pages/calendar/README.md`, `design-system/pages/calendar/screenshots/`, `design-system/pictures.json` and `references/frontend/routes-and-guards.md`.
- How a move to a newer release is solved: `fork/repin.sh` aborts and restores everything on conflict and lists the files both sides changed. Resolve on the `sofa-time` branch with `git rebase --onto <new> <old> sofa-time`. Keep upstream changes to `CalWindow.svelte`, `calendar.ts` and the waiting row code. Re-apply only the small helper and guard edits. Keep `isWaitingShow` and `waitingAction` in `calendar-status.ts` so the logic is easy to move. Never hand-merge generated snapshots. After each move run the full checks from `AGENTS.md`, including `go test ./app/backend/internal/discover`, the web build, the `calendarstatus` and `calendartoday` projects, the phone audit, the banned-word test, the design system check, and the citation checker of the code skill. Recapture the Calendar waiting row pictures.

### Mockups

Made before the build, in the live artifact of shared decision 132, with the design system, real parts of HolyArrs and made-up data. Each one in phone and desktop, light and dark. The concept pictures are the start.

- A waiting show as a List row and a Cards tile, phone and desktop, with Add, with Ask and with words only.
- The details sheet of a waiting show, phone and desktop.
- States: past and coming episode, several episodes on one row, manager, member who may ask, member who may not, and Kid.

Example screens, what to take from each:

- `context/inspiration/phone/Netflix - Setting a reminder - 01.webp`: one button that stands where the play button would.
- `context/inspiration/phone/Netflix - Show detail (Coming soon) - 02.webp`: a coming title says its date and offers only what works.
- `context/inspiration/phone/Spotify - View upcoming artist events - 02.webp`: a small add button per dated row.
- `context/inspiration/phone/YouTube TV - Event options - 02.webp`: a short sheet with the add action first.
- `context/inspiration/phone/Spotify - Saved events - 02.webp`: an add row in a list by date.
- `context/inspiration/phone/Netflix - Coming soon - 01.webp`: the words for a title that is not there yet.
- `context/inspiration/desktop/Paramount+ - Turning on a reminder - 01.webp`: a quiet secondary action next to the main one.
- `context/inspiration/desktop/Netflix - Enabling a reminder - 03.webp`: an action on a tile with a short label.
- `context/inspiration/desktop/HBO Max - Coming soon - 02.webp`: coming titles without a play action.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the waiting row shape and current search paths. Implementation adds the helper, guards and links, updates messages and tests, and updates the design system and code skill in one task. Verification runs unit, Playwright, Go, build, lint and design system checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the root of the repository. Use a clone path without spaces for the web build.

| Command | Expected result |
|---|---|
| `(npm --prefix app/frontend run test -- calendar-status calendar)` | Exits 0 with waiting cases in `calendar-status.test.ts` and `calendar.test.ts`. |
| `(npm --prefix app/frontend run check)` | Exits 0. |
| `(npm --prefix app/frontend run lint)` | Exits 0. |
| `(npm --prefix app/frontend run build)` | Exits 0. |
| `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` | Exits 0. The waiting fixture sees no Search button, no request to `/titles/0/search` and a link to `/title/show/<tmdb>`. |
| `(npm --prefix app/frontend run e2e -- --project=calendartoday)` | Exits 0. |
| `(npm --prefix app/frontend run test:e2e:phone-audit)` | Exits 0. |
| `(go test ./app/backend/internal/discover)` | Exits 0, including `TestCalendarListsFollowedShowNotInLibrary`. |
| `(go test ./app/backend/cmd/holyarrs)` | Exits 0, covering banned words. |
| `(node design-system/scripts/check.mjs)` | Exits 0. |
| `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` | Exits 0. |

The wait fixture has one followed show not in the Library with one episode and a TMDB id. The browser test covers a manager, a member with ask, a member without ask and a Kid. It asserts that no search request goes out and that the Add or Ask link points at `/title/show/<tmdb>`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/011-f06-calendar-download-status/002-calendar-status-actions/` for the status helper, `CalStatus.svelte`, `canManageCalendar` and the `calendarstatus` Playwright project.
- `specs/001-holyarrs-code-skill/004-frontend-references/` for the routes and guards reference.
- `specs/002-holyarrs-design-system/011-page-docs-main/` and `specs/002-holyarrs-design-system/005-capture-screenshots/` for the Calendar page README, pictures and capture script.
- `specs/011-f06-calendar-download-status/001-research-calendar-download-status/` for the checked waiting show facts.
- Tools: `node`, `npm`, `go`, `rg`, `bash` and `python3`. No new package, table, route or migration.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a waiting show still posts a search, a member sees an Add or Ask link that fails, or a check in `tasks.md` cannot pass. Revert the phase commit or commits with `git revert <commit>`. No table, route or stored data changes, so no data rollback is needed. Those reverts restore the design system docs and code skill.
<!-- /ANCHOR:rollback -->

---
