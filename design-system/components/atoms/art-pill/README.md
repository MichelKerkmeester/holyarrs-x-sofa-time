---
title: "ArtPill"
description: "A small frosted pill for text, an icon or a progress ring over artwork."
layer: "atoms"
component: "ArtPill"
file: "app/frontend/src/lib/ui/ArtPill.svelte"
---

# ArtPill

A frosted pill drawn over artwork, holding text, an icon or a progress ring.

![ArtPill gallery](art-pill.png)

![ArtPill variants](../../../states/atoms/art-pill-states.png)

The variants picture shows all five tones and the compact form, each on a drawn backdrop.

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `ArtPill` |
| Code | `../../../../app/frontend/src/lib/ui/ArtPill.svelte` |
| Follows | Own design |

## When to use it

Use it for a label that sits on a poster or banner and must stay readable over any art.

## Anatomy

The pill holds a text run and one glyph. The glyph is an icon or a progress ring. A blur behind the pill keeps the text readable over any artwork.

## Variants

- `tone` colours the glyph: `plain`, `ok`, `info`, `wait` or `fail`.
- `compact` with a glyph draws a 28px round chip and hides the text.

## States

The part is not interactive. It has no hover, focus or disabled state. A `percent` outside 0 to 100 is clamped into that range.

## Keyboard and screen reader

The part has no keyboard handling of its own. A `label` gives the pill the role `img` and reads that label aloud.

The visible text then stays hidden from readers. Without a `label` the text is read as it stands.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `text` | `string` | Yes | none |
| `icon` | `IconName` | No | none |
| `tone` | `ArtTone` | No | `'plain'` |
| `percent` | `number` | No | none |
| `label` | `string` | No | none |
| `compact` | `boolean` | No | `false` |
| `testid` | `string` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--fail-on-art` | `#ff6961` | `#ff6961` |
| `--info-on-art` | `#64b5ff` | `#64b5ff` |
| `--ok-on-art` | `#30d158` | `#30d158` |
| `--on-art` | `#fff` | `#fff` |
| `--on-art-fill` | `rgb(255 255 255 / 16%)` | `rgb(255 255 255 / 16%)` |
| `--on-art-ring` | `rgb(255 255 255 / 22%)` | `rgb(255 255 255 / 22%)` |
| `--on-art-scrim-mid` | `rgb(0 0 0 / 55%)` | `rgb(0 0 0 / 55%)` |
| `--on-art-scrim-none` | `rgb(0 0 0 / 0%)` | `rgb(0 0 0 / 0%)` |
| `--pill-font` | `600 .75rem / 1 var(--font-ui)` | `600 .75rem / 1 var(--font-ui)` |
| `--pill-h` | `1.5rem` | `1.5rem` |
| `--pill-pad` | `0 .625rem` | `0 .625rem` |
| `--pill-r` | `var(--r-pill)` | `var(--r-pill)` |
| `--wait-on-art` | `#ffb340` | `#ffb340` |

Set in the part or at run time: `--tint`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/GenreBanner.svelte`
- `app/frontend/src/lib/ui/Badge.svelte`
- `app/frontend/src/lib/ui/StatusPill.svelte`
- `app/frontend/src/routes/(home)/+page.svelte`
- `app/frontend/src/routes/(home)/DemoHome.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The ring svg and the icon stay hidden from readers.
- The `label` also sets the hover title text.
