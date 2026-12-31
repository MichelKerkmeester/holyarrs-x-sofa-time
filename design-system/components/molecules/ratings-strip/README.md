---
title: "RatingsStrip"
description: "A row of outside rating scores, each with a short source mark."
layer: "molecules"
component: "RatingsStrip"
file: "app/frontend/src/lib/ui/RatingsStrip.svelte"
---

# RatingsStrip

A row of rating scores from outside sources, drawn as text where a source has no logo.

![RatingsStrip gallery](ratings-strip.png)

![RatingsStrip states](../../../states/molecules/ratings-strip-states.png)

The states picture shows the strip with scores and the bare picture it sits on when no scores exist.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Single part |
| Svelte component | `RatingsStrip` |
| Code | `../../../../app/frontend/src/lib/ui/RatingsStrip.svelte` |
| Follows | Own design |

## When to use it

Use it under a title hero to show how outside sites rate the title. The row appears only when at least one score is present.

## Anatomy

The part is a list of scores, each with a source mark and a value. Sources with a drawn logo show it, and the rest show short letters.

## States

- No scores means no list at all.
- A source with votes shows them in the tooltip.
- Percent sources show a percent, and Metacritic shows a bare number.

## Behaviour

Each mark carries its source color, and the value uses tabular numbers. The row wraps onto more lines when space runs out.

## Keyboard and screen reader

The part is not interactive, and no key does anything here. The list is named Ratings, each mark is hidden, and a hidden span reads the source name after the value.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `scores` | `OutsideScore[]` | No | `[]` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--radius-scale` | `1` | `1` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/ui/TitleHero.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

The extras loader drops unknown sources and out-of-range scores before they reach this part. Two Rotten Tomatoes sources draw their own logos, and the rest use letter marks.
