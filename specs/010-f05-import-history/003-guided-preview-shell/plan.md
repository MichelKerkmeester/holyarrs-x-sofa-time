---
title: "Implementation Plan: Guided import page and preview counts"
description: "Build the /settings/import-history page as a new SvelteKit route over a new lib/historyimport module. Reuse the existing personal Simkl and Trakt sign-in routes and the phase 002 preview routes, add tests, and update the design-system page docs and code skill."
trigger_phrases:
  - "import history page plan"
  - "guided import preview plan"
  - "phase 3 guided preview shell plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 3: guided-preview-shell

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript and Svelte 5 in a SvelteKit app (`app/frontend/package.json`) |
| **Framework** | HolyArrs web app UI parts, `#lib/core/api.ts`, `#lib/core/i18n` |
| **Storage** | None. No table and no migration. |
| **Testing** | Vitest (`npm run test`), Playwright (`npm run e2e`, phone audit), Go parts and structure tests |

### Overview
Create the `/settings/import-history` page and a new `lib/historyimport/` module with `SourcePick.svelte`, `SignInStep.svelte`, `PreviewSummary.svelte`, `historyimport.ts`, `index.ts`, `historyimport.test.ts` and `historyimport.json`. The page calls the existing personal Simkl and Trakt sign-in routes, turns on the person's Bring in what I watch elsewhere switch after sign-in, and calls the phase 002 preview routes. Register the page in `settings.ts`, `structure-graph.ts`, `playwright.config.ts`, the phone-audit page list and `parts/table_fork.go`, then update the design-system page docs and code skill.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(npm --prefix app/frontend run check)` and `(npm --prefix app/frontend run lint)` exit 0
- [ ] `(npm --prefix app/frontend run test)` and `(npm --prefix app/frontend run build)` exit 0 from a path without spaces
- [ ] `(npm --prefix app/frontend run e2e -- --project=import-history)` exits 0
- [ ] `(node design-system/scripts/check.mjs)` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Guided multi-step page over a module boundary

