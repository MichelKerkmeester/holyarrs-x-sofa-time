---
title: "Template: frontend route page"
description: "Copy-ready shape for a route page on the HolyArrs fork at release 1.4.26: thin page, redirecting +page.ts, #lib/ module import, message keys, session.can permission check, ROUTES row, screen owner and the design system sync rule."
trigger_phrases:
  - "holyarrs frontend page template"
  - "holyarrs svelte page shape"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Template: frontend route page

Copy this shape for a new route page. The example page `example-notes` is made up.

---

## 1. OVERVIEW

### Purpose

One copy-ready shape carries a new route page from its files to its design system sync. Each block shows the code to copy and the rule that checks it.

### Usage

Copy each block into the file it names and replace the example names with the names of your page. The steps stand in `references/recipes/frontend/add-a-page.md`. All paths are from the root of the repository. Line numbers are for HolyArrs release 1.4.26.

---

## 2. THE PAGE FILES

```ts
// src/routes/example-notes/+page.ts
import { redirect } from '@sveltejs/kit';

export function load({ url }: { url: URL }) {
	redirect(307, '/settings/example-notes' + url.search);
}
```

A `+page.ts` redirects or branches on the URL [SOURCE: app/frontend/src/routes/account/+page.ts:1-8]. The page itself stays thin and combines module parts [SOURCE: docs/dev/architecture.md:31-34].

---

## 3. MODULE IMPORT

```svelte
<script lang="ts">
	import { listExampleNotes } from '#lib/example/index.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
</script>
```

Module code is imported through `#lib/<module>/index.ts` [SOURCE: app/frontend/package.json:38-39]. A page may not import past the module index [SOURCE: app/frontend/src/lib/core/structure.test.ts:40-46]. `t` reads a message key [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:144].

---

## 4. MESSAGE KEYS

New app text goes in the English message files under `messages/en/`, not in the page [SOURCE: AGENTS.md:15]. Steps: `references/recipes/frontend/add-messages.md`.

---

## 5. PERMISSION CHECK

```svelte
{#if session.can('settings')}
	<!-- the part only the roles with this permission see -->
{/if}
```

`session.can` answers what the signed-in person may do [SOURCE: app/frontend/src/lib/core/session.svelte.ts:431-437].

---

## 6. ROUTE MAP AND SCREEN OWNER

- Add a `ROUTES` row in `structure-graph.ts` [SOURCE: app/frontend/src/structure-graph.ts:78-107].
- Add a `screenOwners` row [SOURCE: app/backend/internal/core/parts/table_screens.go:10-13]. Run `go test ./app/backend/internal/core/parts`.
- Add the page to `pages` or `notAudited` of the phone audit [SOURCE: app/tests/whole-app/phone-audit.spec.ts:30-58].

---

## 7. DESIGN SYSTEM SYNC

When the screen or a rule changes, update `design-system/` and this skill in the same piece of work. Run `node design-system/scripts/check.mjs` from the repository root [SOURCE: specs/context/decisions/shared-decisions.md:70].
