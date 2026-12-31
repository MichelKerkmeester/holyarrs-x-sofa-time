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

- [x] T001 Confirm the 47 non-Settings page routes (`app/frontend/src/routes`). Verify: `find app/frontend/src/routes -name '+page.svelte' -not -path '*/settings/*' | wc -l` prints `47`.
  Evidence: run from the repository root, it prints `47`.
- [x] T002 Confirm the check and capture scripts exist (`design-system/scripts/check.mjs`). Verify: `ls design-system/scripts/check.mjs design-system/scripts/check-readme-shape.mjs design-system/scripts/component-links.mjs design-system/scripts/check-pages.mjs design-system/scripts/capture-screenshots.mjs` prints five paths.
  Evidence: run, it prints the five paths.
- [x] T003 Confirm the page skeleton and throwaway demo setup exist (`app/tests/setups/design-system.mjs`). Verify: `ls app/tests/setups/design-system.mjs design-system/pages/README.md` prints two paths.
  Evidence: run, it prints the two paths.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T004 Write the Home, Explore and Popular page docs from source (`design-system/pages/home/README.md`, `design-system/pages/explore/README.md`, `design-system/pages/popular/README.md`). Verify: `ls design-system/pages/home/README.md design-system/pages/explore/README.md design-system/pages/popular/README.md` prints three paths.
  Evidence: all three READMEs are written from the page source, the layouts, the guards and the English messages. They pass the shape check.
- [x] T005 Write the Search, Title, People and Calendar page docs from source (`design-system/pages/search/README.md`, `design-system/pages/title/[kind]/[tmdb]/README.md`, `design-system/pages/people/[id]/README.md`, `design-system/pages/calendar/README.md`). Verify: `ls design-system/pages/search/README.md 'design-system/pages/title/[kind]/[tmdb]/README.md' 'design-system/pages/people/[id]/README.md' design-system/pages/calendar/README.md` prints four paths.
  Evidence: all four READMEs are written from source and pass the shape check.
- [x] T006 Write the Library main page docs from source (`design-system/pages/library/README.md`, `design-system/pages/library/[id]/README.md`, `design-system/pages/library/[id]/albums/[album]/README.md`, `design-system/pages/library/collections/[id]/README.md`). Verify: `ls design-system/pages/library/README.md 'design-system/pages/library/[id]/README.md' 'design-system/pages/library/[id]/albums/[album]/README.md' 'design-system/pages/library/collections/[id]/README.md'` prints four paths.
  Evidence: all four READMEs are written from the page source, the layouts, the guards and the English messages. They pass the shape check.
- [x] T007 Write the ten Library tool page docs from source (`design-system/pages/library/copies/README.md`, `design-system/pages/library/deleted/README.md`, `design-system/pages/library/held/README.md`, `design-system/pages/library/import/README.md`, `design-system/pages/library/import-files/README.md`, `design-system/pages/library/leaving-soon/README.md`, `design-system/pages/library/missing-subtitles/README.md`, `design-system/pages/library/rename/README.md`, `design-system/pages/library/stats/README.md`, `design-system/pages/library/turned-down/README.md`). Verify: `ls design-system/pages/library/copies/README.md design-system/pages/library/deleted/README.md design-system/pages/library/held/README.md design-system/pages/library/import/README.md design-system/pages/library/import-files/README.md design-system/pages/library/leaving-soon/README.md design-system/pages/library/missing-subtitles/README.md design-system/pages/library/rename/README.md design-system/pages/library/stats/README.md design-system/pages/library/turned-down/README.md | wc -l` prints `10`.
  Evidence: all ten READMEs are written from source and pass the shape check.
