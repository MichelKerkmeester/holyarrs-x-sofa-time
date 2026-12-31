---
title: "VersionRows"
description: "The versions of a title as expandable rows."
layer: "molecules"
component: "VersionRows"
file: "app/frontend/src/lib/ui/VersionRows.svelte"
---

# VersionRows

The version list of a title: closed rows show name and rules, open rows show every value and action.

![VersionRows gallery](version-rows.png)

![VersionRows states](../../../states/molecules/version-rows-states.png)

The states picture shows rest and focused for the version rows.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Compound part |
| Svelte component | `VersionRows` |
| Code | `../../../../app/frontend/src/lib/ui/VersionRows.svelte` |
| Follows | Own design |

## When to use it

Use it in the versions section of a title page or a setup step. The routing fields of one version come from [version-routing-fields](../version-routing-fields/README.md).

## Anatomy

Each row is a fold. The closed summary shows a chevron, the name, an optional Main tag and a rules chip.

The open body lists every fact as a term and value pair, plus a Change button and a menu when given.

## Variants

- The `mainTag` flag shows a visible Main tag next to the name.
- Without it, `mainSr` gives the same fact to screen readers only.

## States

- The open row hides the rules chip, because the facts list them below.
- An open row rotates its chevron to point down.
- A right-to-left rule mirrors the closed chevron span.

## Behaviour

The Details entry appears in the row menu only when the row has more facts. It toggles between Details and Hide details.

## Keyboard and screen reader

Tab reaches each summary, and Enter or Space opens the row. The Change button takes its accessible name from the `changeLabel` callback. Without a visible Main tag, a hidden span reads the main version words.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `rows` | `VersionRow[]` | Yes | none |
| `id` | `string` | Yes | none |
| `changeLabel` | `(r: VersionRow) => string` | No | none |
| `menuLabel` | `(r: VersionRow) => string` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--font-mono` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--pill-font` | `600 .75rem / 1 var(--font-ui)` | `600 .75rem / 1 var(--font-ui)` |
| `--pill-h` | `1.5rem` | `1.5rem` |
| `--pill-pad` | `0 .625rem` | `0 .625rem` |
| `--pill-r` | `var(--r-pill)` | `var(--r-pill)` |
| `--r-panel` | `calc(16px * var(--radius-scale))` | `calc(16px * var(--radius-scale))` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--tag-font` | `600 .6875rem / 1 var(--font-ui)` | `600 .6875rem / 1 var(--font-ui)` |
| `--tag-h` | `1.25rem` | `1.25rem` |
| `--tag-pad` | `0 .4375rem` | `0 .4375rem` |
| `--tag-r` | `calc(5px * var(--radius-scale))` | `calc(5px * var(--radius-scale))` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/movies/MovieVersions.svelte`
- `app/frontend/src/lib/shows/ShowVersions.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

The menu width grows to 360 pixels when a row carries more than three own entries. Extra fact values render in a monospace path style.
