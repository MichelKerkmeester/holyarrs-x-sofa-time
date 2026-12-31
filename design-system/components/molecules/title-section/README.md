---
title: "TitleSection"
description: "One titled block on the title page."
layer: "molecules"
component: "TitleSection"
file: "app/frontend/src/lib/ui/TitleSection.svelte"
---

# TitleSection

One titled block of a title page, folded on phones and a plain section on wider screens.

![TitleSection gallery](title-section.png)

![TitleSection states](../../../states/molecules/title-section-states.png)

The states picture shows the primary and standard rows, which open and close the fold on a phone.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Single part |
| Svelte component | `TitleSection` |
| Code | `../../../../app/frontend/src/lib/ui/TitleSection.svelte` |
| Follows | Own design |

## When to use it

Use it to wrap each block of a title page under its own heading. The library block has its own part in [library-section](../library-section/README.md).

## Anatomy

On wide screens the part is a plain section with a heading and the content. On phones it becomes a fold with a summary row and a chevron.

## Variants

- The `head` slot adds content beside the heading.
- The `primary` prop starts the phone fold open.
- The `focusable` prop lets a search move focus to the heading.

## States

- The phone fold starts closed unless `primary` is set.
- An open fold turns its chevron around.
- The summary row shows the focus ring when reached by keyboard.

## Behaviour

A media query at 768 pixels decides between the fold and the plain section, and it re-checks when the window changes. Reduced motion stops the chevron from easing.

## Keyboard and screen reader

On phones, Tab reaches the summary and Enter or Space toggles the fold. On wide screens there is nothing to focus.

The `focusable` heading takes a tabindex of minus one, so it stays out of the tab order but can receive focus.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `id` | `string` | Yes | none |
| `title` | `string` | Yes | none |
| `testid` | `string` | No | none |
| `primary` | `boolean` | No | `false` |
| `focusable` | `boolean` | No | `false` |
| `head` | `Snippet` | No | none |
| `children` | `Snippet` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--radius-scale` | `1` | `1` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitleLibrary.svelte`
- `app/frontend/src/lib/movies/MovieVersions.svelte`
- `app/frontend/src/lib/music/ArtistLibrary.svelte`
- `app/frontend/src/lib/music/ArtistPage.svelte`
- `app/frontend/src/lib/shows/ShowPage.svelte`
- `app/frontend/src/lib/shows/ShowVersions.svelte`
- `app/frontend/src/routes/library/[id]/+page.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
<!-- component-pages:where-used:end -->
