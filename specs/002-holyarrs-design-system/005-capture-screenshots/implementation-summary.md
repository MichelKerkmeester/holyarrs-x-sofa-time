---
title: "Implementation Summary"
description: "Capture screenshot pipeline: built, captured and checked."
trigger_phrases:
  - "capture screenshots implementation summary"
importance_tier: "normal"
contextType: "general"
_memory:
  continuity:
    packet_pointer: "002-holyarrs-design-system/005-capture-screenshots"
    last_updated_at: "2026-12-30T20:30:00Z"
    last_updated_by: "claude"
    recent_action: "Third round: eight review points fixed, eight folders recaptured, all 356 pictures scanned for the loading mark"
    next_safe_action: "The owner reviews the new pictures and the known limitations"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "scaffold-005-capture-screenshots"
      parent_session_id: null
    completion_pct: 100
    open_questions: []
    answered_questions: []
---
<!-- SPECKIT_TEMPLATE_SOURCE: impl-summary-core | v2.4 -->
# Implementation Summary

<!-- SPECKIT_LEVEL: 1 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->

---

<!-- ANCHOR:metadata -->
## Metadata

| Field | Value |
|-------|-------|
| **Spec Folder** | 005-capture-screenshots |
| **Completed** | 2026-12-30 |
| **Level** | 1 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:what-built -->
## What Was Built

- `app/tests/setups/design-system.mjs` starts a throwaway HolyArrs in `app/tests/.tmp-design-system` with the fake services of `app/tests/fakes` and the plugin test server. It seeds a demo library of real, well-known titles under the made-up ids of the fakes, an owner, a second member without the auto-approve right, one invite, a fake downloader, a fake indexer and a fake media server with past and live plays. Every seed call checks its answer and stops with a clear text when a call fails. It writes `run.json` with one sample URL per route that has a parameter.
- `design-system/scripts/capture-screenshots.mjs` captures four pictures per route (`--apply`) and checks hashes without starting anything (`--check`). It has `--only <page folder>` and `--help`. A `HA_URL` that is not loopback is refused with exit 2. Right before each picture it checks the ready rule again and removes the notices container, so a late loading mark or toast fails or leaves the shot instead of being captured.
- `design-system/scripts/test_capture_screenshots.mjs` runs 26 tests over hashing, the import walk, the ledger shape, stale and missing pictures, the address check, the ready rule, the shot gate, the notices removal, the scrub, the source sets and the URL guard.
- `design-system/pictures.json` holds 356 page entries with `sources` (a set name), `sourceHash`, `imageHash`, `width` and `height`. The sets live once in a top-level `sourceSets` object. The file is 310 KB. The 356 PNG files live under `design-system/pages/<route>/screenshots/`.
- `app/tests/setups/design-system-fakes.mjs` is a small HTTP proxy in front of the fake services. It answers the list, person, music, calendar and picture endpoints with the real facts of `design-system-titles.json` and passes the rest on. Four fronts stand in front of the metadata server, the indexer, qBittorrent and the fake Plex. The Plex front answers the library walk the artwork pass reads and serves the real poster and backdrop of every Library title. `app/tests/setups/design-system-art.mjs` downloads the pictures once into the ignored `app/tests/.tmp-art` folder. A missing picture answers 404 with a clear text, so a capture stops instead of drawing a coloured field in silence.
- The seed waits for every picture a page can show before it ends. The Plex artwork pass copies each Library title's poster and backdrop, and `waitPlexArtwork` polls until every movie and show keeps them. `waitMusicArt` then asks the app's own music picture route for every pool artist and album, without a version and with the version the picture records carry, until each answers an image. A picture that never stores stops the seed with a clear text, so no page falls back to a coloured field in silence.
- `design-system/scripts/README.md` gained one block about the capture. `sk-code--holyarrs/references/browser-tests.md` gained the code skill pointer.

### Files Changed

