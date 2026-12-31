---
title: "Feature Specification: Phase 11: aired-count-home-calendar"
description: "Home, Calendar, the request window, the season tools and the AI tool list count aired episodes, and the old-app answers stay as they are."
trigger_phrases:
  - "aired count home calendar"
  - "phase 11 aired count home calendar"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 11: aired-count-home-calendar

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
| **Phase** | 11 of 11 |
| **Predecessor** | 010-aired-count-everywhere |
| **Successor** | None |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes and the old-app shape and value tests exit 0 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 11** of the Mark watched, lists and Download on every title page specification. It is the second half of shared decision 103. Phase 010 holds the rule and the full list of places.

**Scope Boundary**: Home, Calendar, the request window, the season tools and the AI tool list. No Library screen, no table, no route, no old-app field.

**The rule**: a show total is the number of aired episodes outside the specials, and what is there is the number of those with a file. A season, also Specials, counts its own aired episodes. A show with fewer files than aired episodes is never shown as complete.

**Dependencies**:
- `007/aired-count-everywhere` for the rule, `airedInLibrary` and the shows message.
- `007/watched-progress-episode-ticks` for the season fields `aired` and `aired_in_library`.
- `002/maintenance-release-gate` and `005/fork-feature-commands`, the groundwork (shared decisions 78 and 117).

**Deliverables**:
- New `discover/home_aired.go` and two new fields on the home answer.
- Two new fields on a calendar entry.
- Changed words and checks in Home, Calendar, the request window and the season tools.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The home TV tile counts every listed episode, so its bar never fills while a season is still airing. The calendar counts every episode of a season, and the request window compares aired episodes with all files, so a file of an unaired episode can hide a missing one.

### Purpose
The screens outside the Library give the same aired counts as the Library.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
Run from the root of the repository.

```text
$ F=app/frontend/src/lib; rg -n 'count\(i\.id\),|sum\(CASE WHEN cf\.id|season_have \?\?|plural\(c\.items' app/backend/internal/discover/home.go app/backend/internal/library/calendar.go $F/discover/calendar-captions.ts 'app/frontend/src/routes/(home)/home.ts'
app/backend/internal/discover/home.go:250:			count(i.id),
app/frontend/src/lib/discover/calendar-captions.ts:73:	const have = e.season_have ?? 0;
app/frontend/src/routes/(home)/home.ts:510:		const detail = kind === 'show' ? `${plural(c.parts, 'home.season', 'home.seasons')} · ${plural(c.items, 'home.episode', 'home.episodes')}` : kind === 'artist' ? `${plural(c.parts, 'home.album', 'home.albums')} · ${plural(c.items, 'home.track', 'home.tracks')}` : '';
app/backend/internal/library/calendar.go:566:	sum(CASE WHEN cf.id IS NOT NULL THEN 1 ELSE 0 END)
app/backend/internal/library/calendar.go:594:	sum(CASE WHEN cf.id IS NOT NULL THEN 1 ELSE 0 END)
$ rg -n 'library\.SeasonCounts|aired_in_library' app/backend/internal
app/backend/internal/arrapi/shows.go:180:	counts, err := library.SeasonCounts(ctx, h.Store.Read(), ids, h.now())
```

Home and Calendar count all listed episodes. The old-app answers use their own count, `library.SeasonCounts`.
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Home: the TV tile reads `{n} seasons · {n} aired episodes` and its bar is a share of aired episodes.
- Calendar: the season words count aired episodes.
- Request window: a season is complete only when every aired episode has a file.
- Season tools: `{have} of {all} aired episodes on disk`.
- AI tool list: add `aired` and `aired_in_library` to a show.

