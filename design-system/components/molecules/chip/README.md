---
title: "Chip"
description: "A pill toggle with an optional count, note and remove button."
layer: "molecules"
component: "Chip"
file: "app/frontend/src/lib/ui/Chip.svelte"
---

# Chip

A pill that toggles on and off, can show a count or a note, and can carry a remove button.

![Chip gallery](chip.png)

![Chip states](../../../states/molecules/chip-states.png)

The states picture shows rest, hover, pressed, focused and chosen, with the excluded and count forms on their own rows.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Compound part |
| Svelte component | `Chip` |
| Code | `../../../../app/frontend/src/lib/ui/Chip.svelte` |
| Follows | Own design |

## When to use it

Use it for one filter or tag that a person can switch or delete. A group of exclusive filters uses [filter-chips](../filter-chips/README.md), and a short ranked pick uses [choice-bar](../choice-bar/README.md).

## Anatomy

The part is a pill with a main button and an optional remove button. The main button holds an optional icon, the label, and optional count and note.

## Variants

- An optional icon precedes the label.
- A count and a note can follow the label.
- A remove button can follow the main button.

## Sizes

The main button is at least 32 pixels tall, and 44 pixels on touch screens. The remove button grows from 28 to 40 pixels there.

## States

- Hover darkens the pill background.
- Selected fills the pill with the text color.
- Excluded adds a red soft fill and strikes the label through.
- Focus draws the shared focus ring on either button.

## Behaviour

The `excluded` prop marks the middle step of a three-step filter, between selected and off.

## Keyboard and screen reader

Both buttons are native, so Tab, Enter and Space work with no own key handling. The main button carries `aria-pressed` only when `selected` is passed.

The remove button is named Remove plus the label. An excluded chip reads the words left out after its label.

A count or a note is read after a spoken comma. The `describedby` prop links the main button to a longer description.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `label` | `string` | Yes | none |
| `selected` | `boolean` | No | none |
| `excluded` | `boolean` | No | none |
| `icon` | `IconName` | No | none |
| `count` | `number` | No | none |
| `note` | `string` | No | none |
| `describedby` | `string` | No | none |
| `onclick` | `() => void` | No | none |
| `onremove` | `() => void` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--bg` | `#ffffff` | `#0b0b0c` |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--ha-red-soft` | `var(--accent-soft)` | `var(--accent-soft)` |
| `--r-btn` | `calc(10px * var(--radius-scale))` | `calc(10px * var(--radius-scale))` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--surface-3` | `#e9e9ec` | `#2a2a2e` |
| `--t-subhead` | `500 .8125rem / 1.35 var(--font-ui)` | `500 .8125rem / 1.35 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/CatalogFilters.svelte`
- `app/frontend/src/lib/discover/CatalogGrid.svelte`
- `app/frontend/src/lib/discover/TopServicesRow.svelte`
- `app/frontend/src/lib/downloads/DlSections.svelte`
- `app/frontend/src/lib/mediafiles/LibraryFolderRow.svelte`
- `app/frontend/src/lib/mediafiles/LibrarySavedFilters.svelte`
- `app/frontend/src/lib/mediafiles/LibrarySortFilter.svelte`
- `app/frontend/src/lib/plugins/AddOnHub.svelte`
- `app/frontend/src/lib/shows/ShowPage.svelte`
- `app/frontend/src/lib/sources/FollowedGroups.svelte`
- `app/frontend/src/lib/ui/TagInput.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/library/+page.svelte`
- `app/frontend/src/routes/library/deleted/+page.svelte`
- `app/frontend/src/routes/music/album/[mbid]/+page.svelte`
- `app/frontend/src/routes/popular/+page.svelte`
- `app/frontend/src/routes/search/+page.svelte`
- `app/frontend/src/routes/search/SearchRecent.svelte`
- `app/frontend/src/routes/settings/pick-rules/[id]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

The label runs through PersonText, so a deleted person keeps the deleted mark. The label sits in a `bdi` element, so a right-to-left name does not move the punctuation.
