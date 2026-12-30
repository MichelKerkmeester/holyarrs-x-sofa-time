---
title: "Implementation Plan: Phase 5: Save and share image"
description: "Render the Wrapped card to a 1080 by 1350 PNG in the browser from a whitelisted summary model, add Save image and conditional Share image buttons, and prove the image holds no server name, host or origin."
trigger_phrases:
  - "save and share image plan"
  - "wrapped card png canvas export"
  - "phase 5 save and share image plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 5: Save and share image

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript 6 and Svelte 5 runes in `app/frontend/src/lib/mediaservers/`, browser Canvas 2D and Blob APIs, English message JSON |
| **Framework** | SvelteKit 3 with Vite 8, shared `Button` part, i18n `t` and `pluralKey` |
| **Storage** | None. The image is built in memory from the month answer and never uploaded. |
| **Testing** | Vitest in node for `wrapped-image.test.ts`, Playwright `month` project for `/profile/viewing`, axe, phone and right to left checks, design-system `check.mjs` and the skill citation check |

### Overview
Add `wrapped-image.ts` to turn the month summary into a whitelisted model, draw it on a 1080 by 1350 canvas and encode a PNG. Add `WrappedActions.svelte` with Save image and conditional Share image buttons and put it in the actions place of the Wrapped view. Prove the work with node tests for the model, filename, share check and drawing, and with Playwright download and share checks, then update the design-system Viewing activity page and the code skill reference.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `ls app/frontend/src/lib/mediaservers/WrappedCard.svelte app/frontend/src/lib/mediaservers/ViewingActivity.svelte app/tests/mediaservers/month.spec.ts` lists three files.
- [ ] `test -s app/frontend/src/lib/core/i18n/messages/en/mediaservers.json && echo present` prints `present`.
- [ ] `ls app/frontend/src/lib/mediaservers/wrapped-image.ts 2>&1` prints `No such file or directory`.
- [ ] `pwd | grep -c ' ' | tr -d ' '` prints `0` so the web build runs on a path without spaces.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `npm --prefix app/frontend run test` exits 0.
- [ ] `npm --prefix app/frontend run check` exits 0.
- [ ] `npm --prefix app/frontend run lint` exits 0.
- [ ] `npm --prefix app/frontend run build` exits 0 on a path without spaces.
- [ ] `npm --prefix app/frontend run e2e -- --project=month` exits 0.
- [ ] `node design-system/scripts/check.mjs` exits 0.
- [ ] `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and prints `citations: ok`.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Whitelist model, browser canvas export

### Key Components
- **Shaped by**: the TIDAL and Spotify share screens (the exact card, with the product mark, is what gets sent), the YouTube channel sharing flow (a short message after a save) and the YouTube Music share sheet (Save image stands beside sharing). The colour and format choosers of those apps are left out.
- **`wrapped-image.ts`**: new pure module in `app/frontend/src/lib/mediaservers/`. It exports `WrappedImageSource`, `WrappedImageSummary`, `WrappedImageModel`, `WrappedImageLabels`, `WrappedImagePalette`, `toWrappedImageModel`, `wrappedFilename`, `supportsFileShare`, `drawWrappedImage` and `renderWrappedPng`.
  - `WrappedImageSource` has `period: string`, `whose: string`, `heading: string`, `summary: MonthSummary | null` and `estimated: boolean`.
  - `WrappedImageModel` has those strings, `episodes`, `movies`, `aboutHours`, `estimated`, `topShow: { title, plays, poster } | null`, `backdrop`, `busiestDay` and `topGenre`.
  - `WrappedImageLabels` holds every drawn line, already formatted: mark word, `whose`, `heading`, the number lines, "Most watched", show name and "{n} episodes", "Busiest day" and date, "Top genre" and genre.
  - `WrappedImagePalette` has `background`, `surface`, `text`, `muted`, `accent` and the four `--logo-*` colours of the mark.
  - `toWrappedImageModel(source)` returns null when `source.summary` is null. It copies only these fields and never spreads the source.
  - `wrappedFilename(period)` returns `wrapped-YYYY-MM.png` or `wrapped-YYYY.png` for a month or a year, `wrapped.png` otherwise.
  - `supportsFileShare(nav)` returns false when `nav`, `nav.share` or `nav.canShare` is missing. It calls `nav.canShare({ files: [new File([''], 'wrapped.png', { type: 'image/png' })] })` in a try block and returns true only when the answer is true. A throw returns false.
  - `drawWrappedImage(ctx, model, labels, palette, pictures, size)` draws the card: backdrop under a gradient, the mark from the SVG paths of `lib/ui/BrandMark.svelte` with `Path2D`, the lines, three tiles and the poster. It cuts long lines with an ellipsis. A missing picture leaves a plain ground. It draws no server name, host or origin. It takes `direction` (`ltr` or `rtl`), sets `ctx.direction`, aligns text to the start and mirrors the horizontal positions in right to left. The font family comes from the computed style of the card. Layout on 1080 by 1350 with a 72 px edge, top to bottom: mark and "Wrapped"; the name line; the month at about 96 px; three numbers in three equal columns; one full-width tile with the poster (2:3, 180 px wide), "Most watched", name and count; two equal tiles for busiest day and top genre; and, when `estimated`, "Hours are estimated." at the foot. A missing fact drops its tile and the others keep their places.
  - `renderWrappedPng(model, labels, palette, options?)` creates a 1080 by 1350 canvas through `options.createCanvas` or `document.createElement('canvas')`, awaits `document.fonts.ready`, calls `drawWrappedImage`, calls `canvas.toBlob(callback, 'image/png')` and resolves with the blob. It rejects when the context is missing or `toBlob` returns null.
- **`WrappedActions.svelte`**: props `{ source: WrappedImageSource }`. On mount it loads poster and backdrop from `sized(...)` addresses of the app itself (one that does not start with the app's own path is not loaded; a failed load is `null`), builds labels and palette, renders the PNG once and keeps the blob, and checks `supportsFileShare(navigator)`. Until the blob is ready both buttons are `busy`. It renders Share image (`data-testid="wrapped-share"`, only when supported), Save image (`data-testid="wrapped-save"`) and the footer line. Save downloads the kept blob through a temporary link, revokes the object URL after the click and shows the toast `saved`. Share calls `navigator.share` with a PNG `File` of the kept blob, with no `await` before it, and ignores `AbortError`. Other failures show a `role="alert"` line. A failed render shows `saveFailed` with the buttons on: a press renders again. Closing the view drops the result of a render still running. Null summary renders nothing.
- **`index.ts`**: add `export { default as WrappedActions } from './WrappedActions.svelte';` and `export { toWrappedImageModel, wrappedFilename, supportsFileShare } from './wrapped-image.ts';` plus a type export for `WrappedImageModel`, `WrappedImageSource`, `WrappedImageSummary` and `WrappedImageLabels`.
- **`ViewingActivity.svelte`**: passes `WrappedActions` into the `actions` Snippet of `WrappedCard` with the shown period, heading, name line, summary and estimate flag.
- **`messages/en/mediaservers.json`**: add `mediaservers.month.wrapped.actions.share` (`Share image`), `.save` (`Save image`), `.saved` (`Image saved`), `.shareFailed` (`Could not share the image. Save it instead.`), `.saveFailed` (`Could not make the image. Try again.`) and `.nameOff` (`Your server\u2019s name stays off the image.`). The image lines reuse the keys of phase 004.
- **`app/tests/mediaservers/month.spec.ts`**: extend the existing Playwright `month` project spec with a Save download test and a Share availability test. Do not add a new Playwright project. The `month` project is created in `specs/014-f09-activity-and-wrapped/003-your-month-screen/`.
- **`design-system/pages/viewing-activity/README.md`, `design-system/pages/viewing-activity/screenshots/`, `design-system/pictures.json`**: document the Save and Share controls, the image rule and the privacy rule. Recapture the Viewing activity page pictures after the buttons appear and update the picture hashes.
- **`fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md`**: add the canvas export rule: a whitelist model, `wrapped-image.ts` and `WrappedActions.svelte` as the example, message keys, test commands and the design-system update rule. No recipe per feature (shared decision 76).

### Data Contract

Tables: none. Table columns and types: none. This phase defines no table from `specs/context/decisions/shared-decisions.md`.

Route methods: no new route and no route method change.

Existing route read: `GET /api/v1/my/month?month=YYYY-MM&tz=<IANA>` from `specs/014-f09-activity-and-wrapped/002-month-read-api/`.

| Item | Value |
|------|-------|
| Request fields | `month` and `tz` query values only. No `user_id` and no body. |
| Answer fields used | `summary.*` with `top_show.poster`, `top_show.backdrop` and `top_genre`, and `totals.estimated`. |
| Answer fields dropped | `days`, `timezone`, `source` and every key and id. |
| Permission | `NeedSignedIn`, unchanged from `002-month-read-api`. |
| Scope | read, unchanged from `002-month-read-api`. |
| Part owner | `Media`, unchanged from `002-month-read-api`. |
| Kid rule | Unchanged from `002-month-read-api`. The month read filters plays through `accounts.KidMax(r)` and `View.Allows(kind, rating)` before the summary is built. The image contains only that filtered summary. |
| Image file | PNG, 1080 by 1350 pixels, named `wrapped-YYYY-MM.png` or `wrapped.png`, built in the browser and never uploaded. |
| Image content | The card of the pictures. No server name, host or origin. |

### Upstream Files and Release Conflict
Upstream files edited in this phase:
- `app/frontend/src/lib/mediaservers/index.ts`, to add the two export lines.
- `app/frontend/src/lib/core/i18n/messages/en/mediaservers.json`, to add the namespaced key group.

Fork-created files edited from earlier fork phases: `app/frontend/src/lib/mediaservers/ViewingActivity.svelte`, `app/tests/mediaservers/month.spec.ts`, `design-system/pages/viewing-activity/README.md`, `design-system/pages/viewing-activity/screenshots/`, `design-system/pictures.json` and `fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md`. New files are `wrapped-image.ts`, `wrapped-image.test.ts` and `WrappedActions.svelte`.

On a move to a newer release, upstream may add lines to `index.ts` or keys to `mediaservers.json`. Resolve by taking the upstream file whole and re-adding our two export lines and our `mediaservers.month.wrapped.actions.*` keys. Then run `npm --prefix app/frontend run check`, `npm --prefix app/frontend run test`, `npm --prefix app/frontend run build`, `npm --prefix app/frontend run e2e -- --project=month`, `node design-system/scripts/check.mjs` and the skill citation check. The new module, component, tests and design-system docs are not touched by upstream.

### Data Flow
The Viewing activity page loads `GET /api/v1/my/month`. `WrappedActions.svelte` receives the selected month and the card summary. On mount it calls `toWrappedImageModel` to copy only whitelisted fields, builds localized labels from that model, reads the token palette from computed styles, calls `renderWrappedPng` and gets a 1080 by 1350 PNG blob, all when the view opens. Save downloads the blob under `wrappedFilename(month)`. Share passes a PNG `File` to `navigator.share` only when `supportsFileShare(navigator)` is true. Nothing leaves the browser except the share action the person triggers.
### Mockups

Round `feature-09` of `016-build-loop/001-graph/loop.md`. Each proposal carries the phase `014/005`. Make each on phone and desktop, light and dark, with the design system, real parts of HolyArrs and made-up data. Start from the concept pictures and `context/holyarrs/`.

- Wrapped view with "Share image" and "Save image" and the server name line. States: share offered, only save, working, failed.
- The saved PNG itself: filled, long name and long title, right to left, a show without artwork.

Example screens (see the topic `spec.md`). What to take from each:

- `context/inspiration/phone/Spotify - 2025 Wrapped - 24.webp`: a card with art and totals that is ready to share.
- `context/inspiration/phone/TIDAL - Sharing most streamed artists - 02.webp`: preview of the finished card with one share button.
- `context/inspiration/phone/Spotify - Share lyrics - 05.webp`: the exact image is previewed before it is sent.
- `context/inspiration/phone/YouTube Music - Share lyrics - 09.webp`: Save image next to sharing to other apps.
- `context/inspiration/phone/YouTube - Sharing a channel - 05.webp`: toast that says the image was saved.
- `context/inspiration/phone/Apple Music - Watching a highlight reel - 05.webp`: compact card with four labelled figures.
- `context/inspiration/desktop/Spotify - Creating a promo card - 11.webp`: finished card above a download button.
- `context/inspiration/desktop/Spotify - Creating a promo card - 08.webp`: live preview beside the controls on desktop.
- `context/inspiration/desktop/Apple Music - Milestone detail - 03.webp`: one quiet share button on a desktop page.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the wrapped card, Viewing activity page, message file and `month` Playwright project from phases 002 to 004. Implementation writes the image module and its node tests, writes the actions part, exports it, adds the message keys, mounts it on the Viewing activity page and extends the Playwright spec. Verification runs the node tests, frontend test, check, lint, build, Playwright `month` project, design-system check and skill citation check, then updates the design-system Viewing activity page and reference in the same piece of work.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the root of the repository. Build and e2e run on a path without spaces because `app/frontend/scripts/precompress.mjs` and `server-words.mjs` read an encoded path.

| Command | Expected result |
|---------|-----------------|
| `npm --prefix app/frontend run test -- src/lib/mediaservers/wrapped-image.test.ts` | Exits 0. Covers whitelist, poisoned source, filenames, share capability states, drawing calls and fake canvas PNG. |
| `npm --prefix app/frontend run test` | Exits 0. Includes the structure, i18n key and page word checks. |
| `npm --prefix app/frontend run check` | Exits 0. |
| `npm --prefix app/frontend run lint` | Exits 0. |
| `npm --prefix app/frontend run build` | Exits 0 on a path without spaces. |
| `npm --prefix app/frontend run e2e -- --project=month` | Exits 0. Save downloads a PNG with the signature and filename. Share shows only with stub support and sends a `File` with type `image/png`. Axe, phone width and right to left checks pass. |
| `node design-system/scripts/check.mjs` | Exits 0 after the Viewing activity page doc, screenshots and `pictures.json` are updated. |
| `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` | Exits 0 and prints `citations: ok`. |

The node tests use fixed labels and a fake 2D context so no browser is needed. The Playwright test uses `page.addInitScript` to stub `navigator.canShare` and `navigator.share` in both false and true states. The full Go suite is not needed for this frontend-only phase, but `npm --prefix app/frontend run test` runs the app structure and i18n checks.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Browser Canvas 2D, `Blob`, `URL.createObjectURL` and `navigator.share` with `navigator.canShare`. No new npm package.
- `Button` from `app/frontend/src/lib/ui/Button.svelte` and the i18n helpers `t`, `pluralKey` and `appLocale` from `app/frontend/src/lib/core/i18n/i18n.svelte.ts`.
- `specs/014-f09-activity-and-wrapped/002-month-read-api/` for the month answer.
- `specs/014-f09-activity-and-wrapped/003-your-month-screen/` for the `/profile/viewing` page, `month.svelte.ts`, `index.ts`, messages, design-system Viewing activity page and Playwright `month` project.
- `specs/014-f09-activity-and-wrapped/004-wrapped-card/` for `WrappedCard.svelte` and the summary model.
- `specs/002-holyarrs-design-system/` for the design-system scripts and screenshot capture.
- `specs/001-holyarrs-code-skill/` for the frontend reference and skill citation check.
- No database, Go module, route, permission, scope, part owner or Kid rule change.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the saved file is not a valid PNG, the Save or Share button is missing, the image contains a server name, host or origin, or the `month` Playwright project fails. Revert the single phase commit. This removes `wrapped-image.ts`, `wrapped-image.test.ts` and `WrappedActions.svelte`, reverts the two export lines in `index.ts`, removes the message keys from `mediaservers.json`, unmounts the actions from `ViewingActivity.svelte`, removes the new Playwright checks and restores the design-system Viewing activity page doc, screenshots and `pictures.json` plus the reference. No database table, route, server or stored data changes, so no data restore is needed.
<!-- /ANCHOR:rollback -->

---