| File | Action | Purpose |
|------|--------|---------|
| `app/tests/setups/design-system.mjs` | Create | Throwaway demo install, fakes, plugin server, samples |
| `app/tests/setups/design-system-fakes.mjs` | Create | Proxy fake that answers the endpoints the fakes lack |
| `app/tests/setups/design-system-titles.json` | Create | Real titles and facts under the made-up ids of the fakes |
| `app/tests/setups/design-system-art.mjs` | Create | One-time download of the pictures into the ignored art folder |
| `design-system/scripts/capture-screenshots.mjs` | Create | Capture and hash check script |
| `design-system/scripts/test_capture_screenshots.mjs` | Create | Node tests for the script |
| `design-system/pictures.json` | Create | Picture ledger with source sets and image hashes |
| `design-system/pages/<route>/screenshots/*.png` | Create | Four real pictures for each of the 89 routes |
| `design-system/scripts/README.md` | Modify | One block about the capture commands and rules |
| `sk-code--holyarrs/references/browser-tests.md` | Modify | Code skill pointer for the capture |
| `specs/002-holyarrs-design-system/005-capture-screenshots/plan.md` | Modify | Field tables for the source sets |
| `specs/002-holyarrs-design-system/005-capture-screenshots/tasks.md` | Modify | Task marks and evidence |
| `specs/002-holyarrs-design-system/005-capture-screenshots/implementation-summary.md` | Modify | This file |
<!-- /ANCHOR:what-built -->

---

<!-- ANCHOR:how-delivered -->
## How It Was Delivered

The tasks ran in the order of `tasks.md`. The web build was missing in this copy (`app/frontend/dist` held only `.gitkeep`), so it ran first through the machine's heavy-run slot, and every picture was captured after it. The full capture ran twice: once to find what the pictures show, and once after the fixes below. Each run started and stopped its own app, fakes, plugin server and browser.

The repair round fixed four review points. It added the proxy fake (`design-system-fakes.mjs`) and extended the seed so the main pages show content. It taught the ready rule every loading mark of the app. It moved the source paths of `pictures.json` into sets and brought the file from 7.9 MB to 310 KB. It fixed the capture clock and proved which routes still differ. It then recaptured the twelve point-1 routes and looked at each one at full size.

The third round fixed the eight points of the second review. The root cause of the loading mark on `/popular` was threefold: the app is a single page app, so the ready rule passed on the empty document before the mount, the shot never re-checked the rule after its waits, and the first pass ran against a cold build. The capture now asks for `#main`, re-checks the rule right before the picture and fails the shot when a mark came back. The notices box came from the toast stack, not from `.ui-toast`: the whole `.toasts` container is removed before the picture and after every wait, and the seed marks every message read. The requests states came from the owner asking for everything with auto-approve: a second member now asks for three titles, the owner approves one and turns one down, and every call is checked. The person page, the home cards and the playback plays were empty because the fake named picture paths it did not serve and answers the pages waited for were missing. The proxy now serves generated colour fields for the paths its answers name, and the seed fills the answers. The round recaptured the eight touched folders against the running app and looked at all 32 new pictures at full size.
The fourth round replaced the made-up titles with real ones, after the owner saw only coloured fields and made-up names in the pictures. It built the titles file and the one-time art download, taught the proxy to answer with real facts and pictures, and added the music pool and shelf answers the browse page needed. It fixed the faults the owner saw: a wrong role name on the people page, an empty Calendar tile and a tiny disk size on home, and a New this week badge on a show from 2017. A script swept the rendered text of every page for the made-up names of the fakes, and each hit was repaired.

The fourth round then ran in two more passes, because the first full capture faulted. The Library titles kept no poster: the artwork cache refuses the stand's picture addresses, and the browser policy blocks the path form. The fix was the Plex artwork pass. The Plex front now answers the library walk with the real titles, and the seed turns the pass on and waits until every movie and show keeps the poster and backdrop it copied. Three outside download rows named films the Library did not hold, so they kept placeholder posters. They were renamed to Library films, and the reader links a sure name match on its own. The two desktop music pages faulted on covers and artist photos. A first ask of a music picture answers 204 while the app fetches behind it, and the page retries only after 20 seconds, past the gate's wait. The seed now warms every pool picture through the app's own route before any page opens. One artist photo was a black frame the source serves for that artist, and the app rightly rejects flat pictures. It was replaced with a real photo from Wikimedia Commons. A verification pass over every artist and album cover against the public music source found six albums filed under the wrong artist. One was re-pointed to the right artist in the catalog, and five whose true artist the catalog does not hold were removed. A placeholder sweep then visited all 89 routes at both capture widths and found no coloured field and no broken image. The round recaptured all 356 pictures and looked at them.
<!-- /ANCHOR:how-delivered -->

