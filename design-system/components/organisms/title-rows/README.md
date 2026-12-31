---
title: "TitleRows"
description: "The shelves under a title: streaming, reviews, similar and more."
layer: "organisms"
component: "TitleRows"
file: "app/frontend/src/lib/ui/TitleRows.svelte"
---

# TitleRows

The shelf rows under a title page: where to stream, reviews, similar titles and more rows.

![TitleRows gallery](title-rows.png)

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `TitleRows` |
| Code | `../../../../app/frontend/src/lib/ui/TitleRows.svelte` |
| Follows | Own design |

## When to use it

Use it under the hero of a title page for all its rows.

## Anatomy

- A where-to-stream band with service pills.
- Shelves of wide cards for the collection, similar titles and more rows.
- The reviews shelf sits between them, or last when reviewsLast is set.

## States

- A row with fewer than four cards stays hidden, so no row looks broken.
- Titles already in another row are dropped, so nothing shows twice.
- While the metadata server is down, the rows wait and load again once it answers.

## Behaviour

Each row loads its own data and cancels the old request when the title changes. A failed load retries once after a short pause.

## Keyboard and screen reader

- The band is a section labelled by its heading.
- The cards, shelves and sheets keep their own keys. This part adds none.
- The request-all button names the collection in its label.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `kind` | `InfoKind` | Yes | none |
| `tmdb` | `string \| null \| undefined` | Yes | none |
| `info` | `InfoDetails \| null` | No | `$bindable(null)` |
| `middle` | `Snippet` | No | none |
| `band` | `boolean` | No | `true` |
| `reviewsLast` | `boolean` | No | `false` |
| `quickAsk` | `QuickAskSheet` | Yes | none |
| `onasked` | `(ask: Ask) => void` | No | none |
| `onadded` | `(titleId: number) => void` | No | none |
| `ownAsk` | `AskState` | No | none |
| `complete` | `boolean` | No | `true` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--r-pill` | `999px` | `999px` |
| `--radius-scale` | `1` | `1` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--t-callout` | `400 .875rem / 1.4 var(--font-ui)` | `400 .875rem / 1.4 var(--font-ui)` |

Set in the part or at run time: `--title-item`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitlePage.svelte`
- `app/frontend/src/lib/shows/ShowPage.svelte`
- `app/frontend/src/routes/library/[id]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Card shaping lives in `title-cards.ts` and details reading in `title-info.ts`.
- A long row windows its cards in `row-window.ts` through the shelf.