### Key Components
- **`routes/settings/import-history/+page.svelte`**: Page shell. It reads the `step` and `source` query fields, loads `GET /my/simkl` and `GET /my/trakt` status, renders the matching step, polls `/check` during sign-in, calls `PUT /my/<source>` with `{"on": true}` at `signed_in`, shows the switch-on note, then calls the preview URL and shows watch-history-off, blocked and missing-key states. It imports only `#lib/historyimport/index.ts`, `#lib/core`, and `#lib/ui` parts.
- **`lib/historyimport/historyimport.ts`**: Types and pure helpers. Defines `ImportSource = 'simkl' | 'trakt'`, `ImportPreview`, `ImportPreviewCounts` (`watched_movies`, `watched_episodes`, `plantowatch`, `library_movies`, `library_shows`), `ImportPartPreview` (`available`, `count`, `library_matches`, `shows`, `movies`, `missing`, `names` for `movies`, `episodes`, `ratings`, `watchlist`, `lists`, `favourites`, `dropped`), `SourceStatus` (the union of `MySimkl` and `MyTrakt` from `#lib/accounts/index.ts`), `DeviceCode` (`SimklDevice`, the same shape as `TraktDevice`), `previewPath(source)`, `statusPath(source)`, `checkPath(source)`, `onPath(source)`, `turnOnHistory(source, signal)`, `parseStep(search)`, `countRows(preview)` and `stateWord(status, preview)`. `turnOnHistory(source, signal)` sends `PUT /api/v1/my/simkl` or `PUT /api/v1/my/trakt` with JSON `{"on": true}`. `ImportPreview` has `source`, `allowed`, `signed_in`, `account`, `watch_history_on`, `partial`, `counts` and `parts`. All counts use the exact field names from `../002-preview-api/plan.md`. Phase 008 extends `ImportSource` with `'sofa_time'`.
- **`lib/historyimport/SourcePick.svelte`**: Props `{ posters: string[], sources: Record<'simkl' | 'trakt', { account: string, ready: boolean }>, watch_history_on: boolean, onpick: (source: ImportSource) => void }`. Shows the poster header, title, line, `STEP 1 OF 2`, `Where to read it from`, the hint `Sign in to Simkl or Trakt.`, one radio card per source and the Continue button. On a phone the button is fixed to the bottom. It shows no Sofa Time card until phase `../008-sofa-time-file-picker/`, which adds `onpickfile`.
- **`lib/historyimport/SignInStep.svelte`**: Props `{ source: ImportSource, device: DeviceCode | null, busy: boolean, error: string, onstart: () => void, onclose: () => void }`. `#lib/ui/Sheet.svelte` with `placement="auto"`, a window on desktop and a bottom sheet on a phone. The link uses the address helpers of `lib/accounts/simkl.ts` and `trakt.ts`. A module may reach another only through its `index.ts` (`lib/core/structure.test.ts`), so `lib/accounts/index.ts` exports them as `simklActivateURL`, `simklActivateLabel`, `traktActivateURL` and `traktActivateLabel`, with the types `MySimkl`, `MyTrakt` and `SimklDevice`, so a wrong address is never opened. Copy uses `copyText` of `#lib/ui/clipboard.ts`, which also works on plain http. The polling follows `lib/accounts/SimklCard.svelte`: one `setTimeout` per `interval`, cleared on close and on destroy, and a lost request is tried again at the next tick. Shows title, close button, `Open {address} on any device and enter this code.` with the address from `device.verification_url`, the code, `Waiting for {source}.`, `Copy code`, which copies the code, and `Open {source}`, which opens the address in a new tab. `state: expired` shows `historyimport.codeExpired` and `Get a new code`, which calls `onstart` again. A start error shows the server's words through `serverWords` and `Try again`. It never renders a password field.
- **`lib/historyimport/PreviewSummary.svelte`**: Props `{ source: ImportSource, preview: ImportPreview | null, loading: boolean, error: string, onretry: () => void, onback: () => void }`. Shows `STEP 2 OF 2`, `Found on {source}`, the sentence about titles that are not on the server, one row per part (label, count, and `{n} on your server` when `library_matches` is above 0), `Lists` with the list names under it, and a partial note when `partial` is true. A part with `available:false` says `historyimport.partUnavailable`. `favourites` and `dropped` get no row when they are not available, which is so for Simkl and Trakt. Their rows and words come with `PreviewStep.svelte` of phase 006. While loading it shows `Skeleton` rows with `historyimport.checking`. When every count is 0 it shows `historyimport.nothingFound`. A `502` or a lost connection shows `LoadError` with Try again and a Back link. Phase 006 replaces this file with `PreviewStep.svelte` and deletes it.
- **`lib/historyimport/index.ts`**: Exports the three components, the types and the helper functions. Other modules and the page import only this file.
- **`lib/core/i18n/messages/en/historyimport.json`**: English keys with prefix `historyimport.`. The keys and their English texts are in the table below. `{source}` is `Simkl` or `Trakt`, which are names and get no key.
- **Backend `core/parts/table_fork.go`**: Add `screenOwners["/settings/import-history"] = Core` in the existing `init()` so `TestEveryScreenHasAPart` and screenshot coverage know the page owner.