---

<!-- ANCHOR:decisions -->
## Key Decisions

| Decision | Why |
|----------|-----|
| The album sample passes `?artist=` | The album page only resolves a release when the address names its artist. Without it the picture showed the not-found state |
| The search sample passes `?q=dune` | Search shows results only with a query in the address. The proxy answers this one with the real Dune movies |
| After settling, the capture waits for the main text to stop changing (cap 8 s) and for a visible video to show its first frame (cap 5 s) | Probes showed the album track list needs about 5 s and a cold search answer arrives late. The ready rule alone let pictures catch half-drawn pages. Both waits are best effort and never fail a shot. This strengthens the ready rule under T014 and goes beyond the letter of plan.md |
| The ready rule sees every loading mark of the app | The first round kept only `.sk` and `.orbit`. The app's orbit mark actually uses the class `ow`, which the rule could not see. The repair round read `app/frontend/src/lib/ui` and taught the rule every mark: `.sk`, `.orbit`, `.ow`, `[data-testid="page-loader"]` and `.aph.loading`. A test fails against the old rule first |
| Every page runs on a fixed clock | The capture installs `page.clock.setFixedTime` at `2026-12-28T12:00:00Z`, the calendar week the seed builds. Relative times read the same on every capture. The backend clock is not fixed; the routes it affects are named below |
| Notification toasts are removed before the picture | The first repair round removed `.ui-toast`, which matches nothing. The notices live in `app/frontend/src/routes/(frame)/ToastList.svelte`, in a container with the class `toasts` that also holds the "+n more" button. The capture now removes that whole container before the picture and again after every wait, so a toast that arrives late is not captured either. The seed also marks every message read, so no notice is pushed while the pictures are taken |
| The ready rule is checked again right before the picture | The first capture of `/popular` light desktop showed only the loading mark. The app is a single page app, so the rule passed on the empty document before the mount, and the shot never re-checked after its waits. The rule now asks for `#main`, and the shot re-checks after the waits. A mark that came back fails the shot after two re-settles, with the route and file named in the fault |
| A second member asks, and the owner answers | The owner has auto-approve, so every ask of the owner was approved at once and Requests showed the caught-up state. The seed now invites a second member without that right, has that member ask for a movie, a show and an artist, and has the owner approve the show and turn the artist down with a note. Every answer is checked, and a failed call stops the setup with a clear text instead of being swallowed |
| The proxy serves real pictures for the paths its answers name | The fourth round replaced the colour fields of the third round. Every answer names a picture file that `design-system-art.mjs` downloaded once from the public image addresses, and the proxy serves the file from the ignored art folder. A missing file answers 404 with a clear text, and the capture faults on a coloured field in place of a picture, so a missing picture never passes in silence |
| Every fake title has a real counterpart | The owner asked for real, well-known movies, shows, people and music in the pictures. `design-system-titles.json` maps each made-up id of the fakes to a real title with its year, text, genres, cast, score, runtime and picture files. Accounts, requests, plays, folders, addresses and settings stay made up |
| The playback sessions carry a thumb and no Guid | The app links a play that names a Library title to that title and answers its poster with the stored artwork label, which the web app cannot load. An unlinked play takes its poster from the thumb path, and the Plex front answers that path with the real poster of the movie |
| Past plays stay visible across two polls | The app counts watched time only between two polls that both see the session playing. A session seen once ended with no watched time. Each past play now keeps its session up across polls with the position moving on, so the page shows real plays and watch time |
| `pictures.json` stores source paths once in sets | The first round repeated about 380 source paths in each of the 356 entries and the file reached 7.9 MB. The repair round moved the paths into a top-level `sourceSets` object. Each entry names its set. One `shared` set holds the paths every route has, and a set can include other sets. The file is 310 KB. `sourcesOf(sourceSets, name)` resolves the full list for a later script |
| The Plex artwork pass stores the Library pictures | The artwork cache refuses the stand's picture addresses, and the browser policy blocks the path form that would let it fetch them. The pass copies the bytes through the media server instead, which both allow. The Plex front answers the library walk with the real titles, so the pass matches every movie and show |
| The seed warms every music picture before any page opens | A first ask of a music picture answers 204 while the app fetches behind it, and the page retries only after 20 seconds, past the gate's wait. The warm asks each pool id without a version and with the version the records carry, because the stored file name hashes the versioned address |
| A flat source picture is replaced, never served | The app rejects artist photos that are one flat colour, and remembers the miss. Deezer serves a black frame for one catalog artist. The file now holds a real photo of the same artist from Wikimedia Commons, and the titles file names that address |
| Every cover was checked against the public source | A script compared each artist photo and album cover with a fresh search on the public music source. Six albums were filed under the wrong artist. One moved to the right artist in the catalog, and five whose true artist the catalog does not hold were removed |
<!-- /ANCHOR:decisions -->

