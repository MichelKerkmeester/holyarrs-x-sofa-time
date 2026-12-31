---
title: "SaveBar"
description: "A sticky bar shown when a form has unsaved changes."
layer: "organisms"
component: "SaveBar"
file: "app/frontend/src/lib/ui/SaveBar.svelte"
---

# SaveBar

A sticky bar that appears when a form has unsaved changes, with save and discard buttons and a guard before leaving.

![SaveBar gallery](save-bar.png)

![SaveBar states](../../../states/organisms/save-bar-states.png)

The states picture shows rest, disabled and busy on the unsaved bar.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `SaveBar` |
| Code | `../../../../app/frontend/src/lib/ui/SaveBar.svelte` |
| Follows | Own design |

## When to use it

Use it on a long edit form so unsaved work is never lost silently.

## Anatomy

- A sticky bar at the bottom of the form with a dot and the words Unsaved changes.
- A discard button and a save button that submits the form by its id.
- A small Sheet asks before leaving with unsaved changes.

## States

- The bar exists only while the dirty prop is set.
- While saving, both buttons disable and the save button shows a busy state.
- The save button takes a custom label, defaulting to Save.

## Behaviour

A navigation away from the page is cancelled and the Sheet asks first. Closing the tab cannot be paused, so the browser itself asks. On phones the bar sits above the tab bar.

## Keyboard and screen reader

- The bar is a region with the label Unsaved changes.
- Both buttons are native buttons, so Tab and Enter work as usual.
- The question sheet handles Escape and focus like every Sheet.
- The part adds no keys of its own.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `dirty` | `boolean` | Yes | none |
| `form` | `string` | Yes | none |
| `saving` | `boolean` | No | `false` |
| `disabled` | `boolean` | No | `false` |
| `ondiscard` | `() => void` | Yes | none |
| `label` | `string` | No | `t('ui.saveBar.save')` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--dur` | `240ms` | `240ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--line-strong` | `rgb(0 0 0 / 16%)` | `rgb(255 255 255 / 18%)` |
| `--r-panel` | `calc(16px * var(--radius-scale))` | `calc(16px * var(--radius-scale))` |
| `--shadow-lift` | `0 .125rem .25rem color-mix(in srgb, var(--shade, #000) 8%, transparent), 0 .75rem 1.75rem color-mix(in srgb, var(--shade, #000) 14%, transparent)` | `0 .125rem .25rem color-mix(in srgb, var(--shade, #000) 34%, transparent), 0 .75rem 1.75rem color-mix(in srgb, var(--shade, #000) 44%, transparent), var(--ring-dark)` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--t-callout` | `400 .875rem / 1.4 var(--font-ui)` | `400 .875rem / 1.4 var(--font-ui)` |
| `--wait` | `#b25000` | `#ffb340` |

Set in the part or at run time: `--tabbar`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/Account.svelte`
- `app/frontend/src/routes/settings/downloaders/+page.svelte`
- `app/frontend/src/routes/settings/health/+page.svelte`
- `app/frontend/src/routes/settings/music/+page.svelte`
- `app/frontend/src/routes/settings/naming/+page.svelte`
- `app/frontend/src/routes/settings/pick-rules/[id]/+page.svelte`
- `app/frontend/src/routes/settings/requests/+page.svelte`
- `app/frontend/src/routes/settings/search/+page.svelte`
- `app/frontend/src/routes/settings/subtitles/+page.svelte`
- `app/frontend/src/routes/settings/title-defaults/+page.svelte`
- `app/frontend/src/routes/settings/tmdb/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The guard uses beforeNavigate and a plain flag, so its own goto is not blocked.
- Pick Confirm for a password proof before a sensitive action.