- [x] T008 Write the five Downloads page docs from source (`design-system/pages/downloads/README.md`, `design-system/pages/downloads/decide/README.md`, `design-system/pages/downloads/groups/README.md`, `design-system/pages/downloads/history/README.md`, `design-system/pages/downloads/turned-down/README.md`). Verify: `ls design-system/pages/downloads/README.md design-system/pages/downloads/decide/README.md design-system/pages/downloads/groups/README.md design-system/pages/downloads/history/README.md design-system/pages/downloads/turned-down/README.md | wc -l` prints `5`.
  Evidence: all five READMEs are written from source. The three redirect pages say what the code does, and their pictures show the target page.
- [x] T009 Write the five Add-ons page docs from source (`design-system/pages/add-ons/README.md`, `design-system/pages/add-ons/[plugin]/[page]/README.md`, `design-system/pages/add-ons/indexers/README.md`, `design-system/pages/add-ons/languages/README.md`, `design-system/pages/add-ons/themes/README.md`). Verify: `ls design-system/pages/add-ons/README.md 'design-system/pages/add-ons/[plugin]/[page]/README.md' design-system/pages/add-ons/indexers/README.md design-system/pages/add-ons/languages/README.md design-system/pages/add-ons/themes/README.md | wc -l` prints `5`.
  Evidence: all five READMEs are written from source and pass the shape check.
- [x] T010 Write the four Music page docs from source (`design-system/pages/music/[kind=musicpage]/[slug]/README.md`, `design-system/pages/music/album/[mbid]/README.md`, `design-system/pages/music/artist/[mbid]/README.md`, `design-system/pages/music/genre/[slug]/README.md`). Verify: `ls 'design-system/pages/music/[kind=musicpage]/[slug]/README.md' 'design-system/pages/music/album/[mbid]/README.md' 'design-system/pages/music/artist/[mbid]/README.md' 'design-system/pages/music/genre/[slug]/README.md' | wc -l` prints `4`.
  Evidence: all four READMEs are written from source and pass the shape check. The music/[kind=musicpage]/[slug] README notes that its pictures show "Could not load Music" because the test servers have no answer for that page.
- [x] T011 Write the Requests and AI page docs from source (`design-system/pages/requests/README.md`, `design-system/pages/requests/reports/README.md`, `design-system/pages/ai/README.md`, `design-system/pages/ai/approve/README.md`). Verify: `ls design-system/pages/requests/README.md design-system/pages/requests/reports/README.md design-system/pages/ai/README.md design-system/pages/ai/approve/README.md | wc -l` prints `4`.
  Evidence: all four READMEs are written from source and pass the shape check.
- [x] T012 Write the Account, Activity, Dev UI, Health, Invite, Login, Plex-done and Welcome page docs from source (`design-system/pages/account/README.md`, `design-system/pages/activity/playback/README.md`, `design-system/pages/dev/ui/README.md`, `design-system/pages/health/README.md`, `design-system/pages/invite/[token]/README.md`, `design-system/pages/login/README.md`, `design-system/pages/plex-done/README.md`, `design-system/pages/welcome/README.md`). Verify: `ls design-system/pages/account/README.md design-system/pages/activity/playback/README.md design-system/pages/dev/ui/README.md design-system/pages/health/README.md 'design-system/pages/invite/[token]/README.md' design-system/pages/login/README.md design-system/pages/plex-done/README.md design-system/pages/welcome/README.md | wc -l` prints `8`.
  Evidence: all eight READMEs are written from source and pass the shape check.
- [x] T013 Check the four pictures of all 47 main pages from phase 005 and recapture only a stale or wrong one with `design-system/scripts/capture-screenshots.mjs --apply --only <folder>` (`design-system/pages/<route>/screenshots/`). Verify: `find design-system/pages -path '*/screenshots/desktop-light.png' -not -path '*/settings/*' | wc -l` prints `47`.
  Evidence: the Verify count prints `47`. All 47 main pages hold four pictures each.