### Data Flow
The person opens `/settings/import-history`. The settings layout checks `mayOpen` from `settings.ts` with `need: 'self'`. The page reads `GET /api/v1/my/simkl` and `GET /api/v1/my/trakt`, each with `allowed`, `client_id`, `signed_in`, `waiting`, `problem` and `on`, and `preview?account_only=true` for each source with `client_id`, signed in or not, because that answer also carries `watch_history_on`. A failed account read only leaves the name out. If `allowed` is false the page shows the not-allowed state. If `client_id` is false the card is disabled with the owner setup line. The preselected card is Simkl, or Trakt when only Trakt can be used. Continue on a source that is not signed in opens the sign-in sheet, calls `POST /my/<source>` and polls `/check` at the returned interval. On `signed_in`, or on Continue for a source that already is, it calls `PUT /my/<source>` with `{"on": true}` when the switch is off for this person, shows `historyimport.historyOn`, moves to `?step=preview&source=<source>`, moves focus to the step heading and calls `GET /my/<source>/preview`. When the PUT fails the page stays on step 1 with `historyimport.onFailed` and Try again, and never says the switch is on. A `?step=preview` load for a source that is not signed in goes to step 1. With `watch_history_on:false` the cards are disabled and `historyimport.watchOff` shows. For a person with `session.can('settings')` it is a link to `/settings/media-servers`. A `403` shows `historyimport.notAllowed`. No import run is started.

| Contract item | Value |
|---|---|
| Tables, columns and types | None. No table, column or migration changes. |
| Route methods, request fields and answer fields | No new HTTP route. The page uses existing `GET /api/v1/my/simkl` and `GET /api/v1/my/trakt` (no request body, answer has `allowed`, `client_id`, `signed_in`, `waiting`, `problem`, `on`), `POST /api/v1/my/simkl` and `POST /api/v1/my/trakt` (empty JSON body `{}`, answer `user_code`, `verification_url`, `expires_in`, `interval`), `POST /api/v1/my/simkl/check` and `POST /api/v1/my/trakt/check` (empty body `{}`, answer `state`, `status`), `PUT /api/v1/my/simkl` and `PUT /api/v1/my/trakt` (JSON body `{"on": true}`, answer `allowed`, `client_id`, `signed_in`, `waiting`, `problem`, `on`), and `GET /api/v1/my/simkl/preview` and `GET /api/v1/my/trakt/preview` (no body, answer `source`, `allowed`, `signed_in`, `account`, `watch_history_on`, `partial`, `counts`, `parts`). Page URL fields are `step` (`source`, `preview`) and `source` (`simkl`, `trakt`). |
| Permission, scope, part owner and Kid rule | Existing personal routes and the PUT calls need `NeedSignedIn`, preview routes need `NeedSignedIn` and read scope from phase 002. The new page section uses `need: 'self'`. Screen owner is `Core` in `parts/table_fork.go`. Kids, restricted accounts without `PermAsk` and plugins see `historyimport.notAllowed` from `allowed:false` or a `403` preview answer and get no sign-in controls. |
| Components and message files | `SourcePick.svelte`, `SignInStep.svelte`, `PreviewSummary.svelte` and helpers in `historyimport.ts`, exported by `index.ts`. One new message file `app/frontend/src/lib/core/i18n/messages/en/historyimport.json`. No other message file changes. |
| Upstream files edited | `app/frontend/src/lib/core/settings.ts`, `app/frontend/src/structure-graph.ts`, `app/frontend/playwright.config.ts` and `app/tests/whole-app/phone-audit.spec.ts`. `app/backend/internal/core/parts/table_fork.go`, the design-system folder and the skill folder are fork files. New page, module, messages and spec files are additive. |
| Conflict on a move to a newer release | `fork/repin.sh` rebases `sofa-time` onto the new tag with `git rebase --onto` (`fork/repin.sh:41`) and aborts on conflict (`fork/repin.sh:42-45`). New page, module, message and spec files do not conflict. For `settings.ts`, keep upstream section rows and add our `/settings/import-history` row with `need: 'self'` in the `profile` group. For `structure-graph.ts`, keep upstream `LAYER` and `ROUTES` entries and add `historyimport: 10` and the `/settings/import-history` regex. For `playwright.config.ts`, keep upstream projects and add the `import-history` project with dependency `setup`. For `phone-audit.spec.ts`, keep upstream pages and add `/settings/import-history` to the `pages` list. Rerun check, lint, test, build, e2e, phone audit, design system check and code skill citation check. |

