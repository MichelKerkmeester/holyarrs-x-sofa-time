---
title: "Feature Specification: Phase 10: aired-count-everywhere"
description: "Library cards, watched marks and the show lists count aired episodes outside the specials, so a show with missing episodes never looks finished."
trigger_phrases:
  - "aired count everywhere"
  - "phase 10 aired count everywhere"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 10: aired-count-everywhere

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-30 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 10 of 11 |
| **Predecessor** | 009-phone-bar-and-polish |
| **Successor** | 011-aired-count-home-calendar |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes and `aired-count.spec.ts` shows one number for a show on the card, the list, the Library title page and the watched mark |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 10** of the Mark watched, lists and Download on every title page specification. It carries shared decision 103: aired episodes count everywhere, also on Library cards.

**Scope Boundary**: Change what the web app counts for a show in the Library: cards, list rows, sorting, status words, watched marks, the season rows of the Library title page and the season card of phase 004. Explain the change to people. Home, Calendar, requests, the season tools and the AI tool answers are phase 011. The old-app API does not change.

**The rule** (used by every count in this phase and in phase 011):
- `aired` is the number of aired episodes. Specials are left out of a show total, also when they are kept up to date. A season row, also the Specials row, counts its own aired episodes.
- `aired_in_library` is how many of those have a file in the main version. A file of an episode that has not aired, or of a special, is still listed and playable. It is not counted in a show total.
- A show in the Library with `aired_in_library < aired` is not shown as finished, also when the person watched every aired episode.
- When `aired` is 0 and files exist, the card reads `In library` without numbers.

**Where the numbers come from**: phase 005 adds `aired` and `aired_in_library` to the show and season answers. This phase only reads them. Nothing is stored. The server works them out in the same one batch read that already builds the Library list (`app/backend/internal/shows/show_info_batch.go:13`), so a large Library needs no extra query and no job. A stored number would go stale on every new air day.

**Dependencies**:
- `007/watched-progress-episode-ticks` for the fields `aired` and `aired_in_library` and its additions to `watched.ts`.
- `007/season-cards-episode-rows` for `SeasonCard.svelte`, and `007/download-labels-check-releases` for `title-download-words.ts`.
- `006/synced-join-and-dedupe` for the watched counts of `GET /api/v1/my/watched`.
- `002/maintenance-release-gate` and `005/fork-feature-commands`, the groundwork (shared decisions 78 and 117).

**Deliverables**:
- New counting rule in `library-state.ts`, `table.ts`, `watched.ts`, `labels.ts` and `title-library-words.ts`.
- `AiredCountNote.svelte`, a note shown until the person closes it.
- Tests, one browser spec, the Library page doc and the code skill recipe.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
A Library card writes `have/all`, where `all` is every listed episode, also the ones that have not aired. The watched mark counts against the files in the Library, so a show with two aired episodes missing gets a green check when the files are watched. The title page of phase 005 counts aired episodes, so two screens can give two numbers for one show.

### Purpose
Every show count in the Library says the same thing: how many of the aired episodes are there, and a show is finished only when they all are.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
Run from the root of the repository.

```text
$ F=app/frontend/src/lib; rg -n "total: airedEpisodes|const countOf|const have = t\.show\.in_library|label: t\('discover\.titleOwned\.episodesOf'|const full = se\.episodes" $F/mediafiles $F/discover
app/frontend/src/lib/discover/title-library-words.ts:124:	return { kind: sh.in_library ? 'have' : 'missing', label: t('discover.titleOwned.episodesOf', { have: sh.in_library, total: listed }) };
app/frontend/src/lib/discover/TitleLibrary.svelte:417:						{@const full = se.episodes > 0 && se.in_library >= se.episodes}
app/frontend/src/lib/mediafiles/library-state.ts:225:	const have = t.show.in_library, out = airedEpisodes(t.show), all = allEpisodes(t.show);
app/frontend/src/lib/mediafiles/watched.ts:14:const countOf = (s: SeasonLike) => s.in_library ?? s.aired ?? 0;
app/frontend/src/lib/mediafiles/table.ts:280:	if (t.kind === 'show' && t.show) return { have: t.show.in_library, total: airedEpisodes(t.show), all: allEpisodes(t.show) };
```

Cards and the title page count against all listed episodes, and the watched mark counts against files.
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Count aired episodes on Library cards, list rows, the progress column, its sort, the status words and the season rows of the Library title page.
- Count watched marks against aired episodes, and give the finished mark only when the server has them all.
- Switch the two earlier title page parts that compare `aired` with `in_library` to `aired_in_library`: the missing season names of phase 002 and the season card of phase 004.
- Explain the change: the word `aired` in the lines that have room, a tooltip on the watched mark words, and one note on the Library page.

### Every count in the app and the choice