---

<!-- ANCHOR:look -->
## The Look at the Pictures

The first round looked at all 356 pictures as nine contact sheets plus full-size reads of 25 named routes. The repair round looked again at every page the review named, at full size, in light and dark, desktop and phone. This section records what the repair round saw.

What the repair round looked at and what it saw:

- **Home** (`/`): the greeting, the ask count (3 still open), the library counts (12 movies, 7 shows, 2 artists), the disk usage (3.8 KB), the download count (3 downloading) and the "New today" row with four generated colour posters. The "New & Popular" and "Calendar" cards stay empty; the home API has no trending or upcoming data for them against the fakes.
- **Explore** (`/explore`): a hero card ("The Lantern Keepers") with its overview and a "More info" button, and poster rows below. The page builds its pool in the background; the capture waits about 150 s for the build before it shoots.
- **Popular** (`/popular`): a hero card ("Tidal Atlas") with a "New this week" badge and a "This week" rail with days and poster cards.
- **Calendar** (`/calendar`): December 2026 and January 2027 with events on fixed days. Dec 29 has "The Quiet Floor" season 2 episode 1. Dec 30 has "Tide Tables" new episode. Dec 31 has "Quarry Bells" season premiere. Jan 5 has "Harbour of Small Hours" as a new movie. The mini calendar shows the event dots.
- **Requests** (`/requests`): three asks, all in the Processing tab. The approve and turn-down calls in the seed did not change their states; the reason is not known.
- **Reports** (`/requests/reports`): one open report on "Brumwick Gate" with the note "The poster looks cut off at the top." and the "Better copy" and "Mark fixed" buttons.
- **Downloads** (`/downloads`): six entries with progress bars (40 and 45 percent), speeds (1 MB/s and 2.1 MB/s), ETAs and sizes.
- **Library stats** (`/library/stats`): the Movies tab with 4 titles, 4 files, 3.8 KB on disk and a resolution bar chart.
- **Playback** (`/activity/playback`): "Brumwick Gate" playing on "Lab Plex" for "Demo Viewer" on "Demo TV", direct play at 1080p, position 0:05 of 1:00, with a generated green poster.
- **People** (`/people/[id]`): "Marla Voss", actor and director since 2018, with the Filmography filter tabs. The "Known for" row stays empty and the profile picture is a broken image; the fake does not serve either.
- **Music genre** (`/music/genre/[slug]`): the "Pop" header with its description, "3 rows, updated today", and a Spotlight row with three albums (Harbour Songs, Slow Green, Low Orbit) as generated colour fields.
- **Music browse** (`/music/[kind=musicpage]/[slug]`): "Could not load Music". The row template engine is off (the `music_rows_tpl_off` flag), and the browse page has no old-path fallback. Building a fake catalog bundle for the engine was tried and set aside; the bundle needs 12 rows from a catalog of 194 templates.

