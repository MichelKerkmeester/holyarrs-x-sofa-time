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

- [ ] T001 Confirm the 42 Settings page routes (`app/frontend/src/routes/settings`). Verify: `find app/frontend/src/routes/settings -name '+page.svelte' | wc -l` prints `42`.
- [ ] T002 Confirm the check and capture scripts and page template exist (`design-system/scripts/check.mjs`). Verify: `ls design-system/scripts/check.mjs design-system/scripts/check-readme-shape.mjs design-system/scripts/component-links.mjs design-system/scripts/capture-screenshots.mjs design-system/pages/README.md` prints five paths.
- [ ] T003 Confirm the guides folder and token guide exist (`design-system/guides/tokens.md`). Verify: `ls design-system/guides/README.md design-system/guides/tokens.md` prints two paths.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Write the Settings home and group page docs from source (`design-system/pages/settings/README.md`, `design-system/pages/settings/[group]/README.md`). Verify: `ls design-system/pages/settings/README.md 'design-system/pages/settings/[group]/README.md'` prints two paths.
- [ ] T005 Write the seven Libraries Settings page docs (`design-system/pages/settings/naming/README.md`, `design-system/pages/settings/tmdb/README.md`, `design-system/pages/settings/subtitles/README.md`, `design-system/pages/settings/cleanup/README.md`, `design-system/pages/settings/library-folders/README.md`, `design-system/pages/settings/title-defaults/README.md`, `design-system/pages/settings/music/README.md`). Verify: `ls design-system/pages/settings/naming/README.md design-system/pages/settings/tmdb/README.md design-system/pages/settings/subtitles/README.md design-system/pages/settings/cleanup/README.md design-system/pages/settings/library-folders/README.md design-system/pages/settings/title-defaults/README.md design-system/pages/settings/music/README.md | wc -l` prints `7`.
- [ ] T006 Write the four Downloads Settings page docs (`design-system/pages/settings/sources/README.md`, `design-system/pages/settings/sources/[id]/README.md`, `design-system/pages/settings/downloaders/README.md`, `design-system/pages/settings/download-handling/README.md`). Verify: `ls design-system/pages/settings/sources/README.md 'design-system/pages/settings/sources/[id]/README.md' design-system/pages/settings/downloaders/README.md design-system/pages/settings/download-handling/README.md | wc -l` prints `4`.
- [ ] T007 Write the three Quality Settings page docs (`design-system/pages/settings/pick-rules/README.md`, `design-system/pages/settings/pick-rules/[id]/README.md`, `design-system/pages/settings/search/README.md`). Verify: `ls design-system/pages/settings/pick-rules/README.md 'design-system/pages/settings/pick-rules/[id]/README.md' design-system/pages/settings/search/README.md | wc -l` prints `3`.
- [ ] T008 Write the four Access Settings page docs (`design-system/pages/settings/users/README.md`, `design-system/pages/settings/requests/README.md`, `design-system/pages/settings/sign-in/README.md`, `design-system/pages/settings/remote-access/README.md`). Verify: `ls design-system/pages/settings/users/README.md design-system/pages/settings/requests/README.md design-system/pages/settings/sign-in/README.md design-system/pages/settings/remote-access/README.md | wc -l` prints `4`.
- [ ] T009 Write the seven Apps Settings page docs (`design-system/pages/settings/media-servers/README.md`, `design-system/pages/settings/outside-lists/README.md`, `design-system/pages/settings/request-apps/README.md`, `design-system/pages/settings/move/README.md`, `design-system/pages/settings/api/README.md`, `design-system/pages/settings/ai/README.md`, `design-system/pages/settings/download-apps/README.md`). Verify: `ls design-system/pages/settings/media-servers/README.md design-system/pages/settings/outside-lists/README.md design-system/pages/settings/request-apps/README.md design-system/pages/settings/move/README.md design-system/pages/settings/api/README.md design-system/pages/settings/ai/README.md design-system/pages/settings/download-apps/README.md | wc -l` prints `7`.
- [ ] T010 Write the two Notifications Settings page docs (`design-system/pages/settings/alerts/README.md`, `design-system/pages/settings/email/README.md`). Verify: `ls design-system/pages/settings/alerts/README.md design-system/pages/settings/email/README.md | wc -l` prints `2`.
- [ ] T011 Write the eight System Settings page docs (`design-system/pages/settings/parts/README.md`, `design-system/pages/settings/backups/README.md`, `design-system/pages/settings/danger/README.md`, `design-system/pages/settings/this-app/README.md`, `design-system/pages/settings/health/README.md`, `design-system/pages/settings/schedules/README.md`, `design-system/pages/settings/storage/README.md`, `design-system/pages/settings/logs/README.md`). Verify: `ls design-system/pages/settings/parts/README.md design-system/pages/settings/backups/README.md design-system/pages/settings/danger/README.md design-system/pages/settings/this-app/README.md design-system/pages/settings/health/README.md design-system/pages/settings/schedules/README.md design-system/pages/settings/storage/README.md design-system/pages/settings/logs/README.md | wc -l` prints `8`.
- [ ] T012 Write the five Profile Settings page docs (`design-system/pages/settings/account/README.md`, `design-system/pages/settings/security/README.md`, `design-system/pages/settings/appearance/README.md`, `design-system/pages/settings/home-explore/README.md`, `design-system/pages/settings/my-alerts/README.md`). Verify: `ls design-system/pages/settings/account/README.md design-system/pages/settings/security/README.md design-system/pages/settings/appearance/README.md design-system/pages/settings/home-explore/README.md design-system/pages/settings/my-alerts/README.md | wc -l` prints `5`.
- [ ] T013 Verify or recapture the four real pictures for all Settings pages with `design-system/scripts/capture-screenshots.mjs` (`design-system/pages/settings/<route>/screenshots/`). Verify: `find design-system/pages/settings -path '*/screenshots/desktop-light.png' | wc -l` prints `42`.
- [ ] T014 Link the pictures and code files in each of the 42 Settings page READMEs (`design-system/pages/settings/README.md` and `design-system/pages/settings/<route>/README.md`). Verify: `find design-system/pages/settings -name README.md -not -path '*/code/*' -not -path '*/screenshots/*' -exec grep -l 'screenshots/desktop-light.png' {} + | wc -l | tr -d ' '` prints `42`.
- [ ] T015 Write the themes guide from token and theme source (`design-system/guides/themes.md`). Verify: `rg -n 'holyarrs-theme-v2' design-system/guides/themes.md` prints at least one line.
- [ ] T016 Write the routes guide from the route tree and `pages.json` (`design-system/guides/routes.md`). Verify: `rg -n '89 routes' design-system/guides/routes.md` prints at least one line.
- [ ] T017 Write the pictures guide from the capture pipeline and `pictures.json` (`design-system/guides/pictures.md`). Verify: `rg -n 'pictures.json' design-system/guides/pictures.md` prints at least one line.
- [ ] T018 Update the design system folder and the code skill in the same change, one commit, when a Settings screen or theme rule changes (`fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md`). Verify: `rg -n 'same change' fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md` prints at least one line.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T019 Run the README shape and word check (`design-system/scripts/check-readme-shape.mjs`). Verify: `node design-system/scripts/check-readme-shape.mjs` prints `issues 0`.
- [ ] T020 Run the link and picture check (`design-system/scripts/component-links.mjs`). Verify: `node design-system/scripts/component-links.mjs --check` exits 0.
- [ ] T021 Run the route coverage check (`design-system/scripts/check-pages.mjs`). Verify: `node design-system/scripts/check-pages.mjs` exits 0.
- [ ] T022 Run the design system driver (`design-system/scripts/check.mjs`). Verify: `node design-system/scripts/check.mjs` exits 0.
- [ ] T023 Confirm no upstream file changed outside `design-system/` (`app`). Verify: `git status --porcelain -- app docs deploy` prints no lines.
- [ ] T024 Run the stale picture inspection (`design-system/scripts/component-links.mjs`). Verify: `node design-system/scripts/component-links.mjs --older` exits 0.
- [ ] T026 Confirm the seven state lines and the picture on every page (`design-system/pages`). Verify: `node -e "const fs=require('node:fs');const p=require('./design-system/pages/pages.json').pages.filter(x=>x.folder.startsWith('settings'));for(const x of p){const t=fs.readFileSync('design-system/pages/'+x.folder+'/README.md','utf8');for(const k of ['Loading','Empty','Load failed','Offline','No permission','Kid account','Part off'])if(t.includes('- '+k+':')===false)throw Error(x.folder+': '+k);if(t.includes('screenshots/desktop-light.png')===false)throw Error(x.folder+': picture')}console.log(p.length,'ok')"` prints `42 ok`.
- [ ] T025 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: describe the Settings pages`, add no trailer and push nothing (`design-system/`, `fork/sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files fork/sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system fork/sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] All 42 Settings page docs and the three guides exist, and `node design-system/scripts/check.mjs` exits 0.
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