| Place | Today (file) | Decision | Reason | Phase |
|---|---|---|---|---|
| Library card status `In library · have/total` | files / all listed (`mediafiles/library-state.ts:225`) | aired with file / aired | Unaired episodes are not missing | 010 |
| Card bar, list bar, Episodes column, sort | files / all listed (`mediafiles/table.ts:280`) | aired with file / aired | Same number as the card | 010 |
| Watched mark on card, season and row | watched / files (`mediafiles/watched.ts:14`) | watched / aired, finished only with all aired files | Decision 103 | 010 |
| Screen reader and sort sheet line `progressText` | files / all listed (`shows/labels.ts:79`) | aired with file / aired, with the word aired | Has room to say it | 010 |
| Season line `{in} of {aired} aired in the Library` | all files / aired (`shows/labels.ts:70`) | aired with file / aired | Unaired files could give 11 of 10 | 010 |
| Title page button words `In library` or `{have} of {total} episodes` | files / all listed (`discover/title-library-words.ts:124`) | aired with file / aired | Same rule | 010 |
| Season rows of the Library title page | files / all listed (`discover/TitleLibrary.svelte:417`) | aired with file / aired | Same rule | 010 |
| Season card `{n} missing` and Download, missing season names | aired minus all files | aired minus aired files | Unaired files hid missing ones | 010 |
| Watched and server progress panel | new in phase 005 | aired | Defined there | 005 |
| Home `Your Library` TV tile | all listed (`discover/home.go:250`) | aired | Same rule | 011 |
| Calendar season caption | files / all of the season (`library/calendar.go:552`) | aired files / aired | Same rule | 011 |
| Request window: a season that is complete | all files >= aired | aired files >= aired | Unaired files hid missing ones | 011 |
| Season tools `{have} of {all} episodes on disk` | files / all listed | aired files / aired | Same rule | 011 |
| AI tool list of shows | `episodes`, `in_library` | adds `aired`, `aired_in_library` | Old fields keep their meaning | 011 |
| Old-app API `episodeFileCount`, `episodeCount`, `totalEpisodeCount`, `percentOfEpisodes`, `seasonCount` | `library.SeasonCounts` (`arrapi/shows.go:180`) | unchanged | Other programs read them. Seerr calls a season available when files reaches total | none |
| Old-app `wanted/missing` | aired without file | unchanged | Already aired | none |
| `GET /api/v1/titles` fields `episodes`, `in_library`, `not_out_yet`, `missing` | all listed | unchanged, new fields beside them | Plugins and the CLI read them | none |
| `/metrics` | titles, missing, below good enough | unchanged | Monitoring reads them | none |
| Clean-up rules on episodes | episodes with files | files | They delete files | none |
| Library statistics page and watched statistics | files, and episodes a person played | unchanged | They are not a count of a show | none |
| About row `{n} episodes in {m} seasons`, season heading of a show outside the Library | listed episodes | unchanged | They say how long a show is, with no have or watched beside it | none |
| New episode notices, download rows | new files, files in a download | files | They are about files | none |
| Music tracks and albums | tracks | unchanged | Not episodes | none |

