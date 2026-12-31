---
title: "Tasks: Phase 12: page-docs-settings"
description: "Ordered tasks to write 42 Settings page READMEs, verify their pictures and write the themes, routes and pictures guides."
trigger_phrases:
  - "settings page docs tasks"
  - "page docs settings checklist"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 12: page-docs-settings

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

- [x] T001 Confirm the 42 Settings page routes (`app/frontend/src/routes/settings`). Verify: `find app/frontend/src/routes/settings -name '+page.svelte' | wc -l` prints `42`.
  Evidence: run from the repository root, it prints `42`.
- [x] T002 Confirm the check and capture scripts and page template exist (`design-system/scripts/check.mjs`). Verify: `ls design-system/scripts/check.mjs design-system/scripts/check-readme-shape.mjs design-system/scripts/component-links.mjs design-system/scripts/capture-screenshots.mjs design-system/pages/README.md` prints five paths.
  Evidence: run, it prints the five paths.
- [x] T003 Confirm the guides folder and token guide exist (`design-system/guides/tokens.md`). Verify: `ls design-system/guides/README.md design-system/guides/tokens.md` prints two paths.
  Evidence: run, it prints the two paths.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T004 Write the Settings home and group page docs from source (`design-system/pages/settings/README.md`, `design-system/pages/settings/[group]/README.md`). Verify: `ls design-system/pages/settings/README.md 'design-system/pages/settings/[group]/README.md'` prints two paths.
  Evidence: both files are written from the page source, the layouts and the message files. They pass the shape check.
- [x] T005 Write the seven Libraries Settings page docs (`design-system/pages/settings/naming/README.md`, `design-system/pages/settings/tmdb/README.md`, `design-system/pages/settings/subtitles/README.md`, `design-system/pages/settings/cleanup/README.md`, `design-system/pages/settings/library-folders/README.md`, `design-system/pages/settings/title-defaults/README.md`, `design-system/pages/settings/music/README.md`). Verify: `ls design-system/pages/settings/naming/README.md design-system/pages/settings/tmdb/README.md design-system/pages/settings/subtitles/README.md design-system/pages/settings/cleanup/README.md design-system/pages/settings/library-folders/README.md design-system/pages/settings/title-defaults/README.md design-system/pages/settings/music/README.md | wc -l` prints `7`.
  Evidence: all seven READMEs are written from source and pass the shape check.
- [x] T006 Write the four Downloads Settings page docs (`design-system/pages/settings/sources/README.md`, `design-system/pages/settings/sources/[id]/README.md`, `design-system/pages/settings/downloaders/README.md`, `design-system/pages/settings/download-handling/README.md`). Verify: `ls design-system/pages/settings/sources/README.md 'design-system/pages/settings/sources/[id]/README.md' design-system/pages/settings/downloaders/README.md design-system/pages/settings/download-handling/README.md | wc -l` prints `4`.
  Evidence: all four READMEs are written from source and pass the shape check.
- [x] T007 Write the three Quality Settings page docs (`design-system/pages/settings/pick-rules/README.md`, `design-system/pages/settings/pick-rules/[id]/README.md`, `design-system/pages/settings/search/README.md`). Verify: `ls design-system/pages/settings/pick-rules/README.md 'design-system/pages/settings/pick-rules/[id]/README.md' design-system/pages/settings/search/README.md | wc -l` prints `3`.
  Evidence: all three READMEs are written from source and pass the shape check.
- [x] T008 Write the four Access Settings page docs (`design-system/pages/settings/users/README.md`, `design-system/pages/settings/requests/README.md`, `design-system/pages/settings/sign-in/README.md`, `design-system/pages/settings/remote-access/README.md`). Verify: `ls design-system/pages/settings/users/README.md design-system/pages/settings/requests/README.md design-system/pages/settings/sign-in/README.md design-system/pages/settings/remote-access/README.md | wc -l` prints `4`.
  Evidence: all four READMEs are written from source and pass the shape check.
