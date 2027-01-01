---
title: "HolyArrs Frontend Traps and Release Moves"
description: "The known frontend traps, the design system sync rule and what to refresh after a release move, for HolyArrs 1.4.26."
trigger_phrases:
  - "holyarrs frontend traps"
  - "holyarrs release move repin"
  - "holyarrs design system sync rule"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Frontend Traps and Release Moves

Open this before a frontend change and after a release move.

---

## 1. OVERVIEW

### Purpose

A reader avoids the known frontend traps before a change and refreshes every cited line after a release move. The design system sync rule sits between the two jobs.

### When to Use

- A frontend change starts and its traps must be known first.
- A release move just finished and the cited lines must be refreshed.

---

## 2. TRAPS

1. `lib/core` is full. The cap is 41 code files and only the `i18n` and `trailer` subfolders are allowed. Put new shared code in a module folder. [SOURCE: app/frontend/src/lib/core/structure.test.ts:4] [SOURCE: app/frontend/src/lib/core/structure.test.ts:75-81]
2. Route tests live only in `routes/(home)/`, `routes/(frame)/` and `routes/settings/(home)/`. [SOURCE: app/frontend/src/lib/core/structure.test.ts:5] [SOURCE: app/frontend/src/lib/core/structure.test.ts:65-69]
3. English typed straight into a page or component fails `page-words.mjs`. Put new text in the English message files. [SOURCE: app/frontend/scripts/page-words.mjs:2-5]
4. A key used in code without an English line fails `i18n.test.ts`. [SOURCE: app/frontend/src/lib/core/i18n/i18n.test.ts:35-43]
5. A language pack fits the key list it was built from. Rebuild the packs after the keys change. [SOURCE: app/frontend/scripts/pack-lang.mjs:33-34]
6. `check-words.mjs` fails the build on words the app does not use and on a wrong `backdrop-filter` line order. Read the script for the list. Do not copy the list into other files. [SOURCE: app/frontend/scripts/check-words.mjs:1-2] [SOURCE: app/frontend/scripts/check-words.mjs:35-39]
7. A new Playwright spec does not run until a project names it in `testMatch`. [SOURCE: app/frontend/playwright.config.ts:38-42]
8. No guard hook exists. `hooks.client.ts` holds only the error handler and `hooks.server.ts` only a font preload. Permission checks live in the pages. [SOURCE: app/frontend/src/hooks.client.ts:1-10] [SOURCE: app/frontend/src/hooks.server.ts:1-10]
9. Old store syntax is absent. No file under `app/frontend/src` imports `svelte/store` or `$app/stores` or uses `export let`. Checked at release 1.4.26 with `rg -l 'svelte/store|\$app/stores|export let' app/frontend/src`, which prints nothing. New state uses runes.
10. CSS uses logical properties and `--dir`. A physical `left` or `right` breaks right-to-left languages. [SOURCE: app/frontend/src/app.css:6-8] [SOURCE: app/frontend/src/routes/(frame)/settings-content.css:47-48]
11. A `lib/ui` part needs two or more module users. [SOURCE: app/frontend/src/lib/ui/ui-usage.test.ts:7-16]

---

## 3. DESIGN SYSTEM SYNC RULE

When a screen or shared rule changes, update `design-system/` and `sk-code--holyarrs/` in the same change. `design-system/` is the companion design folder. Its own docs start at `design-system/README.md` [SOURCE: design-system/README.md:1-3]. The upstream source at release 1.4.26 stays the citation base for the code lines this skill cites. Name a concept part early in `design-system/planned.json` and `design-system/planned.md`. A planned part stays out of the real manifests until its code exists. After an interface change, run the Refresh step of `design-system/guides/keeping-it-true.md`. After a release move, follow the release baseline step of `design-system/guides/releases.md`.

---

## 4. RELEASE MOVES

`fork/repin.sh` moves the fork to a newer HolyArrs release and keeps our own commits on top.

- It works on the branch `sofa-time` and refuses a dirty tree. [SOURCE: fork/repin.sh:11] [SOURCE: fork/repin.sh:16-19]
- It refuses a release that is not newer than the current base. [SOURCE: fork/repin.sh:40]
- A conflict aborts the move and puts everything back. [SOURCE: fork/repin.sh:43-47]
- It never pushes. [SOURCE: fork/repin.sh:7]
- The repin commands stand in `fork/README.md`. [SOURCE: fork/README.md:14-23]

After a move:

1. Reopen every cited file and refresh the line ranges.
2. Recount the message files, the keys, the Vitest files and the Playwright specs. Write the counting command beside each count.
3. Refresh the phone audit page list.
4. Bump the changelog.
5. Rerun the skill contract check and the citation checks.
6. Do not hand-merge generated files such as `openapi.json` or the route snapshots.

---

## 5. SOURCES

All paths are from the root of the repository at release 1.4.26.

- `app/frontend/src/lib/core/structure.test.ts` lines 4-5, 65-69, 75-81
- `app/frontend/scripts/page-words.mjs` lines 2-5
- `app/frontend/src/lib/core/i18n/i18n.test.ts` lines 35-43
- `app/frontend/scripts/pack-lang.mjs` lines 33-34
- `app/frontend/scripts/check-words.mjs` lines 1-2, 35-39
- `app/frontend/playwright.config.ts` lines 38-42
- `app/frontend/src/hooks.client.ts` lines 1-10
- `app/frontend/src/hooks.server.ts` lines 1-10
- `app/frontend/src/app.css` lines 6-8
- `app/frontend/src/routes/(frame)/settings-content.css` lines 47-48
- `app/frontend/src/lib/ui/ui-usage.test.ts` lines 7-16
- `design-system/README.md` lines 1-3
- `fork/repin.sh` lines 7, 11, 16-19, 40, 43-47
- `fork/README.md` lines 14-23
