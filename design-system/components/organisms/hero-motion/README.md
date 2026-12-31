---
title: "HeroMotion"
description: "A slow zoom-and-fade slideshow used as a hero backdrop."
layer: "organisms"
component: "HeroMotion"
file: "app/frontend/src/lib/ui/HeroMotion.svelte"
---

# HeroMotion

A slideshow of backdrops with a slow zoom and fade, made for the back of a hero.

![HeroMotion gallery](hero-motion.png)

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Single part |
| Svelte component | `HeroMotion` |
| Code | `../../../../app/frontend/src/lib/ui/HeroMotion.svelte` |
| Follows | Own design |

## When to use it

Use it behind a billboard when several backdrops exist.

## Anatomy

- Stacked frames fill their parent, each holding one backdrop picture.
- The active frame fades in over 1.6 seconds while the others wait.
- Every picture carries a slow zoom that alternates direction per frame.

## States

- Only the first picture loads at first. The rest join after a few seconds.
- Frames that have not loaded are skipped, so a blank never shows.
- A sharper size replaces each picture once the box width is known.
- Reduced motion stops the zoom and the fades and shows one still frame.

## Behaviour

The slideshow advances on a timer, pauses off screen and stops when the tab is hidden. The paused prop holds the current frame.

## Keyboard and screen reader

The pictures are decorative with empty alt text. The parent labels the region. The part handles no keys and takes no focus.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `pictures` | `string[]` | Yes | none |
| `vtName` | `string` | No | none |
| `position` | `string` | No | `'70% 30%'` |
| `filter` | `string` | No | none |
| `every` | `number` | No | `9000` |
| `paused` | `boolean` | No | `false` |
| `onerror` | `() => void` | No | none |
| `onload` | `() => void` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--dur-page` | `300ms` | `300ms` |
| `--dur-slow` | `360ms` | `360ms` |
| `--ease-in-out` | `cubic-bezier(.65, 0, .35, 1)` | `cubic-bezier(.65, 0, .35, 1)` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |

Set in the part or at run time: `--kb-delay`, `--kb-dir`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/ui/Billboard.svelte`
- `app/frontend/src/routes/people/[id]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Image sizing goes through `tmdb-image.ts`. The first frame can carry a view transition name.
