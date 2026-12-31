---
title: "Billboard"
description: "A hero banner with art, an optional trailer and a quiet text mode."
layer: "organisms"
component: "Billboard"
file: "app/frontend/src/lib/ui/Billboard.svelte"
---

# Billboard

A hero banner with backdrop art, an optional trailer that autoplays in view, and a quiet text mode.

![Billboard gallery](billboard.png)

![Billboard states](../../../states/organisms/billboard-states.png)

The states picture shows the movie and show forms at rest, one per row.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `Billboard` |
| Code | `../../../../app/frontend/src/lib/ui/Billboard.svelte` |
| Follows | Own design |

## When to use it

Use it at the top of a title page or a home row. It carries the heading, the facts and the actions of the title.

## Anatomy

- A full width banner with backdrop art, a dark shade and the text column at the start edge.
- Snippets fill the top strip, the heading, the facts, the folded text and the actions.
- A trailer player can take over the art once its sources load.

## Variants

- The minimal look turns it into a compact flat card with a small thumb and no trailer.
- The quiet mode folds the extra text away and shrinks the heading until hover or focus.

## States

- A placeholder with the title name shows while the art loads, and after six seconds even on a slow server.
- A failed picture falls back to the placeholder and reports through onpictureerror.
- The shade darkens while the trailer plays, so the controls stay readable.
- Reduced motion drops the transitions and keeps the quiet fold closed.

## Behaviour

The trailer arms only while the banner is mostly on screen, settled and not finished. It waits a short dwell, then loads sources and plays muted.

The once prop plays it a single time. Coming back from the full screen player resumes at the saved time. A new title resets everything.

## Keyboard and screen reader

- The section carries the label prop as its aria-label.
- The pictures carry empty alt text, so screen readers skip them.
- With reveal set, keyboard focus inside opens the folded text in quiet mode.
- The part adds no keys of its own. The actions are ordinary links and buttons.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `label` | `string` | Yes | none |
| `testid` | `string` | No | none |
| `kind` | `'movie' \| 'show'` | No | none |
| `tmdb` | `string \| null` | No | none |
| `title` | `string` | Yes | none |
| `videos` | `Video[]` | No | none |
| `pictures` | `string[]` | No | `[]` |
| `vtName` | `string` | No | none |
| `position` | `string` | No | `'70% 25%'` |
| `settled` | `boolean` | No | `true` |
| `reveal` | `boolean` | No | `false` |
| `once` | `boolean` | No | `false` |
| `onpictureerror` | `() => void` | No | none |
| `thumb` | `string \| null` | No | none |
| `thumbSquare` | `boolean` | No | `false` |
| `art` | `Snippet` | No | none |
| `top` | `Snippet` | No | none |
| `heading` | `Snippet` | Yes | none |
| `meta` | `Snippet` | No | none |
| `fold` | `Snippet` | No | none |
| `actions` | `Snippet` | No | none |
| `after` | `Snippet` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--dur-hero` | `900ms` | `900ms` |
| `--dur-slow` | `360ms` | `360ms` |
| `--ease-in-out` | `cubic-bezier(.65, 0, .35, 1)` | `cubic-bezier(.65, 0, .35, 1)` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--font-display` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Display', ui-sans-serif, system-ui, sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Display', ui-sans-serif, system-ui, sans-serif` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--gutter` | `clamp(1rem, 3vw, 2.5rem)` | `clamp(1rem, 3vw, 2.5rem)` |
| `--on-art` | `#fff` | `#fff` |
| `--on-art-ink` | `#111` | `#111` |
| `--r-btn` | `calc(10px * var(--radius-scale))` | `calc(10px * var(--radius-scale))` |
| `--radius-scale` | `1` | `1` |

Set in the part or at run time: `--hero-btn`, `--hero-ink`, `--hero-r`, `--title-h`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/ExploreHero.svelte`
- `app/frontend/src/lib/requests/RequestWindow.svelte`
- `app/frontend/src/lib/ui/TitleHero.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Trailer timing lives in `trailer.ts` and `autoplay.svelte.ts`. The quiet phases come from `hero-quiet.ts`.
- The full screen handoff goes through `theater.svelte.ts`.