Design and message rules:
- The header posters come from `GET /api/v1/titles?newest=24`, which a signed-in person already may read. Never load the whole Library for decoration. No posters, or a failed read, gives a plain header. The pictures are `alt=""`.
- Source cards are native `input type="radio"` rows in one `role="radiogroup"` named by `historyimport.where`, as `lib/migrate/ChooseStep.svelte` does. The whole card is the label. A disabled card says why in its own text.
- Desktop puts the two cards in one row. A phone stacks them and fixes the Continue button to the bottom, with the back button on top.
- `The list of found parts` and `Signed in as {name}` follow how Netflix (Transfer a profile) says what moves, and Hypelist (Importing a website) shows what was found before anything is saved.

| Key `historyimport.` | English |
|---|---|
| `title` | `Bring in your history` |
| `intro` | `Moving from Sofa Time? Bring in what you watched, so Up next starts where you left off.` |
| `nav.label` | `Bring in your history` |
| `nav.about` | `Watch history from Simkl or Trakt` |
| `crumbProfile` | `Profile` |
| `step` | `STEP {n} OF 2` |
| `where` | `Where to read it from` |
| `choose` | `Sign in to Simkl or Trakt.` |
| `simklDesc` | `Your own Simkl account.` |
| `traktDesc` | `The server owner sets up Trakt first. Then you sign in yourself.` |
| `traktDescShort` | `The server owner sets it up first.` |
| `recommended` | `Recommended` |
| `signedInAs` | `Signed in as {name}` |
| `missingKey` | `The server owner sets up {source} first.` |
| `continueWith` | `Continue with {source}` |
| `signInTitle` | `Sign in to {source}` |
| `codeHint` | `Open {address} on any device and enter this code.` |
| `codeLabel` | `Code {code}` |
| `waiting` | `Waiting for {source}.` |
| `copyCode` | `Copy code` |
| `copied` | `Code copied` |
| `copyFailed` | `Could not copy. Type the code instead.` |
| `openSource` | `Open {source}` |
| `close` | `Close` |
| `codeExpired` | `This code ran out.` |
| `newCode` | `Get a new code` |
| `historyOn` | `Bring in what I watch elsewhere is now on. HolyArrs keeps checking {source} for what you watch next.` |
| `onFailed` | `You are signed in, but the switch could not be turned on.` |
| `retry` | `Try again` |
| `back` | `Back` |
| `foundOn` | `Found on {source}` |
| `countToo` | `Titles that are not on your server count too.` |
| `checking` | `Reading your history from {source}.` |
| `watchedMovies` | `Movies watched` |
| `watchedEpisodes` | `Episodes watched` |
| `planToWatch` | `Watchlist` |
| `ratings` | `Ratings` |
| `lists` | `Lists` |
| `onServer` | `{n} on your server` |
| `partUnavailable` | `{source} does not give this for your account.` |
| `nothingFound` | `{source} has no history to bring in yet.` |
| `partial` | `Only part of your history could be counted.` |
| `watchOff` | `The server owner keeps watch history off, so nothing can be read. It is turned on in Settings › Media Servers.` |
| `notAllowed` | `This account cannot bring in history. Ask the server owner.` |
| `loadFailed` | `This page could not be loaded.` |
- The page uses existing `#lib/ui` parts (`PageHeader`, `SettingsCard`, `Button`, `LoadError`, `Words`) and existing tokens. It must render in light and dark, desktop and phone, and right-to-left without sideways scroll.
- Every label lives in `historyimport.json`. The file avoids the banned words in `app/backend/cmd/holyarrs/words_test.go` lines 14-15, including Activity, Discover, Collections and Series.
- Design-system files live in `design-system/` and the skill lives in `fork/sk-code--holyarrs/`. Both are fork folders without upstream files. Update the page entry, README, the four PNG files per page that the design system names and `pictures.json`, and the general page recipe and frontend references of the skill. The skill gets no recipe per feature (shared decision 76).
### Mockups

