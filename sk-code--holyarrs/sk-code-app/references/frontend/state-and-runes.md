---
title: "Frontend state and runes"
description: "How HolyArrs frontend state works: Svelte 5 runes, exported state records with mutators, createX factories, session state and the component prop patterns."
trigger_phrases:
  - "holyarrs svelte runes"
  - "holyarrs frontend state"
  - "holyarrs session state"
  - "holyarrs svelte 5 patterns"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Frontend state and runes

Rules for state and components in `app/frontend/src`. Every rule cites the file and lines that show it at release 1.4.26.

---

## 1. OVERVIEW

### Purpose

A reader can add reactive state that clears on sign out and components that follow the rune patterns. Old store syntax has no place in the app.

### When to Use

- A change adds shared state or a component prop pattern.
- Old store syntax appears and must be replaced with runes.
- A sign-out must clear the state of one person.

---

## 2. RUNES ONLY

The app uses Svelte 5 runes. Old store syntax does not appear anywhere in `src`. These three searches print nothing at release 1.4.26:

```bash
rg -l '\$app/stores' app/frontend/src
rg -l "from 'svelte/store'" app/frontend/src
rg -l 'export let' app/frontend/src
```

Do not add any of them. Use `$state`, `$derived` and `$effect` instead.

For a reactive set, use `SvelteSet` from `svelte/reactivity`, as the calendar rows component does [SOURCE: app/frontend/src/lib/discover/CalListRows.svelte:14].

---

## 3. EXPORTED STATE RECORDS WITH MUTATORS

Shared state is an exported `$state` record. The functions that change it sit beside it in the same file. The active downloads record is the example [SOURCE: app/frontend/src/lib/downloads/active.svelte.ts:7]. Its mutators refresh it from the server [SOURCE: app/frontend/src/lib/downloads/active.svelte.ts:18-27] and clear it on sign out [SOURCE: app/frontend/src/lib/downloads/active.svelte.ts:29-30].

Keep the record and its mutators in one module file. Pages call the mutators. They do not write the record from far away.

---

## 4. `createX` FACTORIES

State that each caller needs fresh comes from a `createX` factory. `createToasts` is the example [SOURCE: app/frontend/src/lib/core/toasts.svelte.ts:41-42]. Tests import these factories and build their fakes with `vi.fn()` [SOURCE: app/frontend/src/lib/core/stores.test.ts:2-5] [SOURCE: app/frontend/src/lib/core/stores.test.ts:11-19].

---

## 5. SESSION STATE

`createSession` holds the signed-in person in one `$state` record [SOURCE: app/frontend/src/lib/core/session.svelte.ts:99-102]. The app uses the exported singleton [SOURCE: app/frontend/src/lib/core/session.svelte.ts:499].

- `can` answers what the person may do. Owners can do anything, admins also manage users [SOURCE: app/frontend/src/lib/core/session.svelte.ts:432-438].
- `onSignedOut` registers a cleanup function. Things outside core that hold one person's data clear themselves through it [SOURCE: app/frontend/src/lib/core/session.svelte.ts:9-14].

---

## 6. COMPONENT PATTERNS

- Props are typed and read with `$props()`. `Button` declares a `Props` type and destructures it [SOURCE: app/frontend/src/lib/ui/Button.svelte:8-20].
- Computed values use `$derived` [SOURCE: app/frontend/src/lib/ui/Button.svelte:21-23].
- Content arrives as a `Snippet` named `children` [SOURCE: app/frontend/src/lib/ui/Button.svelte:18].
- A prop the parent also writes uses `$bindable`, as `Sheet` does for `open` and `dialog` [SOURCE: app/frontend/src/lib/ui/Sheet.svelte:35] [SOURCE: app/frontend/src/lib/ui/Sheet.svelte:49].
- A component that needs a unique id calls `$props.id()`, as `Sheet` does [SOURCE: app/frontend/src/lib/ui/Sheet.svelte:71].

---

## 7. SOURCES

- app/frontend/src/lib/discover/CalListRows.svelte, line 14
- app/frontend/src/lib/downloads/active.svelte.ts, lines 7, 18-27 and 29-30
- app/frontend/src/lib/core/toasts.svelte.ts, lines 41-42
- app/frontend/src/lib/core/stores.test.ts, lines 2-5 and 11-19
- app/frontend/src/lib/core/session.svelte.ts, lines 9-14, 99-102, 432-438 and 499
- app/frontend/src/lib/ui/Button.svelte, lines 8-23
- app/frontend/src/lib/ui/Sheet.svelte, lines 35, 49 and 71