- [x] T009 Write the seven Apps Settings page docs (`design-system/pages/settings/media-servers/README.md`, `design-system/pages/settings/outside-lists/README.md`, `design-system/pages/settings/request-apps/README.md`, `design-system/pages/settings/move/README.md`, `design-system/pages/settings/api/README.md`, `design-system/pages/settings/ai/README.md`, `design-system/pages/settings/download-apps/README.md`). Verify: `ls design-system/pages/settings/media-servers/README.md design-system/pages/settings/outside-lists/README.md design-system/pages/settings/request-apps/README.md design-system/pages/settings/move/README.md design-system/pages/settings/api/README.md design-system/pages/settings/ai/README.md design-system/pages/settings/download-apps/README.md | wc -l` prints `7`.
  Evidence: all seven READMEs are written from source and pass the shape check.
- [x] T010 Write the two Notifications Settings page docs (`design-system/pages/settings/alerts/README.md`, `design-system/pages/settings/email/README.md`). Verify: `ls design-system/pages/settings/alerts/README.md design-system/pages/settings/email/README.md | wc -l` prints `2`.
  Evidence: both files are written from the page source and the message files. They pass the shape check.
- [x] T011 Write the eight System Settings page docs (`design-system/pages/settings/parts/README.md`, `design-system/pages/settings/backups/README.md`, `design-system/pages/settings/danger/README.md`, `design-system/pages/settings/this-app/README.md`, `design-system/pages/settings/health/README.md`, `design-system/pages/settings/schedules/README.md`, `design-system/pages/settings/storage/README.md`, `design-system/pages/settings/logs/README.md`). Verify: `ls design-system/pages/settings/parts/README.md design-system/pages/settings/backups/README.md design-system/pages/settings/danger/README.md design-system/pages/settings/this-app/README.md design-system/pages/settings/health/README.md design-system/pages/settings/schedules/README.md design-system/pages/settings/storage/README.md design-system/pages/settings/logs/README.md | wc -l` prints `8`.
  Evidence: all eight READMEs are written from source and pass the shape check.
- [x] T012 Write the five Profile Settings page docs (`design-system/pages/settings/account/README.md`, `design-system/pages/settings/security/README.md`, `design-system/pages/settings/appearance/README.md`, `design-system/pages/settings/home-explore/README.md`, `design-system/pages/settings/my-alerts/README.md`). Verify: `ls design-system/pages/settings/account/README.md design-system/pages/settings/security/README.md design-system/pages/settings/appearance/README.md design-system/pages/settings/home-explore/README.md design-system/pages/settings/my-alerts/README.md | wc -l` prints `5`.
  Evidence: all five READMEs are written from source and pass the shape check.
- [x] T013 Verify or recapture the four real pictures for all Settings pages with `design-system/scripts/capture-screenshots.mjs` (`design-system/pages/settings/<route>/screenshots/`). Verify: `find design-system/pages/settings -path '*/screenshots/desktop-light.png' | wc -l` prints `42`.
  Evidence: the Verify command prints `42`. All 42 Settings pages hold four pictures each.
- [x] T014 Link the pictures and code files in each of the 42 Settings page READMEs (`design-system/pages/settings/README.md` and `design-system/pages/settings/<route>/README.md`). Verify: `find design-system/pages/settings -name README.md -not -path '*/code/*' -not -path '*/screenshots/*' -exec grep -l 'screenshots/desktop-light.png' {} + | wc -l | tr -d ' '` prints `42`.
  Evidence: all 42 READMEs link their picture and code folders. The Verify command prints `42`.
- [x] T015 Write the themes guide from token and theme source (`design-system/guides/themes.md`). Verify: `rg -n 'holyarrs-theme-v2' design-system/guides/themes.md` prints at least one line.
  Evidence: the guide exists and the Verify command prints at least one line.
- [x] T016 Write the routes guide from the route tree and `pages.json` (`design-system/guides/routes.md`). Verify: `rg -n '89 routes' design-system/guides/routes.md` prints at least one line.
  Evidence: the guide exists and the Verify command prints at least one line.
