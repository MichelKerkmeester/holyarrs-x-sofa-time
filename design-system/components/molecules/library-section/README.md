---
title: "LibrarySection"
description: "A collapsible Library section on a title page."
layer: "molecules"
component: "LibrarySection"
file: "app/frontend/src/lib/ui/LibrarySection.svelte"
---

# LibrarySection

A collapsible section of a title page that holds the Library tab content under one heading.

![LibrarySection gallery](library-section.png)

![LibrarySection states](../../../states/molecules/library-section-states.png)

The states picture shows rest and focused for the section fold.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Single part |
| Svelte component | `LibrarySection` |
| Code | `../../../../app/frontend/src/lib/ui/LibrarySection.svelte` |
| Follows | Own design |

## When to use it

Use it to wrap the library block of a title page. A plain titled block uses [title-section](../title-section/README.md), and the tab row above uses [title-tabs](../title-tabs/README.md).

## Anatomy

The part is a section with a fold inside. The summary holds the Library heading, a note and a chevron, and the body holds the content.

## States

- The section starts open.
- The chevron points up while the section is open.
- Focus draws the shared focus ring on the summary.

## Behaviour

The heading keeps clear of the sticky top bar when scrolled to. When the address points at the library hash, the section scrolls into view and stays there while the page grows.

## Keyboard and screen reader

The fold is a native details element, so Enter and Space toggle it and Tab reaches the summary. The section is labelled by its heading, and the chevron is hidden from screen readers.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `note` | `string` | No | `t('ui.librarySection.note')` |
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
| `--t-subhead` | `500 .8125rem / 1.35 var(--font-ui)` | `500 .8125rem / 1.35 var(--font-ui)` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
| `--topbar` | `4.0625rem` | `4.0625rem` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/shows/ShowPage.svelte`
- `app/frontend/src/routes/library/[id]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

The heading word is fixed to Library, and only the note can be overridden.
