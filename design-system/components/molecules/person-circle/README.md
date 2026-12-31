---
title: "PersonCircle"
description: "A round person photo with a name and role."
layer: "molecules"
component: "PersonCircle"
file: "app/frontend/src/lib/ui/PersonCircle.svelte"
---

# PersonCircle

A round photo of a person with a name and role under it, and a generated circle when the photo is missing.

![PersonCircle gallery](person-circle.png)

![PersonCircle states](../../../states/molecules/person-circle-states.png)

The states picture shows rest, hover, focused and pressed, with the initials form on its own row.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Compound part |
| Svelte component | `PersonCircle` |
| Code | `../../../../app/frontend/src/lib/ui/PersonCircle.svelte` |
| Follows | Own design |

## When to use it

Use it in a cast list or a crew row of a title page. A square art tile uses [art-placeholder](../../atoms/art-placeholder/README.md) or [poster](../../atoms/poster/README.md).

## Anatomy

The part stacks a round photo, a name and an optional role. The photo falls back to a generated circle with the person's initials.

## Variants

- With `href`, the whole tile is a link to the person page.
- With `needsArt`, the tile hides when no photo can be shown.

## Sizes

The `size` prop sets the photo diameter in pixels, and the default is 96. The whole tile is 16 pixels wider than the photo.

## States

- While the photo loads, the circle shows a sweeping placeholder.
- A broken photo falls back to a wiki photo, then to the generated circle.
- The wiki photo is asked for only once the circle nears the screen.
- Hover lifts the photo and brightens it on a link tile.

## Behaviour

The name clamps to two lines, and the role cuts to one line with dots. Reduced motion drops the hover zoom.

## Keyboard and screen reader

With `href`, the tile is a native link, so Tab and Enter work there. The link is named with the name and role together.

The visible name and role are hidden from readers on a link, and the photo has an empty alt. The focus ring draws around the photo circle.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `name` | `string` | Yes | none |
| `role` | `string` | No | none |
| `image` | `string \| null` | No | none |
| `href` | `string` | No | none |
| `size` | `number` | No | `96` |
| `needsArt` | `boolean` | No | `false` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--dur` | `240ms` | `240ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--lift` | `-.1875rem` | `-.1875rem` |
| `--r-card` | `calc(12px * var(--radius-scale))` | `calc(12px * var(--radius-scale))` |
| `--shadow-card` | `0 1px .125rem color-mix(in srgb, var(--shade, #000) 6%, transparent), 0 .25rem .75rem color-mix(in srgb, var(--shade, #000) 6%, transparent)` | `0 1px .125rem color-mix(in srgb, var(--shade, #000) 30%, transparent), 0 .25rem .75rem color-mix(in srgb, var(--shade, #000) 28%, transparent), var(--ring-dark)` |
| `--shadow-lift` | `0 .125rem .25rem color-mix(in srgb, var(--shade, #000) 8%, transparent), 0 .75rem 1.75rem color-mix(in srgb, var(--shade, #000) 14%, transparent)` | `0 .125rem .25rem color-mix(in srgb, var(--shade, #000) 34%, transparent), 0 .75rem 1.75rem color-mix(in srgb, var(--shade, #000) 44%, transparent), var(--ring-dark)` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--surface-3` | `#e9e9ec` | `#2a2a2e` |
| `--t-footnote` | `500 .75rem / 1.3 var(--font-ui)` | `500 .75rem / 1.3 var(--font-ui)` |
| `--t-subhead` | `500 .8125rem / 1.35 var(--font-ui)` | `500 .8125rem / 1.35 var(--font-ui)` |
| `--t-title3` | `600 1.1875rem / 1.25 var(--font-title, var(--font-display))` | `600 1.1875rem / 1.25 var(--font-title, var(--font-display))` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |

Set in the part or at run time: `--size`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitlePage.svelte`
- `app/frontend/src/lib/music/ArtistOverview.svelte`
- `app/frontend/src/lib/ui/TitleCast.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/music/album/[mbid]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

The backup photo comes from the wiki facts load, keyed by the person id in the href. The image url is resized through the tmdb sizing helper.
