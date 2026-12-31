---
title: "StatusPill"
description: "A small coloured pill that names a title or request state."
layer: "molecules"
component: "StatusPill"
file: "app/frontend/src/lib/ui/StatusPill.svelte"
---

# StatusPill

A small pill that names a title or request state, with an optional percent and an art form for artwork.

![StatusPill gallery](status-pill.png)

![StatusPill states](../../../states/molecules/status-pill-states.png)

The states picture shows every kind on the surface and on art, with the compact form on its own row.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Compound part |
| Svelte component | `StatusPill` |
| Code | `../../../../app/frontend/src/lib/ui/StatusPill.svelte` |
| Follows | Own design |

## When to use it

Use it on a card or a row that shows the state of a title or a request. A row state with a shared dot uses [status-label](../status-label/README.md), and a corner mark uses [card-badges](../card-badges/README.md).

## Anatomy

The surface form is a small pill with a colored dot and the state word. The art form is a frosted pill drawn over artwork.

## Variants

- The `on` prop picks the surface form or the art form.
- The art form swaps the dot for a state icon, or a progress ring while downloading.
- The `compact` art form keeps only the glyph in a round chip.

## States

- Eight kinds map to five tones, and the dot carries the tone color.
- The ok and fail tones also color the word itself.
- A downloading kind with a percent reads Downloading plus the percent.
- A long label cuts off with dots instead of widening the pill.

## Behaviour

The word comes from the staff wording unless a `label` is passed. Over art, the idle tone falls back to the plain art tone.

## Keyboard and screen reader

Nothing here takes focus, and no key does anything. The dot is hidden, and the word carries the state. The compact art form passes the word as the image label, so it is still read.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `kind` | `StatusKind` | Yes | none |
| `percent` | `number` | No | none |
| `label` | `string` | No | none |
| `on` | `'surface' \| 'art'` | No | `'surface'` |
| `compact` | `boolean` | No | `false` |
| `testid` | `string` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--fail` | `#d70015` | `#ff6961` |
| `--fail-text` | `#b3000f` | `var(--fail)` |
| `--info` | `#0071e3` | `#409cff` |
| `--ok` | `#248a3d` | `#2d8449` |
| `--ok-text` | `#1a6e2e` | `#55b074` |
| `--pill-font` | `600 .75rem / 1 var(--font-ui)` | `600 .75rem / 1 var(--font-ui)` |
| `--pill-h` | `1.5rem` | `1.5rem` |
| `--pill-pad` | `0 .625rem` | `0 .625rem` |
| `--pill-r` | `var(--r-pill)` | `var(--r-pill)` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-faint` | `#8e8e93` | `#7c7c80` |
| `--wait` | `#b25000` | `#ffb340` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/Sessions.svelte`
- `app/frontend/src/lib/mediafiles/LibraryList.svelte`
- `app/frontend/src/lib/mediafiles/library-state.ts`
- `app/frontend/src/lib/mediafiles/library.ts`
- `app/frontend/src/lib/mediafiles/title-page.ts`
- `app/frontend/src/lib/migrate/ItemsSheet.svelte`
- `app/frontend/src/lib/migrate/ReadStep.svelte`
- `app/frontend/src/lib/requests/board.ts`
- `app/frontend/src/lib/shows/ShowPage.svelte`
- `app/frontend/src/lib/ui/PosterCard.svelte`
- `app/frontend/src/lib/ui/TitleHero.svelte`
- `app/frontend/src/lib/ui/WideCard.svelte`
- `app/frontend/src/lib/ui/title-cards.ts`
- `app/frontend/src/lib/ui/title-status.ts`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/library/[id]/+page.svelte`
- `app/frontend/src/routes/library/collections/[id]/+page.svelte`
- `app/frontend/src/routes/settings/+layout.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

The kind words come from the shared title status helper with the staff audience.