### Out of Scope
- Library screens - phase 010.
- The old-app API and `library.SeasonCounts` - other programs read them.
- `/metrics` and the home fields `items`, `on_disk`, `missing` - kept with their meaning.
- `requests/store_ask_shows.go`, which already counts missing files of aired episodes only.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/discover/home_aired.go` | Create | `homeAiredCounts`, one grouped query |
| `app/backend/internal/discover/home_aired_test.go` | Create | Count, specials, dropped, Kid filter, next air date |
| `app/backend/internal/discover/home.go` | Modify | Two fields and one call. The file has 757 of 800 lines |
| `app/backend/internal/library/calendar.go` | Modify | `season_aired` and `season_aired_have` |
| `app/backend/internal/library/calendar_season_counts_test.go` | Modify | New counts and query plan arguments |
| `app/backend/internal/ai/tools_lists.go` | Modify | Pick `aired` and `aired_in_library` |
| `app/backend/internal/ai/tools_lists_test.go` | Modify | Cases |
| `app/frontend/src/lib/core/types-system.ts` | Modify | Two calendar fields |
| `app/frontend/src/lib/discover/calendar-captions.ts` | Modify | `seasonCount` |
| `app/frontend/src/lib/discover/calendar-captions.test.ts` | Modify | Cases |
| `app/frontend/src/routes/(home)/home.ts` | Modify | Show tile detail and bar |
| `app/frontend/src/routes/(home)/home.test.ts` | Modify | Cases |
| `app/frontend/src/lib/requests/RequestWindow.svelte` | Modify | `complete` uses `aired_in_library` |
| `app/frontend/src/lib/requests/ask-parts.ts` | Modify | The same comparison for a look-only version |
| `app/frontend/src/lib/requests/ask-parts.test.ts` | Modify | Cases |
| `app/frontend/src/lib/shows/SeasonToolsSheet.svelte` | Modify | Aired episodes in the summary line |
| `app/frontend/src/lib/core/i18n/messages/en/discover.json` | Modify | Calendar words |
| `app/frontend/src/lib/core/i18n/messages/en/home.json` | Modify | Aired episode words |
| `app/frontend/src/lib/core/i18n/messages/en/shows.json` | Modify | `shows.tools.onDisk` |
| `design-system/pages/home/README.md` | Modify | The tile |
| `design-system/pages/calendar/README.md` | Modify | The season words |
| `design-system/pages/home/screenshots/*.png` | Modify | Four pictures |
| `design-system/pages/calendar/screenshots/*.png` | Modify | Four pictures |
| `design-system/pictures.json` | Modify | Picture hashes |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | Where each count comes from |
| `fork/holyarrs-cli/cmd_calendar.go` | Modify | Command line part of this phase |
| `fork/holyarrs-cli/activity_test.go` | Modify | Command line part of this phase |
| `sk-cli--holyarrs/references/commands.md` | Modify | Command line part of this phase |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:watch-set -->
### Watch Set
```text
app/backend/internal/discover/home_aired.go
app/backend/internal/library/calendar.go
app/frontend/src/lib/discover/calendar-captions.ts
app/frontend/src/routes/(home)/home.ts
```
<!-- /ANCHOR:watch-set -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `GET /api/v1/home` gives `library.show.aired` and `library.show.aired_on_disk`: aired episodes outside the specials, without dropped seasons and episodes, and those with a file, with the same filter as the other counts, so a Kid counts only allowed shows. `items`, `on_disk`, `missing`, `downloading` and `/metrics` do not change. | `(go test ./app/backend/internal/discover -run TestHomeAired)` exits 0 and `-run TestHomeLibraryCounts` still passes. |
| REQ-002 | The home counts cache drops its entry when the next air day of any counted episode begins. | `TestHomeAiredNextAir` passes: the count grows by one after the air date without a write. |
| REQ-003 | The TV tile reads `{seasons} · {n} aired episode(s)`, and the segment `On disk` is `aired_on_disk` of `aired`. Movies and Music do not change. A tile with 0 aired episodes shows `0 aired episodes` and an empty bar. | `(npm --prefix app/frontend run test -- 'src/routes/(home)/home.test.ts')` exits 0. |
| REQ-004 | A calendar entry of an episode gives `season_aired` and `season_aired_have`. The words are: nothing when `season_aired` is 0, `Full season in the Library` when all episodes have aired and are there, `All {n} aired episodes in the Library` when all aired are there and more are to come, else `{have} of {total} aired in the Library`. `season_total`, `season_have` and `season_last` keep their meaning, so the finale word does not change. | `(go test ./app/backend/internal/library -run 'TestSeasonCounts')` and `npm --prefix app/frontend run test -- src/lib/discover/calendar-captions.test.ts` exit 0. |
| REQ-005 | A season in the request window is complete only when `aired > 0` and `aired_in_library >= aired`, for members, the owner and Kids alike. | `(npm --prefix app/frontend run test -- src/lib/requests/ask-parts.test.ts)` exits 0. |
| REQ-006 | The old-app answers give the same values and shape before and after this phase. | `(go test ./app/backend/internal/arrapi -run 'TestPinArrAnswerShapes|TestOldAppCountsUnchanged')` exits 0. |
| REQ-010 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-02 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0. |
| REQ-011 | The command line program and its skill know the changed answers or rules of this phase (shared decisions 117, 122 and 136). | `bash fork/holyarrs-cli/check-release.sh` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | The season tools line reads `{have} of {all} aired episodes on disk`, counted over episodes whose air day is known and not after today (shared decision 44). The file rows below still list every file. | `rg -n 'aired episodes on disk' app/frontend/src/lib/core/i18n/messages/en/shows.json` prints one line. |
| REQ-008 | The AI tool list of shows carries `aired` and `aired_in_library` beside `episodes` and `in_library`. | `(go test ./app/backend/internal/ai -run TestListTools)` exits 0. |
| REQ-009 | Home and Calendar page docs, pictures and the recipe say the rule, on desktop and phone, light and dark. | `(node design-system/scripts/check.mjs)` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: With 10 aired episodes, 8 files and 2 to come, the home tile counts 10 and fills 8 of them, and the calendar reads `8 of 10 aired in the Library`.
- **SC-002**: `TestPinArrAnswerShapes` and `TestOldAppCountsUnchanged` pass.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Phase 010 and the fields of phase 005 | High | Wait for both. |
| Risk | The second home query is slow on a large Library | Med | One grouped query over indexed items, cached until files, titles or items change or an air date passes. `home_perf_test.go` must still pass. |
| Risk | The calendar query plan stops using the `items_episode` index | Med | Extend `calendar_season_counts_test.go`, which checks the plan. |
| Risk | Home, Calendar or `calendar.go` conflict with a newer release or with `011/movie-release-gate` | Low | Keep edits to added fields. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- None. The words for a person follow phase 010, whose note explains the change once.
<!-- /ANCHOR:questions -->

---


