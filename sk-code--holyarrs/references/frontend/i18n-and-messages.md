---
title: "Frontend i18n and messages"
description: "How HolyArrs frontend text works: the English message files, the counts, the t and plural helpers, the word checks and the external language packs."
trigger_phrases:
  - "holyarrs i18n messages"
  - "holyarrs message files"
  - "holyarrs page-words"
  - "holyarrs language packs"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Frontend i18n and messages

Rules for app text in `app/frontend`. Every rule cites the file and lines that show it at release 1.4.26.

---

## 1. OVERVIEW

### Purpose

A reader can add a visible line, read it back with the right helper and prove the word checks pass. The counts of files and keys are pinned with the commands that print them.

### When to Use

- A change adds or rewords a line a person reads.
- A key fails the missing-key test or a page fails the word check.
- A release move changes the file and key counts.

---

## 2. ONE ENGLISH FILE PER MODULE

English text lives in one JSON file per module under `app/frontend/src/lib/core/i18n/messages/en/`. The files merge with `import.meta.glob` [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:121-122]. New app text goes in these files, not in the page itself [SOURCE: AGENTS.md:15].

At release 1.4.26 there are 62 English message files and 15,591 keys. Count the files with:

```bash
find app/frontend/src/lib/core/i18n/messages/en -name '*.json' | wc -l
```

This prints 62. Count the keys with:

```bash
jq -s 'add | length' app/frontend/src/lib/core/i18n/messages/en/*.json
```

This prints 15591. Recount both after a release move.

---

## 3. KEYS ARE DOTTED NAMESPACES

A key carries at least one dot, such as `ui.sheet.close`. The missing-key test reads only keys with that shape [SOURCE: app/frontend/src/lib/core/i18n/i18n.test.ts:39]. Name a new key after its module or part.

---

## 4. HELPERS

All helpers live in `lib/core/i18n/i18n.svelte.ts`.

- `t` returns the line for a key and fills `{name}` slots [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:144-147].
- `pluralKey` picks the plural form key for a number [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:150-154].
- `pluralOr` reads a counted line that was split into plural forms [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:157-160].
- `tn` returns a counted line in the right plural form [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:163-166].
- `ltr` keeps a path or other left-to-right text in its own order inside a right-to-left line [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:169-172].

The current language is a `$state` record [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:128-132]. The right-to-left locales are listed in one set [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:119].

The `Words` component renders one translated line with bold, code and link markers. It takes a key, vars and links [SOURCE: app/frontend/src/lib/ui/Words.svelte:1-24].

---

## 5. CHECKS THAT GUARD THE TEXT

- A literal key with no English line fails `i18n.test.ts` [SOURCE: app/frontend/src/lib/core/i18n/i18n.test.ts:34-44].
- English typed straight into a page fails `page-words`. The script lists what it finds and fails when there is any [SOURCE: app/frontend/scripts/page-words.mjs:2-5]. The test runs it [SOURCE: app/frontend/src/lib/core/i18n/page-words.test.ts:6-9].
- `check-words.mjs` fails the build when source or built files use a word on the banned list [SOURCE: app/frontend/scripts/check-words.mjs:1-2]. Read the list in the script. Do not copy it into docs.
- `check-lang.mjs` compares one language's files against English: every key present, same placeholders and markers [SOURCE: app/frontend/scripts/check-lang.mjs:1].
- `server-words.mjs` builds `server-lines.json`, the English lines the server sends that a person reads [SOURCE: app/frontend/scripts/server-words.mjs:1-6]. Its test runs the script with `--check` and fails when the file would change [SOURCE: app/frontend/src/lib/core/i18n/server-words.test.ts:305-315].

---

## 6. LANGUAGE PACKS

Languages other than English ship as packs. `pack-lang.mjs` writes one pack per language [SOURCE: app/frontend/scripts/pack-lang.mjs:40-53]. A pack fits only the key list it was built from [SOURCE: app/frontend/scripts/pack-lang.mjs:33-34]. When the English keys change, the packs must be rebuilt.

The packs themselves live outside this repository, in HolyArrs/HolyArrs-Languages. They must be published before the release [SOURCE: AGENTS.md:17].

---

## 7. SOURCES

- AGENTS.md, lines 15 and 17
- app/frontend/src/lib/core/i18n/i18n.svelte.ts, lines 119, 121-122, 128-132, 144-147, 150-154, 157-160, 163-166 and 169-172
- app/frontend/src/lib/core/i18n/i18n.test.ts, lines 34-44
- app/frontend/src/lib/core/i18n/page-words.test.ts, lines 6-9
- app/frontend/src/lib/core/i18n/server-words.test.ts, lines 305-315
- app/frontend/src/lib/ui/Words.svelte, lines 1-24
- app/frontend/scripts/page-words.mjs, lines 2-5
- app/frontend/scripts/pack-lang.mjs, lines 33-34 and 40-53
- app/frontend/scripts/check-words.mjs, lines 1-2
- app/frontend/scripts/check-lang.mjs, line 1
- app/frontend/scripts/server-words.mjs, lines 1-6
