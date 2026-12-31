---
title: "SkPerson"
description: "A loading stand-in for a person circle with name and role lines."
layer: "skeletons"
component: "SkPerson"
file: "app/frontend/src/lib/ui/sk/SkPerson.svelte"
---

# SkPerson

A loading stand-in for a person circle, with a round placeholder and name and role lines.

![SkPerson gallery](sk-person.png)

| Fact | Value |
|------|-------|
| Layer | Skeleton |
| Kind | Single part |
| Svelte component | `SkPerson` |
| Code | `../../../../app/frontend/src/lib/ui/sk/SkPerson.svelte` |
| Follows | Own design |

## When to use it

Use it in a cast row while the people load.

## Anatomy

- A round placeholder with a name line and a role line.
- The width adds 16 pixels for the padding of the real circle.

## States

- The size prop matches the real person circle.
- The shimmer and its colours come from `.sk` in `app/frontend/src/lib/core/tokens.css`.
- Reduced motion leaves a still tinted tile without the sweep.

## Keyboard and screen reader

- The stand-in is aria-hidden and takes no focus.
- Status words come from the wrapper, not here. Silhouette sets aria-busy and Orbit sets `role="status"`.
- The part handles no keys.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `size` | `number` | No | `96` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
Set in the part or at run time: `--size`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/ui/sk/SkGrid.svelte`
- `app/frontend/src/lib/ui/sk/SkRail.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- SkRail and SkGrid compose this stand-in for cast rows.
