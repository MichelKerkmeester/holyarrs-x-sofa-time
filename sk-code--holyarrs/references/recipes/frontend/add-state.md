---
title: "Recipe: add state"
description: "Copy-ready steps for new HolyArrs frontend state. It names the exported $state record, the createX factory, the onSignedOut cleanup, session.can, SvelteSet and the Vitest pattern with vi.fn fakes."
trigger_phrases:
  - "holyarrs add state"
  - "holyarrs new svelte state recipe"
  - "holyarrs runes store steps"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Recipe: add state

Replace `<module>` and `<thing>` with the real names. The rules behind the steps live in [state and runes](../../frontend/state-and-runes.md). This recipe lists the patterns to copy and the checks to run.

---

## 1. OVERVIEW

### Purpose

A reader adds shared reactive state that follows the runes rules, clears on sign out and has a node test beside it.

### When to Use

- A feature needs shared reactive state.
- State holds one person's data and must clear on sign out.
- A state file needs its Vitest pattern with fakes.

---

## 2. USE RUNES ONLY

Use `$state`, `$derived` and `$effect`. Do not add `$app/stores`, `svelte/store` or `export let`. None of them appears in `app/frontend/src` at this release. The reference lists the searches that prove it.

---

## 3. CHOOSE THE SHAPE

Two shapes exist.

- An exported `$state` record with mutator functions beside it, when the whole app shares one answer [SOURCE: app/frontend/src/lib/downloads/active.svelte.ts:7] [SOURCE: app/frontend/src/lib/mediafiles/watched.svelte.ts:8].
- A `createX()` factory that closes over local `$state`, when each caller needs its own copy [SOURCE: app/frontend/src/lib/core/toasts.svelte.ts:41-44]. `createTakeBack` is a second example [SOURCE: app/frontend/src/lib/requests/take-back.svelte.ts:6-11].

Keep the record and its mutators in one module file. Pages call the mutators. They do not write the record from far away.

---

## 4. COPY THE RECORD PATTERN

```ts
// app/frontend/src/lib/<module>/<thing>.svelte.ts
import { api } from '#lib/core/api.ts';
import { onSignedOut } from '#lib/core/session.svelte.ts';

export const thingNow = $state<{ rows: Row[] }>({ rows: [] });

// The next person never sees the last one's rows.
onSignedOut(() => {
	thingNow.rows = [];
});

// A failed fetch keeps the last answer.
export async function refreshThing(): Promise<void> {
	try {
		thingNow.rows = (await api.get<{ rows: Row[] }>('/thing')).rows;
	} catch {
	}
}
```

The pattern copies the watched marks [SOURCE: app/frontend/src/lib/mediafiles/watched.svelte.ts:8-20].

---

## 5. CLEAR PERSON-BOUND STATE ON SIGN OUT

State that holds one person's data registers an `onSignedOut` cleanup [SOURCE: app/frontend/src/lib/core/session.svelte.ts:11-14]. The watched marks clear themselves through it [SOURCE: app/frontend/src/lib/mediafiles/watched.svelte.ts:10-12].

---

## 6. CHECK PERMISSIONS WITH THE SESSION

Use `session.can(p)` for a permission and `session.s.role` for the owner and admin roles [SOURCE: app/frontend/src/lib/core/session.svelte.ts:433-438]. The app uses the exported singleton [SOURCE: app/frontend/src/lib/core/session.svelte.ts:499]. Derive the check with `$derived` so it updates when the session changes, as the requests page does [SOURCE: app/frontend/src/routes/requests/+page.svelte:37].

---

## 7. READ THE SERVER AGAIN AFTER A WRITE

After a write, read the data again so a second tab does not keep an old answer. The Take back flow deletes the ask, refreshes the inbox and loads the list again [SOURCE: app/frontend/src/lib/requests/take-back.svelte.ts:25-27].

---

## 8. HANDLE FAILURE

- A failed read keeps the last answer [SOURCE: app/frontend/src/lib/mediafiles/watched.svelte.ts:14-20] [SOURCE: app/frontend/src/lib/downloads/active.svelte.ts:17-27].
- A failed write shows the error where the action happened [SOURCE: app/frontend/src/lib/requests/take-back.svelte.ts:37-38].
- A write that replaced a value puts the old value back when the server refuses the new one [SOURCE: app/frontend/src/lib/setup/welcome-media.svelte.ts:108-109].
- A fail toast carries the server message: `toasts.push(t('<module>.act.failed'), 'fail', { body: message(e) })` [SOURCE: app/frontend/src/lib/music/ArtistUnmatched.svelte:90]. `message` turns an unknown error into a readable line [SOURCE: app/frontend/src/lib/core/api.ts:305]. The shared `toasts` singleton comes from `createToasts()` [SOURCE: app/frontend/src/lib/core/toasts.svelte.ts:194], and `push` takes the text, a tone and options [SOURCE: app/frontend/src/lib/core/toasts.svelte.ts:100].

---

## 9. USE `SvelteSet` FOR REACTIVE SETS

A reactive set uses `SvelteSet` from `svelte/reactivity` [SOURCE: app/frontend/src/lib/discover/CalListRows.svelte:14]. The calendar rows keep their drawn keys in one [SOURCE: app/frontend/src/lib/discover/CalListRows.svelte:91].

---

## 10. TEST THE STATE IN NODE

Put the test beside the file as `<thing>.test.ts`. Vitest runs the `*.test.ts` files under `src` in a node environment [SOURCE: app/frontend/vite.config.ts:42-43]. Import the factories and build the fakes with `vi.fn()` [SOURCE: app/frontend/src/lib/core/stores.test.ts:2-5]. The fake pattern from that test:

```ts
function fakeSource() {
	const src = {
		onopen: null as null | ((e: Event) => void),
		onerror: null as null | ((e: Event) => void),
		onmessage: null as null | ((e: MessageEvent) => void),
		close: vi.fn()
	};
	const factory = vi.fn(() => src) as unknown as SourceFactory;
	return { src, factory };
}
```

That fake sits in `app/frontend/src/lib/core/stores.test.ts` [SOURCE: app/frontend/src/lib/core/stores.test.ts:11-19]. Run the tests from the repository root:

```bash
npm --prefix app/frontend run test
```
