---
title: "TitleInfoMenu"
description: "The title page's more menu with its facts on top."
layer: "organisms"
component: "TitleInfoMenu"
file: "app/frontend/src/lib/ui/TitleInfoMenu.svelte"
---

# TitleInfoMenu

The more menu of a title page, with facts on top and a never-clean-up switch for owners.

![TitleInfoMenu gallery](title-info-menu.png)

![TitleInfoMenu states](../../../states/organisms/title-info-menu-states.png)

The states picture shows rest and focused on the trigger.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `TitleInfoMenu` |
| Code | `../../../../app/frontend/src/lib/ui/TitleInfoMenu.svelte` |
| Follows | Own design |

## When to use it

Use it in the header of a title page next to the tabs.

## Anatomy

- An action menu whose panel opens with a facts block on top.
- Facts name who asked, how the last search went and when a clean-up rule takes the title.
- The entries follow under the facts.

## Variants

- Owners and admins get a never-clean-up switch as the first entry.
- On phones the panel becomes a bottom sheet over a dimmed page.

## States

- The switch shows busy while it saves and reports the result through a toast.
- Entries already shown elsewhere, like Search now, are filtered out.
- Double separators collapse and a trailing separator is dropped.

## Behaviour

Only the newest answer counts, so a slow read never overwrites a fresh switch. The facts stay until the new answer arrives.

## Keyboard and screen reader

- The menu keeps the keys of ActionMenu and Menu, including the switch row.
- The switch entry stays open after a flip, so the change shows.
- Fact icons and the face initial are hidden from assistive tech.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `titleId` | `number` | Yes | none |
| `askers` | `Asker[]` | Yes | none |
| `items` | `MenuItem[]` | Yes | none |
| `search` | `boolean` | No | `false` |
| `label` | `string` | Yes | none |
| `caption` | `string` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--accent` | `#e5352b` | `#ff453a` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--radius-scale` | `1` | `1` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
| `--text-on-red` | `#ffffff` | `#ffffff` |

Set in the part or at run time: `--warn-text`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitlePage.svelte`
- `app/frontend/src/lib/music/ArtistOverview.svelte`
- `app/frontend/src/lib/shows/ShowPage.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Fact lines come from `asked-by.ts` and `search-outcome.ts`.
- The keep switch saves through the api and reports through toasts.
