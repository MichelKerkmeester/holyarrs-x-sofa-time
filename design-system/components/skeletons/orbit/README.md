---
title: "Orbit"
description: "A small spinning ring with an optional status line."
layer: "skeletons"
component: "Orbit"
file: "app/frontend/src/lib/ui/sk/Orbit.svelte"
---

# Orbit

A small spinning ring with an optional status line, announced politely, for a region that is slow to load.

![Orbit gallery](orbit.png)

| Fact | Value |
|------|-------|
| Layer | Skeleton |
| Kind | Single part |
| Svelte component | `Orbit` |
| Code | `../../../../app/frontend/src/lib/ui/sk/Orbit.svelte` |
| Follows | Own design |

## When to use it

Use it inside a small region that waits, not for a whole page.

## Anatomy

- A ring svg with a faint track circle and an accent arc.
- An optional status line sits beside the ring.

## States

- The arc spins about once per second until the region loads.
- Reduced motion swaps the spin for a soft pulse.

## Behaviour

Orbit is one of the loading parts. The `.sk` shimmer and its colours come from `app/frontend/src/lib/core/tokens.css`, and reduced motion turns that shimmer into a still tinted tile.

Orbit itself carries no `.sk` tile. It exposes `role="status"` with a screen-reader loading label when no status text is given.

## Keyboard and screen reader

- The ring svg is hidden from assistive tech.
- The wrapper exposes `role="status"` and aria-live polite, so the label is announced.
- Without a status prop, a screen-reader only Loading word is read.
- The part takes no focus and handles no keys.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `status` | `string` | No | `''` |
| `size` | `number` | No | `24` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--accent` | `#e5352b` | `#ff453a` |
| `--t-callout` | `400 .875rem / 1.4 var(--font-ui)` | `400 .875rem / 1.4 var(--font-ui)` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/music/MusicNewTab.svelte`
- `app/frontend/src/lib/plugins/RemoteAccess.svelte`
- `app/frontend/src/lib/ui/sk/Silhouette.svelte`
- `app/frontend/src/routes/search/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The ring colour comes from the accent token.
- Silhouette embeds this ring and carries aria-busy itself.
