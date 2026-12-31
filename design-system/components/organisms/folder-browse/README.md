---
title: "FolderBrowse"
description: "The setup folder browser: walk the visible folders and pick one."
layer: "organisms"
component: "FolderBrowse"
file: "app/frontend/src/lib/ui/FolderBrowse.svelte"
---

# FolderBrowse

The folder browser of setup, listing the folders the app can see with the title count of each.

![FolderBrowse gallery](folder-browse.png)

![FolderBrowse states](../../../states/organisms/folder-browse-states.png)

The states picture shows rest, hover, focused and chosen while browsing. The phone views show rest, focused and chosen.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `FolderBrowse` |
| Code | `../../../../app/frontend/src/lib/ui/FolderBrowse.svelte` |
| Follows | Own design |

## When to use it

Use it in the folders step of setup when a person picks a library folder.

## Anatomy

- A header with the title and an optional hint.
- A breadcrumb bar walks back up the folder tree.
- Rows list the folders with a pick button and an open button.
- A footer shows the chosen path with close and use buttons.

## States

- Ghost rows pulse while the first list loads.
- A failed read shows the error with the role alert.
- An empty folder shows a short note.
- Each row can show how many titles it holds, with a tone for most or all.

## Behaviour

The browser opens at the parent of the current folder, with that folder chosen. Each open asks the server for the next list.

## Keyboard and screen reader

- The crumb bar is a nav with a start label.
- The list carries aria-busy while it loads.
- Pick buttons are toggle buttons with aria-pressed.
- Chevrons mirror in right-to-left. The part adds no keys of its own.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `names` | `string[]` | Yes | none |
| `title` | `string` | Yes | none |
| `hint` | `string` | No | `''` |
| `current` | `string` | No | `''` |
| `onpick` | `(path: string) => void` | Yes | none |
| `oncancel` | `() => void` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--dur-fast` | `150ms` | `150ms` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--ok-text` | `#1a6e2e` | `#55b074` |
| `--pill-font` | `600 .75rem / 1 var(--font-ui)` | `600 .75rem / 1 var(--font-ui)` |
| `--pill-h` | `1.5rem` | `1.5rem` |
| `--pill-pad` | `0 .625rem` | `0 .625rem` |
| `--pill-r` | `var(--r-pill)` | `var(--r-pill)` |
| `--r-btn` | `calc(10px * var(--radius-scale))` | `calc(10px * var(--radius-scale))` |
| `--r-card` | `calc(12px * var(--radius-scale))` | `calc(12px * var(--radius-scale))` |
| `--t-footnote` | `500 .75rem / 1.3 var(--font-ui)` | `500 .75rem / 1.3 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
| `--wait-text` | `#8f4000` | `var(--wait)` |

Set in the part or at run time: `--g-bg`, `--g-line`, `--ink-rgb`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/ui/FolderPopup.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Folder lists come from the migrate folders route.
- Pick FolderField for a typed input with this browser behind a button.
- Pick FolderPopup to show the same browser as a modal pop-up.
