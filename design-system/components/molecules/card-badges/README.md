---
title: "CardBadges"
description: "Corner marks for a card: ownership state and a freshness tag."
layer: "molecules"
component: "CardBadges"
file: "app/frontend/src/lib/ui/CardBadges.svelte"
---

# CardBadges

The corner marks of a card, an ownership mark and a freshness tag, in two sizes.

![CardBadges gallery](card-badges.png)

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Single part |
| Svelte component | `CardBadges` |
| Code | `../../../../app/frontend/src/lib/ui/CardBadges.svelte` |
| Follows | Own design |

## When to use it

Use it on a poster or wide card that shows its state in the corner. A state with words beside the art uses [status-pill](../status-pill/README.md), and a row state uses [status-label](../status-label/README.md).

## Anatomy

The part draws up to two marks over the card art. The ownership mark sits in the top corner, and the freshness tag sits at the bottom center.

- The ownership mark is a round badge with a state icon or a progress ring.
- The freshness tag is a small pill with the server's own words.

## Variants

The `owned` prop draws the ownership mark, and the `fresh` prop draws the freshness tag. Either can be missing, and then nothing is drawn for it.

## Sizes

The default size draws a 28 pixel mark and a 17 pixel tag. The `sm` size draws a 20 pixel mark and a 16 pixel tag.

## States

- `available` and `partial` draw a check or a minus on the have color.
- `downloading` draws a progress ring, filled by the percent in the label.
- `requested` draws a clock, and `declined` draws a cross.
- A label without a percent draws only the ring track.
- Forced colors adds an outline, because the fills drop out.

## Behaviour

Both marks sit over the art and let clicks pass through, so the card stays clickable. The freshness tag shows the server line in the picked language.

## Keyboard and screen reader

The part is not interactive and has no keyboard handling of its own. Each mark is an image with the state label as its accessible name, and the drawn icon inside is hidden.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `fresh` | `Fresh \| null` | No | `null` |
| `owned` | `CardOwned \| null` | No | `null` |
| `size` | `'sm' \| 'md'` | No | `'md'` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--accent-fill` | `#d42d24` | `#d42d24` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--mark-ask` | `#f0a020` | `#f0a020` |
| `--mark-ask-ink` | `#2a1a00` | `#2a1a00` |
| `--mark-dl` | `#4f46e5` | `#4f46e5` |
| `--mark-have` | `#1f9d48` | `#1f9d48` |
| `--mark-ink` | `#fff` | `#fff` |
| `--mark-no` | `#d92d20` | `#d92d20` |
| `--mark-ring` | `rgb(0 0 0 / 22%)` | `rgb(0 0 0 / 22%)` |
| `--radius-scale` | `1` | `1` |
| `--shade` | `#000` | `#000` |

Set in the part or at run time: `--accent-ink`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/search-cards.svelte.ts`
- `app/frontend/src/lib/ui/GrowCard.svelte`
- `app/frontend/src/lib/ui/PosterCard.svelte`
- `app/frontend/src/lib/ui/WideCard.svelte`
- `app/frontend/src/routes/people/[id]/+page.svelte`
<!-- component-pages:where-used:end -->
