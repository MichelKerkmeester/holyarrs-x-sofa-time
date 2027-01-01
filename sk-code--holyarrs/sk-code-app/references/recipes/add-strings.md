---
title: "Add strings"
description: "Copy-ready steps for a new visible string in the HolyArrs fork at release 1.4.26: the English message file, the helpers, the word checks, the server lines and the language packs."
trigger_phrases:
  - "holyarrs add strings recipe"
  - "holyarrs new message key"
  - "holyarrs server-lines.json"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Add strings

Every command runs from the root of the repository. The rules behind these steps stand in [the i18n reference](../frontend/i18n-and-messages.md) and [the build reference](../build-and-run.md). This recipe only assembles them.

---

## 1. OVERVIEW

### Purpose

A reader adds a visible string that the word checks, the missing-key test and the language packs all accept.

### When to Use

- A page or the server needs a new visible line.
- A word check or the missing-key test fails on a new key.
- A counted line needs its plural forms.

---

## 2. PUT THE LINE IN THE ENGLISH MESSAGE FILE

New app text goes in the English message files under `app/frontend/src/lib/core/i18n/messages/en/`, not in the page itself [SOURCE: AGENTS.md:15]. One JSON file per module merges into one English table [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:121-122]. Add the key to the file of the module that owns the screen. Name the key after its module, with dots, such as `downloads.history.empty`.

---

## 3. READ THE LINE WITH THE HELPERS

The helpers live in `app/frontend/src/lib/core/i18n/i18n.svelte.ts`:

- `t(key, vars)` returns the line and fills `{name}` slots [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:144-147].
- `tn(base, n)` returns a counted line in the right plural form [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:163-166].
- `pluralKey(base, n)` picks the plural form key for a number [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:150-154].
- `pluralOr(base, n, old, vars)` reads a counted line that was split into plural forms [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:157-160].
- `ltr(s)` keeps a path or other left-to-right text in its own order inside a right-to-left line [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:169-172].

For a line with bold, code or link markers, use the `Words` component. It renders one translated line and takes its text through `t` [SOURCE: app/frontend/src/lib/ui/Words.svelte:1-3].

---

## 4. KEEP EVERY KEY ANSWERED

A key carries at least one dot. The missing-key test fails for a literal key in the code that has no English line [SOURCE: app/frontend/src/lib/core/i18n/i18n.test.ts:35-43]. Run `npm --prefix app/frontend run test` to see it [SOURCE: app/frontend/package.json:13].

---

## 5. RUN THE WORD CHECKS

- `node scripts/page-words.mjs`, run from `app/frontend`, lists English typed straight into a page or component and fails when it finds any [SOURCE: app/frontend/scripts/page-words.mjs:2-5].
- The build runs `scripts/check-words.mjs` after `vite build` [SOURCE: app/frontend/package.json:9]. It fails on a word from its banned list [SOURCE: app/frontend/scripts/check-words.mjs:6-8]. The list stands in the script. Read it there and never copy it into a page, a message file or this skill. The same script fails when a `-webkit-backdrop-filter` line stands after `backdrop-filter` [SOURCE: app/frontend/scripts/check-words.mjs:36-37].

---

## 6. ADD SERVER LINES THE PERSON READS

Lines the server sends that a person reads go in `app/frontend/src/lib/core/i18n/messages/en/server-lines.json` [SOURCE: app/frontend/scripts/server-words.mjs:1-4]. The file holds one key per line [SOURCE: app/frontend/src/lib/core/i18n/messages/en/server-lines.json:1-2].

- Run `node scripts/server-words.mjs` from `app/frontend` to add the keys for new lines, then review the diff by hand [SOURCE: app/frontend/scripts/server-words.mjs:5].
- Run `node scripts/server-words.mjs --check` to write nothing and fail when the server sends a line the file lacks [SOURCE: app/frontend/scripts/server-words.mjs:6-7]. The check branch stands at the end of the script [SOURCE: app/frontend/scripts/server-words.mjs:753-762]. The i18n tests run it.

---

## 7. LEAVE THE OTHER LANGUAGES TO THEIR PACKS

Other languages live in HolyArrs/HolyArrs-Languages, not in this repository. Their packs for a version must be published before the release [SOURCE: AGENTS.md:17]. Do not add a translated file here.

- `node scripts/pack-lang.mjs` writes one pack per language into `lang-out/` and writes `fit.json` into `src/lib/core/i18n/packs/` [SOURCE: app/frontend/scripts/pack-lang.mjs:21-22] [SOURCE: app/frontend/scripts/pack-lang.mjs:61]. The `fit` hash names the key list a pack was built from [SOURCE: app/frontend/scripts/pack-lang.mjs:34].
- `node scripts/check-lang.mjs <lang>` checks one language against English: every key present, the same `{placeholders}` and `<markers>` [SOURCE: app/frontend/scripts/check-lang.mjs:1-3].

---

## 8. RUN THE CHECKS

From the root of the repository:

```sh
npm --prefix app/frontend run test
npm --prefix app/frontend run build
```

The build script runs the vendor step, the language pack step, the build itself, the word check and the precompress step, in that order [SOURCE: app/frontend/package.json:9]. The usual checks stand in the root `AGENTS.md` [SOURCE: AGENTS.md:40-50]. Build and test from a clone whose path has no spaces. See the page recipe for why.
