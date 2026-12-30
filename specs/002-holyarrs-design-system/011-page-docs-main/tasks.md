---
title: "Tasks: Phase 11: page-docs-main"
description: "Ordered tasks to write 47 main page READMEs and capture four real pictures per page."
trigger_phrases:
  - "main page docs tasks"
  - "page docs main checklist"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 11: page-docs-main

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable |
| `B` | Blocked |

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Every command runs from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the 47 non-Settings page routes (`app/frontend/src/routes`). Verify: `find app/frontend/src/routes -name '+page.svelte' -not -path '*/settings/*' | wc -l` prints `47`.
- [ ] T002 Confirm the check and capture scripts exist (`design-system/scripts/check.mjs`). Verify: `ls design-system/scripts/check.mjs design-system/scripts/check-readme-shape.mjs design-system/scripts/component-links.mjs design-system/scripts/check-pages.mjs design-system/scripts/capture-screenshots.mjs` prints five paths.
- [ ] T003 Confirm the page skeleton and throwaway demo setup exist (`app/tests/setups/design-system.mjs`). Verify: `ls app/tests/setups/design-system.mjs design-system/pages/README.md` prints two paths.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Write the Home, Explore and Popular page docs from source (`design-system/pages/home/README.md`, `design-system/pages/explore/README.md`, `design-system/pages/popular/README.md`). Verify: `ls design-system/pages/home/README.md design-system/pages/explore/README.md design-system/pages/popular/README.md` prints three paths.
- [ ] T005 Write the Search, Title, People and Calendar page docs from source (`design-system/pages/search/README.md`, `design-system/pages/title/[kind]/[tmdb]/README.md`, `design-system/pages/people/[id]/README.md`, `design-system/pages/calendar/README.md`). Verify: `ls design-system/pages/search/README.md 'design-system/pages/title/[kind]/[tmdb]/README.md' 'design-system/pages/people/[id]/README.md' design-system/pages/calendar/README.md` prints four paths.
- [ ] T006 Write the Library main page docs from source (`design-system/pages/library/README.md`, `design-system/pages/library/[id]/README.md`, `design-system/pages/library/[id]/albums/[album]/README.md`, `design-system/pages/library/collections/[id]/README.md`). Verify: `ls design-system/pages/library/README.md 'design-system/pages/library/[id]/README.md' 'design-system/pages/library/[id]/albums/[album]/README.md' 'design-system/pages/library/collections/[id]/README.md'` prints four paths.
- [ ] T007 Write the ten Library tool page docs from source (`design-system/pages/library/copies/README.md`, `design-system/pages/library/deleted/README.md`, `design-system/pages/library/held/README.md`, `design-system/pages/library/import/README.md`, `design-system/pages/library/import-files/README.md`, `design-system/pages/library/leaving-soon/README.md`, `design-system/pages/library/missing-subtitles/README.md`, `design-system/pages/library/rename/README.md`, `design-system/pages/library/stats/README.md`, `design-system/pages/library/turned-down/README.md`). Verify: `ls design-system/pages/library/copies/README.md design-system/pages/library/deleted/README.md design-system/pages/library/held/README.md design-system/pages/library/import/README.md design-system/pages/library/import-files/README.md design-system/pages/library/leaving-soon/README.md design-system/pages/library/missing-subtitles/README.md design-system/pages/library/rename/README.md design-system/pages/library/stats/README.md design-system/pages/library/turned-down/README.md | wc -l` prints `10`.
- [ ] T008 Write the five Downloads page docs from source (`design-system/pages/downloads/README.md`, `design-system/pages/downloads/decide/README.md`, `design-system/pages/downloads/groups/README.md`, `design-system/pages/downloads/history/README.md`, `design-system/pages/downloads/turned-down/README.md`). Verify: `ls design-system/pages/downloads/README.md design-system/pages/downloads/decide/README.md design-system/pages/downloads/groups/README.md design-system/pages/downloads/history/README.md design-system/pages/downloads/turned-down/README.md | wc -l` prints `5`.
- [ ] T009 Write the five Add-ons page docs from source (`design-system/pages/add-ons/README.md`, `design-system/pages/add-ons/[plugin]/[page]/README.md`, `design-system/pages/add-ons/indexers/README.md`, `design-system/pages/add-ons/languages/README.md`, `design-system/pages/add-ons/themes/README.md`). Verify: `ls design-system/pages/add-ons/README.md 'design-system/pages/add-ons/[plugin]/[page]/README.md' design-system/pages/add-ons/indexers/README.md design-system/pages/add-ons/languages/README.md design-system/pages/add-ons/themes/README.md | wc -l` prints `5`.
- [ ] T010 Write the four Music page docs from source (`design-system/pages/music/[kind=musicpage]/[slug]/README.md`, `design-system/pages/music/album/[mbid]/README.md`, `design-system/pages/music/artist/[mbid]/README.md`, `design-system/pages/music/genre/[slug]/README.md`). Verify: `ls 'design-system/pages/music/[kind=musicpage]/[slug]/README.md' 'design-system/pages/music/album/[mbid]/README.md' 'design-system/pages/music/artist/[mbid]/README.md' 'design-system/pages/music/genre/[slug]/README.md' | wc -l` prints `4`.
- [ ] T011 Write the Requests and AI page docs from source (`design-system/pages/requests/README.md`, `design-system/pages/requests/reports/README.md`, `design-system/pages/ai/README.md`, `design-system/pages/ai/approve/README.md`). Verify: `ls design-system/pages/requests/README.md design-system/pages/requests/reports/README.md design-system/pages/ai/README.md design-system/pages/ai/approve/README.md | wc -l` prints `4`.
- [ ] T012 Write the Account, Activity, Dev UI, Health, Invite, Login, Plex-done and Welcome page docs from source (`design-system/pages/account/README.md`, `design-system/pages/activity/playback/README.md`, `design-system/pages/dev/ui/README.md`, `design-system/pages/health/README.md`, `design-system/pages/invite/[token]/README.md`, `design-system/pages/login/README.md`, `design-system/pages/plex-done/README.md`, `design-system/pages/welcome/README.md`). Verify: `ls design-system/pages/account/README.md design-system/pages/activity/playback/README.md design-system/pages/dev/ui/README.md design-system/pages/health/README.md 'design-system/pages/invite/[token]/README.md' design-system/pages/login/README.md design-system/pages/plex-done/README.md design-system/pages/welcome/README.md | wc -l` prints `8`.
- [ ] T013 Check the four pictures of all 47 main pages from phase 005 and recapture only a stale or wrong one with `design-system/scripts/capture-screenshots.mjs --apply --only <folder>` (`design-system/pages/<route>/screenshots/`). Verify: `find design-system/pages -path '*/screenshots/desktop-light.png' -not -path '*/settings/*' | wc -l` prints `47`.
- [ ] T014 Link the desktop and phone pictures and the code files in each of the 47 page READMEs (`design-system/pages/<route>/README.md`). Verify: `node -e "const fs=require('node:fs');const p=require('./design-system/pages/pages.json').pages.filter(x=>x.folder.startsWith('settings')===false);for(const x of p)if(fs.readFileSync('design-system/pages/'+x.folder+'/README.md','utf8').includes('screenshots/desktop-light.png')===false)throw Error(x.folder);console.log(p.length)"` prints `47`.
- [ ] T015 Update the design system folder and the code skill in the same change, one commit, when a page screen or rule changes (`fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`). Verify: `rg -n 'same change' fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md` prints at least one line.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T016 Run the README shape and word check (`design-system/scripts/check-readme-shape.mjs`). Verify: `node design-system/scripts/check-readme-shape.mjs` prints `issues 0`.
- [ ] T017 Run the link and picture check (`design-system/scripts/component-links.mjs`). Verify: `node design-system/scripts/component-links.mjs --check` exits 0.
- [ ] T018 Run the route coverage check (`design-system/scripts/check-pages.mjs`). Verify: `node design-system/scripts/check-pages.mjs` exits 0.
- [ ] T019 Run the design system driver (`design-system/scripts/check.mjs`). Verify: `node design-system/scripts/check.mjs` exits 0.
- [ ] T020 Confirm no upstream file changed outside `design-system/` (`app`). Verify: `git status --porcelain -- app docs deploy` prints no lines.
- [ ] T022 Confirm the seven state lines and the picture on every page (`design-system/pages`). Verify: `node -e "const fs=require('node:fs');const p=require('./design-system/pages/pages.json').pages.filter(x=>x.folder.startsWith('settings')===false);for(const x of p){const t=fs.readFileSync('design-system/pages/'+x.folder+'/README.md','utf8');for(const k of ['Loading','Empty','Load failed','Offline','No permission','Kid account','Part off'])if(t.includes('- '+k+':')===false)throw Error(x.folder+': '+k);if(t.includes('screenshots/desktop-light.png')===false)throw Error(x.folder+': picture')}console.log(p.length,'ok')"` prints `47 ok`.
- [ ] T021 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: describe the main pages`, add no trailer and push nothing (`design-system/`, `fork/sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files fork/sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system fork/sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] All 47 main page folders hold a README and four real pictures, and `node design-system/scripts/check.mjs` exits 0.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../010-icons-guides-front-pages/spec.md`
- **Successor phase**: See `../012-page-docs-settings/spec.md`
- **Code skill**: See `../../../001-holyarrs-code-skill/spec.md`
<!-- /ANCHOR:cross-refs -->

---
