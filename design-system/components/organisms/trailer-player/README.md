---
title: "TrailerPlayer"
description: "A trailer player that tries each source until one works."
layer: "organisms"
component: "TrailerPlayer"
file: "app/frontend/src/lib/ui/TrailerPlayer.svelte"
---

# TrailerPlayer

A player that runs one trailer over a card or hero, trying each source in turn until one plays.

![TrailerPlayer gallery](trailer-player.png)

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `TrailerPlayer` |
| Code | `../../../../app/frontend/src/lib/ui/TrailerPlayer.svelte` |
| Follows | Own design |

## When to use it

Use it where a trailer button or an autoplaying hero needs a player.

## Anatomy

- A video or a sandboxed embed frame fills its parent box.
- A control group holds sound, pause, replay and expand buttons.
- A full area button can hand the trailer to the full screen player.

## Variants

- Sources are direct files, HLS streams or embeds. Each one is tried in turn.
- The repeat prop loops the trailer and reuses a warmed up video.
- The corner and top props move the controls for cards and heroes.

## States

- The player starts muted and fades in when playback begins.
- A source that never starts is dropped after eight seconds.
- When every source fails, the fail callback runs and a replay button can show.
- Direct sources can switch to a second stream that carries the sound.

## Behaviour

Only one player runs at a time, claimed through the shared player lock. The start prop seeks once, and a control press within 600 milliseconds does not expand.

## Keyboard and screen reader

- The video and the embed carry the trailer label with the title.
- The embed frame stays out of the tab order.
- The controls are native buttons in a labelled group.
- The part adds no keys of its own.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `sources` | `TrailerSource[]` | Yes | none |
| `title` | `string` | Yes | none |
| `repeat` | `boolean` | No | `false` |
| `controls` | `boolean` | No | `true` |
| `pausable` | `boolean` | No | `false` |
| `onfail` | `() => void` | No | none |
| `onended` | `() => void` | No | none |
| `onplaying` | `() => void` | No | none |
| `onpause` | `(paused: boolean) => void` | No | none |
| `onexpand` | `(o: TheaterHandoff) => void` | No | none |
| `start` | `number` | No | `0` |
| `sharp` | `boolean` | No | `false` |
| `corner` | `boolean` | No | `false` |
| `top` | `boolean` | No | `false` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--dur-fast` | `150ms` | `150ms` |
| `--dur-slow` | `360ms` | `360ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--gutter` | `clamp(1rem, 3vw, 2.5rem)` | `clamp(1rem, 3vw, 2.5rem)` |
| `--on-art` | `#fff` | `#fff` |
| `--radius-scale` | `1` | `1` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/requests/RequestWindow.svelte`
- `app/frontend/src/lib/ui/Billboard.svelte`
- `app/frontend/src/lib/ui/GrowCard.svelte`
- `app/frontend/src/lib/ui/HoverPreview.svelte`
- `app/frontend/src/routes/people/[id]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Source picking and the player lock live in `trailer.ts` and `autoplay.svelte.ts`.
- HLS attach goes through `hls-player.ts`.
- A debug log appears when the page url carries trailerdebug.