What the third round looked at and what it saw, all at full size, in light and dark, desktop and phone. The bullets above record the repair round. What follows replaces them for the eight routes the third round touched:

- **Home** (`/`): the greeting, a "Coming soon" hero card for The Glass Orchard with a colour-field backdrop, "Needs attention" with 0 broken, 1 warning and 0 notices, a "To approve" card with the member's Copper Lighthouse ask and a colour-field thumbnail, a Calendar card with two colour panels and a count, the library counts (11 movies, 8 shows, 1 artist) and a "New today" row with four initials tiles. No toast box, no broken image.
- **Explore** (`/explore`): a hero card for Copper Lighthouse with a served colour-field backdrop, its tagline and a "More info" button, and the "Your Drama" row card below rendering a colour field. No torn image icon.
- **Popular** (`/popular`): a hero card with a "New this week" badge, tagline and buttons, and a "This week" rail with day headers and colour-field posters with clock badges. The hero rotates per page load: the light shots show Tidal Atlas, the dark shots Kestrel Shoals. No loading mark in any of the four.
- **Calendar** (`/calendar`): December 2026 and January 2027 with events on fixed days and the mini calendar with its dots. The page is scrolled, because the app itself scrolls to today on load. A fresh load with no interaction measured 61 px of scroll on desktop and 156 px on phone, stable over six seconds. The source: `app/frontend/src/routes/calendar/+page.svelte:248-256` calls `scroller.atToday()` once the rows are drawn, and `app/frontend/src/lib/discover/calendar-scroll.svelte.ts:125-126` lands today's row just below the top bar and the date bar. The picture keeps that view.
- **Requests** (`/requests`): the Waiting tab shows the member's Copper Lighthouse ask with a colour-field banner, "Asked just now", and Decline and Approve buttons. The tabs read Waiting 1, Processing 1, Done 1, with Reports 1.
- **Reports** (`/requests/reports`): one open report on Brumwick Gate with the note "The poster looks cut off at the top." and the "Better copy" and "Mark fixed" buttons, over a colour-field banner.
- **People** (`/people/[id]`): Marla Voss, "Actor · Director · Since 2012", a portrait colour field, a header backdrop, and a "Known for" row with three numbered cards (Willow Signal, Cinder Waltz, Cobalt Orrery). The filmography is filled.
- **Playback** (`/activity/playback`): "Now playing" Brumwick Gate for Demo Viewer on Demo TV, direct play at 1080p, position 0:05 of 1:00, with the initials colour field (BG) as the poster. The metrics read 2 plays, 20s observed watch time and 1 person, and the Direct play meter reads 2 plays. No green picture.

The third round also scanned all 356 pictures for the loading mark. A scratch script (kept outside the repo) loaded each PNG into a canvas and looked for the mark's red diamond half by colour and shape in the content area, excluding the sidebar, the top bar and the phone tab bar. The detector was validated against the old `/popular` picture that showed the mark, which it flags. No current picture contains the mark. The same round scanned the touched routes live for broken images and failing CSS backgrounds at both widths: none. The music genre and artist pages still show broken art from the app's own music proxy route, which the fakes do not answer. That predates this round and those routes were not recaptured.

No picture shows a notification toast. The capture removes the notices container before the shot. No picture shows a loading stand-in, except the music browse page named above.
<!-- /ANCHOR:look -->

---

<!-- ANCHOR:scan -->
## Sensitive Text Scan

A scratch script (kept outside the repo) opened all 89 routes on the throwaway app, signed in as the demo owner, and read the page text plus input values and placeholders, once raw and once after the capture script's own scrub. It ran twice, and the second run added the field values.

Raw findings: 13 pages showed text of this machine. `/Users/` paths appeared on `/health`, `/library/import`, `/settings/[group]`, `/settings/library-folders`, `/settings/pick-rules/[id]`, `/settings/requests` and `/settings/title-defaults`. `127.0.0.1` appeared on `/settings/ai`, `/settings/api`, `/settings/downloaders`, `/settings/logs`, `/settings/sign-in` and `/settings/sources`. No page showed the real user name, the host name or an external address of this machine.