### Out of Scope
- Server fields - added by phase 005.
- Home, Calendar, requests, season tools, AI answers - phase 011.
- Up next, My TV shows, profile, Wrapped and public profiles - their own specs already count aired episodes.
- Any table, migration, route or stored count.
- `LibraryList.svelte`, which is at 800 lines. The change reaches it through `progressOf`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/mediafiles/library-state.ts` | Modify | `airedEpisodes` returns `aired`, new `airedInLibrary`, remove `allEpisodes`, new label and half dot |
| `app/frontend/src/lib/mediafiles/library-state.test.ts` | Modify | Cases for the rule |
| `app/frontend/src/lib/mediafiles/table.ts` | Modify | `progressOf` gives `{ have: aired_in_library, total: aired }` for a show |
| `app/frontend/src/lib/mediafiles/table.test.ts` | Modify | Progress and sort cases |
| `app/frontend/src/lib/mediafiles/index.ts` | Modify | Drop the `allEpisodes` export, export `airedInLibrary` and `AiredCountNote` |
| `app/frontend/src/lib/mediafiles/watched.ts` | Modify | Count against `aired`, finished only with all aired files |
| `app/frontend/src/lib/mediafiles/watched.test.ts` | Modify | Cases for the rule |
| `app/frontend/src/lib/mediafiles/AiredCountNote.svelte` | Create | The note |
| `app/frontend/src/lib/mediafiles/AiredCountNote.test.ts` | Create | Shown, closed, stays closed |
| `app/frontend/src/routes/library/+page.svelte` | Modify | Mount the note with two lines (the file has 798 of 800) |
| `app/frontend/src/lib/shows/labels.ts` | Modify | `showProgress` and `seasonLine` |
| `app/frontend/src/lib/shows/labels.test.ts` | Modify | Cases |
| `app/frontend/src/lib/discover/title-library-words.ts` | Modify | `showOwnedWords` |
| `app/frontend/src/lib/discover/title-library-words.test.ts` | Modify | Cases |
| `app/frontend/src/lib/discover/TitleLibrary.svelte` | Modify | Season row count, bar and tone |
| `app/frontend/src/lib/discover/title-download-words.ts` | Modify | `missingSeasons` uses `aired_in_library` |
| `app/frontend/src/lib/shows/SeasonCard.svelte` | Modify | Missing count and Download use `aired_in_library` |
| `app/frontend/src/lib/discover/title-download-words.test.ts` | Modify | An unaired file does not hide a missing season |
| `app/frontend/src/lib/shows/SeasonCard.test.ts` | Modify | The same for the season card |
| `app/frontend/src/lib/core/i18n/messages/en/mediafiles.json` | Modify | Note and watched words |
| `app/frontend/src/lib/core/i18n/messages/en/shows.json` | Modify | `shows.progressListed` |
| `app/frontend/src/lib/core/i18n/messages/en/discover.json` | Modify | `discover.titleOwned.episodesOf` |
| `app/tests/shows/aired-count.spec.ts` | Create | Browser check, desktop and phone, owner and Kid |
| `app/frontend/playwright.config.ts` | Modify | Project `airedcount` after `shows` |
| `design-system/pages/library/README.md` | Modify | The rule and the note |
| `design-system/pages/library/screenshots/*.png` | Modify | The four pictures |
| `design-system/pictures.json` | Modify | Picture hashes |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | How a show is counted |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:watch-set -->
### Watch Set
```text
app/frontend/src/lib/mediafiles/library-state.ts
app/frontend/src/lib/mediafiles/table.ts
app/frontend/src/lib/mediafiles/watched.ts
app/frontend/src/lib/mediafiles/AiredCountNote.svelte
app/tests/shows/aired-count.spec.ts
```
<!-- /ANCHOR:watch-set -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | A show card, list row, progress bar, Episodes column and its sort use `aired_in_library` of `aired`. A card reads `In library · 8/10` with a half dot when 8 of 10 aired episodes are there, and `In library · 10/10` without it when all are. With `aired` 0 and files it reads `In library`. | `(npm --prefix app/frontend run test -- src/lib/mediafiles/library-state.test.ts src/lib/mediafiles/table.test.ts)` exits 0 and covers unaired files, kept specials and no air dates. |
| REQ-002 | A watched mark counts watched of `aired`. It is the finished check only when `seen >= aired` and `aired_in_library >= aired`. Else it is the ring, with the words `Watched {seen} of {aired}`. When `seen >= aired` and files are missing, the words are `Watched all {aired} aired. {have} on the server.` Movies do not change. | `(npm --prefix app/frontend run test -- src/lib/mediafiles/watched.test.ts)` exits 0 and covers 8 of 10 files all watched, 10 of 10 watched with 8 files, and a complete show. |
| REQ-003 | The line for a show reads `{in} of {aired} aired episodes in the Library`. The season line, the season rows of the Library title page, the title button words and the season card use `aired_in_library`. No count shows more than its total. | `(npm --prefix app/frontend run test -- src/lib/shows/labels.test.ts src/lib/discover/title-library-words.test.ts)` exits 0. |
| REQ-004 | The card, the list row, the Library title page and the watched mark give the same total for one show, on desktop and phone, for the owner and for a Kid who may see it. A Kid gets no number for a title outside the limit, because the list answer already leaves it out. | `(npm --prefix app/frontend run e2e -- --project=airedcount)` exits 0. |
| REQ-008 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-02 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-005 | The Library page shows the note for the All and TV views when the list holds a show: `Show counts now use aired episodes. Specials and episodes still to air no longer count. A show is finished only when every aired episode is on the server.` with the button `Got it`. After the press it does not come back in that browser (`localStorage` key `holyarrs.aired-count-note`). When storage fails, the note shows and closes for that visit. It works right to left, light and dark. | `(npm --prefix app/frontend run test -- src/lib/mediafiles/AiredCountNote.test.ts)` exits 0. |
| REQ-006 | No Go file, route, table or old-app field changes in this phase. | `git status --porcelain -- app/backend` prints nothing when the phase starts from the commit of phase 005. |
| REQ-007 | The Library page doc, its pictures, `pictures.json` and the code skill recipe say the rule. | `(node design-system/scripts/check.mjs)` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A show with 10 aired episodes, 8 files and 2 episodes still to air reads `8/10` on the card and the Library title page, and has no finished check.
- **SC-002**: `(npm --prefix app/frontend run e2e -- --project=airedcount)` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Phase 005 fields `aired` and `aired_in_library` | High | Wait for it. Do not count in the browser from `episodes`. |
| Risk | A person thinks files were lost because a number fell or grew | Med | The word aired and the note. |
| Risk | A show with no air dates reads `In library` with no numbers | Low | The files stay listed on the title page. |
| Risk | The server takes its own day and phase 004 ticks take the day of the viewer, so they can differ around midnight | Low | Library counts come from the server only, so all counts agree with each other. |
| Risk | `library/+page.svelte` reaches the 800 line cap | Med | Exactly two added lines. When a predecessor used them, mount the note inside `LibraryFolderRow.svelte`'s caller and say so. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- A person watched every aired episode, some of them elsewhere, and the server has fewer files. Decision 103 is read as it stands: no finished check on Library views, with the words `Watched all 10 aired. 8 on the server.` The title page button of phase 006 still reads Watched, because it is about the person.
- Do kept specials count in a show total? Decision: no, shared decisions 34 and 44 count outside the specials.
<!-- /ANCHOR:questions -->

---


