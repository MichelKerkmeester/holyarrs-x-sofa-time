---
title: "StatusIcon"
description: "Animated status glyphs, one per request state."
layer: "atoms"
component: "StatusIcon"
file: "app/frontend/src/lib/ui/StatusIcon.svelte"
---

# StatusIcon

A small animated glyph per request state, with a faint backing shape and a moving part.

![StatusIcon gallery](status-icon.png)

![StatusIcon variants](../../../states/atoms/status-icon-states.png)

The variants picture shows all nine statuses.

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `StatusIcon` |
| Code | `../../../../app/frontend/src/lib/ui/StatusIcon.svelte` |
| Follows | Own design |

## When to use it

Use it where a state needs motion, such as a download in progress.

A flat dot uses [StatusDot](../status-dot/README.md). A word with a colour uses [StatusPill](../../molecules/status-pill/README.md).

## Anatomy

The icon is one svg glyph built from up to four paths. A faint fill sits behind the outline. A moving part and a drawn check complete some states.

## Variants

- `status` picks pending, upcoming, searching, downloading, importing, processing, ready, failed or declined.

## Sizes

- The `size` prop sets both sides, 16px by default.

## States

- Nothing here answers to pointer or keys.
- Downloading nudges, searching sweeps and processing spins.
- Ready draws its check once.
- These moves run only when motion is allowed.
- `motion` set to false stops every move.

## Behaviour

- An unknown state word falls back to the busy spinner.

## Keyboard and screen reader

Keys do not move the glyph. The glyph carries `aria-hidden`, so readers skip it. A written state must stand beside the glyph.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `status` | `StatusKey` | Yes | none |
| `size` | `number` | No | `16` |
| `motion` | `boolean` | No | `true` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
This part uses no tokens.
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/migrate/StepCapsule.svelte`
- `app/frontend/src/lib/requests/RequestsBoard.svelte`
- `app/frontend/src/lib/requests/RequestsFilter.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The glyph table lives in the module script of the source.
- The helper `statusKey` maps a word to a key.