Make these before the build, on phone and desktop, light and dark. Use the design system, real parts of HolyArrs and made-up data. Start from the pictures of the concept page. The approved mockup is the picture that counts (shared decisions 41 and 132).

- Step 1: the source cards, signed in name, a card disabled for a missing key, owner switch off.
- Sign in sheet: code and link, waiting, expired code, failed switch-on with its message.
- Step 2: the counts per part, loading, load error.
- Not-allowed state for a Kid and a restricted account.

Example screens to learn from (examples only, see the topic `spec.md`):

- `context/inspiration/phone/Deezer - Transfer favorites - 02.webp`: source as large tiles with a step line.
- `context/inspiration/phone/Apple Music - Transfer music & playlists - 02.webp`: source rows and one line on what access means.
- `context/inspiration/phone/Spotify - Import musics - 02.webp`: what moves and one button.
- `context/inspiration/phone/Apple TV - Connect to Disney+ - 03.webp`: what is shared before you connect.
- `context/inspiration/phone/Tubi - Activate Tubi on TV - 04.webp`: a code with its error under the field.
- `context/inspiration/phone/Tubi - Activation code information - 02.webp`: help for a code in a sheet.
- `context/inspiration/phone/Plex - Enabling sync - 02.webp`: the message that a switch went on.
- `context/inspiration/desktop/Netflix - Transfer a profile - 05.webp`: what moves, said before the start.
- `context/inspiration/desktop/TIDAL - Transferring musics - 02.webp`: one outside service named with what follows.
- `context/inspiration/desktop/YouTube - Connecting to an app - 05.webp`: a connected state on the service row.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the missing page, module and message file. Implementation adds the module helpers, components, message file, page, registrations, tests and docs. Verification runs the frontend checks from a path without spaces, the Go checks, the design-system check and the code skill citation check.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run `(npm --prefix app/frontend run check)` and expect exit 0. Run `(npm --prefix app/frontend run lint)`, `(npm --prefix app/frontend run test)`, `(npm --prefix app/frontend run build)`, `(npm --prefix app/frontend run e2e -- --project=import-history)` and `(npm --prefix app/frontend run test:e2e:phone-audit)` and expect exit 0 from a clone path without spaces. The build runs `check-words`. Unit tests cover `onPath` and `turnOnHistory`. Browser tests assert the PUT with `{"on": true}` runs after sign-in and before the preview request and that the switch-on message appears. Run `(go test ./app/backend/internal/core/parts/...)` and `(go test -tags structure ./app/backend/tools/structurecheck)` and expect `ok`. Run `(node design-system/scripts/check.mjs)` and expect exit 0. Run `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` and expect exit 0. For the full Go suite use `make test` with its 25 minute limit.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Existing frontend packages in `app/frontend/package.json`, including SvelteKit, Svelte 5, Vitest, Playwright and `@axe-core/playwright`. No new package. Needs phase `../002-preview-api/`, skill phase `specs/001-holyarrs-code-skill/007-frontend-recipes/` and design-system phase `specs/002-holyarrs-design-system/012-page-docs-settings/`. Uses existing `#lib/ui`, `#lib/core/api.ts`, `#lib/core/i18n` and `#lib/core/session.svelte.ts`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the page breaks check, lint, build, structure tests, phone audit or accessibility, or a blocked account reaches sign-in controls. Revert the phase commit with `git revert <phase-commit-sha>`. This removes the page, module, message file, spec and screen owner and restores `settings.ts`, `structure-graph.ts`, `playwright.config.ts` and the phone-audit page list. The code skill files are in `fork/sk-code--holyarrs/` and revert with the same commit. No data needs cleanup because no import runs or rows exist. Rerun `npm --prefix app/frontend run test` and `go test -tags structure ./app/backend/tools/structurecheck`.
<!-- /ANCHOR:rollback -->

---