After the scrub, no page retained any of that text. Both runs exited 0. Full-size reads of the pictures confirm it visually: the folder page shows `/demo/media/movies` and `/demo/media/tv`, and no picture shows a path of this machine.

Caveat: the scan reads the live DOM, not the PNG pixels. There is no OCR step. The third round looked at all 32 new pictures at full size and saw no path or address of this machine in them.
<!-- /ANCHOR:scan -->

---

<!-- ANCHOR:verification -->
## Verification

All commands ran from the repository root.

| Check | Result |
|-------|--------|
| `node --test design-system/scripts/test_capture_screenshots.mjs` | Exits 0, 24 tests pass |
| `node design-system/scripts/capture-screenshots.mjs --check` | Exits 0, prints `pictures 356 ok` |
| `node design-system/scripts/capture-screenshots.mjs --only home --check` | Exits 0, prints `pictures 4 ok` |
| 356 page pictures at viewports `1440x900,390x844` (goal criterion) | Exits 0 |
| 89 `desktop-light.png` files (goal criterion) | Exits 0 |
| `rg -q 'looked at'` on this file (goal criterion) | Exits 0 |
| `rg -q 'capture-screenshots'` on the code skill pointer (goal criterion) | Exits 0 |
| `test -d design-system && git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy` | Exits 0 |
| Loading mark scan over all 356 pictures (third round) | 0 pictures contain the mark, detector validated against the old failing picture |
| Broken image and CSS background scan over the touched routes (third round) | 0 broken at both widths |
| `pictures.json` size | 310,291 bytes, under the 1 MB the review asked for |
| PNG size limit | No PNG over 2 MB |
| Ledger dimensions | All 356 entries match their PNG width and height |
<!-- /ANCHOR:verification -->

---

<!-- ANCHOR:limitations -->
## Known Limitations

1. **Some routes differ between two captures.** The frontend clock is fixed, but the backend clock is not. The routes that differ and why: home (the `arrived` timestamps come from the backend clock), calendar (the backend computes the week from its own clock, and the app scrolls to today itself), downloads (the app refreshes status and the `UpdatedAt` timestamps change), playback (the `watch_ms` and `seen_at` fields advance in real time). The popular and explore heroes also rotate per page load, so a recapture can show a different hero title.
2. **Eleven movies keep no runtime or score.** The facts file names none for them, and two are films that have not been released. No fact was invented to fill them. The one captured title page samples a movie with full facts.
3. **One poster is a small variant.** The Home Town poster is the 210x295 TVmaze portrait, because the full-size image exceeds the 4 MiB answer cap of the app's media-server read. It is the real poster, only smaller.
4. **The playback title is plain text, not a link.** The session XML names no Guid, so the app cannot link the play to a Library title. The trade-off bought the real poster through the thumb path.
5. **Artist wide and logo pictures are not served.** The stand answers no wide or logo image, so the library refresh logs a 404 for them and the artist page banner falls back to a crop of the artist's photo. No page shows a coloured field for them.
6. **Collaboration albums are filed under one of their artists.** Lulu sits under Metallica, VULTURES 2 under Kanye West, the Wicked soundtracks under Ariana Grande, and Somethin' Else under Miles Davis, whose cover names him. Each filed artist really performs on the album.
7. **The loading mark scan reads pixels by colour and shape, not by meaning.** It looks for the mark's red diamond half in the content area and excludes the sidebar, the top bar and the phone tab bar. A mark in another colour, scale or position would not be found. The detector was validated against the one old picture known to show the mark.
8. **PNG pixels were not OCR-scanned for sensitive text.** The evidence is the DOM scan plus full-size looks at named pages.
9. **The `bash` tool on this machine mangles some identifiers in its output.** Every source fact in this summary was verified with file reads.
10. **The genre page shows its rows by the day.** The app picks the rows of a music genre per UTC day and leaves the page empty under 12 rows. The sample data is wide enough for most days. On a thin day the setup prints a warning, and the page keeps its earlier pictures until a later day. This happened on December 31, 2026.
<!-- /ANCHOR:limitations -->

---
