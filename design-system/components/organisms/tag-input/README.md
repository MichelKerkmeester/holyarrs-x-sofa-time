---
title: "TagInput"
description: "A chip list with a text box that turns typed words into tags."
layer: "organisms"
component: "TagInput"
file: "app/frontend/src/lib/ui/TagInput.svelte"
---

# TagInput

A tag editor: a chip list with a text box that turns typed words into tags, plus the tags already in use.

![TagInput gallery](tag-input.png)

![TagInput states](../../../states/organisms/tag-input-states.png)

The states picture shows rest and disabled on the field with three tags. The empty form sits on its own row.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `TagInput` |
| Code | `../../../../app/frontend/src/lib/ui/TagInput.svelte` |
| Follows | Own design |

## When to use it

Use it where a person attaches tags to an item.

## Anatomy

- A chip group lists the chosen tags, each with a remove button.
- A text box turns typed words into tags.
- A suggestion list offers tags already in use.

## States

- The list opens on a click, on typing or on an arrow key, never on Tab.
- Options grow to 44 pixels on touch screens.
- A disabled input shows no list and no remove buttons.

## Behaviour

Enter, a comma or a blur commits the typed words, so a half typed tag is never lost. Backspace on an empty box removes the last chip.

## Keyboard and screen reader

- The input is a combobox with aria-expanded, aria-controls and aria-activedescendant.
- Arrow keys move through the options and wrap around.
- Enter picks the active option, or commits the typed words when none is active.
- Escape closes only the list, so a sheet around the box stays open.
- The list is a listbox with options that carry aria-selected.
- IME composing never commits mid input.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `id` | `string` | Yes | none |
| `value` | `string[]` | No | `$bindable([])` |
| `disabled` | `boolean` | No | `false` |
| `describedby` | `string` | No | none |
| `testid` | `string` | No | `'tags'` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--radius-scale` | `1` | `1` |
| `--shadow-lift` | `0 .125rem .25rem color-mix(in srgb, var(--shade, #000) 8%, transparent), 0 .75rem 1.75rem color-mix(in srgb, var(--shade, #000) 14%, transparent)` | `0 .125rem .25rem color-mix(in srgb, var(--shade, #000) 34%, transparent), 0 .75rem 1.75rem color-mix(in srgb, var(--shade, #000) 44%, transparent), var(--ring-dark)` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--surface-3` | `#e9e9ec` | `#2a2a2e` |
| `--t-callout` | `400 .875rem / 1.4 var(--font-ui)` | `400 .875rem / 1.4 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |

Set in the part or at run time: `--tint-bg`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitleTags.svelte`
- `app/frontend/src/lib/mediafiles/LibraryTagsDialog.svelte`
- `app/frontend/src/lib/requests/AddMovieDialog.svelte`
- `app/frontend/src/lib/requests/AddShowDialog.svelte`
- `app/frontend/src/routes/settings/downloaders/+page.svelte`
- `app/frontend/src/routes/settings/library-folders/+page.svelte`
- `app/frontend/src/routes/settings/pick-rules/[id]/+page.svelte`
- `app/frontend/src/routes/settings/sources/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Tag helpers live in `tags.ts`. Placement reuses `popover-place.ts`.
- A press on an option keeps focus in the box, so blur does not commit first.
