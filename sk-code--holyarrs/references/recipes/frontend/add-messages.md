---
title: "Recipe: add messages"
description: "Copy-ready steps for new HolyArrs frontend text. It names the English message file, the dotted key shape, the t, Words, tn and ltr helpers, the server lines and the word and pack checks."
trigger_phrases:
  - "holyarrs add messages"
  - "holyarrs new message key recipe"
  - "holyarrs i18n text steps"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Recipe: add messages

Replace `<module>` and `<key>` with the real names. The rules behind the steps live in [i18n and messages](../../frontend/i18n-and-messages.md). This recipe lists the files to touch and the checks to run.

---

## 1. OVERVIEW

### Purpose

A reader adds frontend text that the missing-key test, the word checks and the language packs all accept.

### When to Use

- A change adds text a person reads.
- A page or component needs a translated line, a plural or a marked-up line.
- The server sends a new line that needs its server-lines key.

---

## 2. PUT THE LINE IN THE ENGLISH MESSAGE FILE

Add the key to `app/frontend/src/lib/core/i18n/messages/en/<module>.json`. New app text goes in the English message files, not in the page [SOURCE: AGENTS.md:15]. There is one file per module, and the app merges them by glob [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:121-122]. Create the file when the module has none yet. See [add-a-module](./add-a-module.md).

---

## 3. NAME THE KEY AS A DOTTED NAMESPACE

A key carries at least one dot, such as `ui.sheet.close`. The missing-key test reads only keys with that shape [SOURCE: app/frontend/src/lib/core/i18n/i18n.test.ts:39]. Name the key after its module or part, such as `<module>.page.title`.

---

## 4. READ THE LINE WITH `t`

Use `t(key, vars)` to read a line and fill `{name}` slots [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:144-147]:

```svelte
<h1>{t('<module>.page.title')}</h1>
<p>{t('<module>.page.hello', { name: person.name })}</p>
```

---

## 5. USE `Words` FOR MARKED-UP LINES

A line with bold, code or link markers goes through the `Words` component. It takes a key, vars and links [SOURCE: app/frontend/src/lib/ui/Words.svelte:6-22]:

```svelte
<script lang="ts">
	import Words from '#lib/ui/Words.svelte';
</script>

<Words key="<module>.page.help" vars={{ name }} links={{ a: '/settings/danger' }} />
```

Pages import `Words` through the `#lib/ui` path [SOURCE: app/frontend/src/routes/settings/tmdb/+page.svelte:2].

---

## 6. USE `tn` FOR COUNTS

`tn(base, n)` returns a counted line in the right plural form [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:163-166]. `pluralKey` picks the form key for a number [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:150-154]. `pluralOr` reads a counted line that was split into plural forms [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:157-160]. Write every plural form in the English file, such as `<module>.count.one` and `<module>.count.other`.

---

## 7. KEEP LEFT-TO-RIGHT TEXT IN ORDER WITH `ltr`

A path or other left-to-right text inside a right-to-left line goes through `ltr` [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:169-172]. The right-to-left locales sit in one set [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:119].

---

## 8. ADD SERVER-SENT LINES WITH THE SCRIPT

Lines the server sends sit in `app/frontend/src/lib/core/i18n/messages/en/server-lines.json`. Do not add a new line to that file by hand. Run the script from `app/frontend` [SOURCE: app/frontend/scripts/server-words.mjs:5]:

```bash
node scripts/server-words.mjs
```

A run only adds keys for new lines. Reword an old line by editing its value by hand [SOURCE: app/frontend/scripts/server-words.mjs:8-9].

---

## 9. RUN THE WORD AND PACK CHECKS

From `app/frontend`:

```bash
node scripts/page-words.mjs
node scripts/check-words.mjs
node scripts/check-lang.mjs <lang>
node scripts/pack-lang.mjs
node scripts/server-words.mjs --check
npm run test
```

- `page-words.mjs` lists English typed straight into a page and fails when there is any [SOURCE: app/frontend/scripts/page-words.mjs:5]. The test runs it [SOURCE: app/frontend/src/lib/core/i18n/page-words.test.ts:6-8].
- `check-words.mjs` fails the build on words the app does not use [SOURCE: app/frontend/scripts/check-words.mjs:1-2]. Read the list in the script. Do not copy it into docs.
- `check-lang.mjs <lang>` compares one language against English: every key present, same placeholders and markers [SOURCE: app/frontend/scripts/check-lang.mjs:1-3].
- `pack-lang.mjs` writes one pack per language [SOURCE: app/frontend/scripts/pack-lang.mjs:40-53]. A pack fits only the key list it was built from [SOURCE: app/frontend/scripts/pack-lang.mjs:33-34], so rebuild the packs after the keys change. The packs live outside this repository [SOURCE: AGENTS.md:17].
- `server-words.mjs --check` writes nothing and fails when the server sends a line the file lacks [SOURCE: app/frontend/scripts/server-words.mjs:6-7]. The test runs it [SOURCE: app/frontend/src/lib/core/i18n/server-words.test.ts:305-311].
- `npm run test` fails a literal key that has no English line [SOURCE: app/frontend/src/lib/core/i18n/i18n.test.ts:34-43].

Run these from a clone path with no spaces. The server-words script reads a URL-encoded path [SOURCE: app/frontend/scripts/server-words.mjs:13-14].