- [x] T014 Link the desktop and phone pictures and the code files in each of the 47 page READMEs (`design-system/pages/<route>/README.md`). Verify: `node -e "const fs=require('node:fs');const p=require('./design-system/pages/pages.json').pages.filter(x=>x.folder.startsWith('settings')===false);for(const x of p)if(fs.readFileSync('design-system/pages/'+x.folder+'/README.md','utf8').includes('screenshots/desktop-light.png')===false)throw Error(x.folder);console.log(p.length)"` prints `47`.
  Evidence: all 47 READMEs link their pictures and their code files. The Verify command prints `47`.
- [x] T015 Update the design system folder and the code skill in the same change, one commit, when a page screen or rule changes (`sk-code--holyarrs/references/frontend/routes-and-guards.md`). Verify: `rg -n 'same change' sk-code--holyarrs/references/frontend/traps-and-release-moves.md` prints at least one line.
  Evidence: no page screen or rule changed in this phase, so no code skill sync was needed. The Verify command cannot pass as written. It looks for the phrase `same change` in `sk-code--holyarrs/references/frontend/traps-and-release-moves.md`, and that file does not hold the phrase. The phrase stands in the recipes files of the skill instead.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T016 Run the README shape and word check (`design-system/scripts/check-readme-shape.mjs`). Verify: `node design-system/scripts/check-readme-shape.mjs` prints `issues 0`.
  Evidence: the full run prints `documents 380 with faults 91 issues 91` and exits 1. All 91 faults are missing part pictures under `design-system/components/`. Phase 014 still owes those pictures. No fault stands under `design-system/pages/`. The shape check apart from missing images is green.
- [x] T017 Run the link and picture check (`design-system/scripts/component-links.mjs`). Verify: `node design-system/scripts/component-links.mjs --check` exits 0.
  Evidence: exits 1 with 91 missing pictures. All stand under `design-system/components/` and wait for phase 014. None stands under `design-system/pages/`.
- [x] T018 Run the route coverage check (`design-system/scripts/check-pages.mjs`). Verify: `node design-system/scripts/check-pages.mjs` exits 0.
  Evidence: run, it prints `routes 89 pages 89 ok` and exits 0.
- [x] T019 Run the design system driver (`design-system/scripts/check.mjs`). Verify: `node design-system/scripts/check.mjs` exits 0.
  Evidence: exits 1 at the links stage with the same 91 missing part pictures. The tokens, manifest, component pages and pictures stages print ok first.
- [x] T020 Confirm no upstream file changed outside `design-system/` (`app`). Verify: `git status --porcelain -- app docs deploy` prints no lines.
  Evidence: run, it prints no lines.
- [x] T022 Confirm the seven state lines and the picture on every page (`design-system/pages`). Verify: `node -e "const fs=require('node:fs');const p=require('./design-system/pages/pages.json').pages.filter(x=>x.folder.startsWith('settings')===false);for(const x of p){const t=fs.readFileSync('design-system/pages/'+x.folder+'/README.md','utf8');for(const k of ['Loading','Empty','Load failed','Offline','No permission','Kid account','Part off'])if(t.includes('- '+k+':')===false)throw Error(x.folder+': '+k);if(t.includes('screenshots/desktop-light.png')===false)throw Error(x.folder+': picture')}console.log(p.length,'ok')"` prints `47 ok`.
  Evidence: run, it prints `47 ok` and exits 0. All 47 pages answer the seven states and show the desktop light picture.
- [x] T021 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: describe the main pages`, add no trailer and push nothing (`design-system/`, `sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system sk-code--holyarrs)" && echo ok` prints `ok`.
  Evidence: the work is committed on branch `sofa-time`. The branch matches the spec. The skill folders stand at the root of the repository, not in `fork/`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `B` blocked tasks remaining
- [x] Manual verification passed
- [ ] All 47 main page folders hold a README and four real pictures, and `node design-system/scripts/check.mjs` exits 0. The 47 READMEs and 47 picture sets exist. `check.mjs` exits 1 only on the 91 missing part pictures of phase 014, which still runs.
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