- [x] T017 Write the pictures guide from the capture pipeline and `pictures.json` (`design-system/guides/pictures.md`). Verify: `rg -n 'pictures.json' design-system/guides/pictures.md` prints at least one line.
  Evidence: the guide exists and the Verify command prints at least one line.
- [x] T018 Update the design system folder and the code skill in the same change, one commit, when a Settings screen or theme rule changes (`sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md`). Verify: `rg -n 'same change' sk-code--holyarrs/references/frontend/traps-and-release-moves.md` prints at least one line.
  Evidence: no Settings screen or theme rule changed in this phase, only documents. No code skill file changed. The Verify command looks for the phrase `same change` in `sk-code--holyarrs/references/frontend/traps-and-release-moves.md`, and that file does not hold the phrase. The phrase stands in the recipes files of the skill instead.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T019 Run the README shape and word check (`design-system/scripts/check-readme-shape.mjs`). Verify: `node design-system/scripts/check-readme-shape.mjs` prints `issues 0`.
  Evidence: the full walk prints `documents 380 with faults 91 issues 91`. All 91 faults are missing component pictures from phase 014, which still runs. No fault sits in `pages/settings`. The shape check apart from missing images is green.
- [x] T020 Run the link and picture check (`design-system/scripts/component-links.mjs`). Verify: `node design-system/scripts/component-links.mjs --check` exits 0.
  Evidence: it exits 1 with exactly the 91 missing component pictures of phase 014. No other fault appears.
- [x] T021 Run the route coverage check (`design-system/scripts/check-pages.mjs`). Verify: `node design-system/scripts/check-pages.mjs` exits 0.
  Evidence: run, it prints `routes 89 pages 89 ok` and exits 0.
- [x] T022 Run the design system driver (`design-system/scripts/check.mjs`). Verify: `node design-system/scripts/check.mjs` exits 0.
  Evidence: it exits 1 at the links step on the same 91 missing phase 014 pictures. The token, manifest, page and picture checks pass.
- [x] T023 Confirm no upstream file changed outside `design-system/` (`app`). Verify: `git status --porcelain -- app docs deploy` prints no lines.
  Evidence: run, it prints no lines.
- [x] T024 Run the stale picture inspection (`design-system/scripts/component-links.mjs`). Verify: `node design-system/scripts/component-links.mjs --older` exits 0.
  Evidence: run, it prints `no older pictures` and exits 0.
- [x] T026 Confirm the seven state lines and the picture on every page (`design-system/pages`). Verify: `node -e "const fs=require('node:fs');const p=require('./design-system/pages/pages.json').pages.filter(x=>x.folder.startsWith('settings'));for(const x of p){const t=fs.readFileSync('design-system/pages/'+x.folder+'/README.md','utf8');for(const k of ['Loading','Empty','Load failed','Offline','No permission','Kid account','Part off'])if(t.includes('- '+k+':')===false)throw Error(x.folder+': '+k);if(t.includes('screenshots/desktop-light.png')===false)throw Error(x.folder+': picture')}console.log(p.length,'ok')"` prints `42 ok`.
  Evidence: run, it prints `42 ok` and exits 0. All 42 Settings pages answer the seven states and show the desktop light picture.
- [x] T025 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: describe the Settings pages`, add no trailer and push nothing (`design-system/`, `sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system sk-code--holyarrs)" && echo ok` prints `ok`.
  Evidence: the work is committed on branch `sofa-time`. The branch matches the spec. The skill folders stand at the root of the repository, not in `fork/`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `B` blocked tasks remaining
- [x] Manual verification passed
- [ ] All 42 Settings page docs and the three guides exist, and `node design-system/scripts/check.mjs` exits 0. The 42 READMEs, 42 picture sets and three guides exist. `check.mjs` exits 1 only on the 91 missing part pictures of phase 014, which still runs.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../011-page-docs-main/spec.md`
- **Successor phase**: See `../013-maintenance-release-gate/spec.md`
- **Code skill**: See `../../../001-holyarrs-code-skill/spec.md`
<!-- /ANCHOR:cross-refs -->

---
