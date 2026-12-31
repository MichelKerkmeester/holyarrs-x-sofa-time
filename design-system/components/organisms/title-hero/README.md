---
title: "TitleHero"
description: "The hero of a title page: art, badges, facts and a trailer button."
layer: "organisms"
component: "TitleHero"
file: "app/frontend/src/lib/ui/TitleHero.svelte"
---

# TitleHero

The hero of a title page, with backdrop art, a poster, badges, metadata facts and a trailer button.

![TitleHero gallery](title-hero.png)

![TitleHero states](../../../states/organisms/title-hero-states.png)

The states picture shows the movie and show forms at rest, one per row.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `TitleHero` |
| Code | `../../../../app/frontend/src/lib/ui/TitleHero.svelte` |
| Follows | Own design |

## When to use it

Use it at the top of a movie, show or artist page.

## Anatomy

- A billboard banner with the title logo or name as its heading.
- A facts row with certification, score, ratings, awards and status badges.
- An action row with the trailer button and the page actions.
- The description and a byline sit under the banner.

## Variants

- A cover picture replaces the wide backdrop and blurs the standing art.
- The minimal look shows a small thumb instead of the big art.
- The trailerFirst prop leads the actions with the trailer button.

## States

- A dark logo is inverted to white, sampled on a tiny canvas.
- A failed backdrop falls back to the poster, blurred behind a cover.
- The trailer button hides while a trailer plays in the banner.
- Breadcrumbs move to the top bar and clear when the hero leaves.

## Behaviour

The trailer button opens the full screen player with a still frame of the hero. When a trailer already plays, the button expands that one instead.

## Keyboard and screen reader

- The title is the page heading, as an h1 with the logo alt text or the name.
- The trailer button is a native button with a busy state while opening.
- Decorative icons carry aria-hidden. The part adds no keys of its own.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `title` | `string` | Yes | none |
| `kind` | `'movie' \| 'show'` | No | none |
| `tmdb` | `string \| null` | No | none |
| `mbid` | `string \| null` | No | none |
| `backdrop` | `string \| null` | No | none |
| `backdrops` | `string[]` | No | `[]` |
| `poster` | `string \| null` | No | none |
| `logo` | `string \| null` | No | none |
| `meta` | `string[]` | No | `[]` |
| `certification` | `string \| null` | No | none |
| `score` | `number \| null` | No | none |
| `badges` | `string[]` | No | `[]` |
| `status` | `StatusKind` | No | none |
| `percent` | `number` | No | none |
| `statusLabel` | `string` | No | none |
| `description` | `string` | No | none |
| `breadcrumb` | `{ href: string; label: string }[]` | No | `[]` |
| `crumbIcon` | `IconName` | No | `'film'` |
| `vtName` | `string` | No | none |
| `square` | `boolean` | No | `false` |
| `cover` | `string \| null` | No | none |
| `settled` | `boolean` | No | `true` |
| `byline` | `Snippet` | No | none |
| `actions` | `Snippet` | No | none |
| `trailerFirst` | `boolean` | No | `false` |
| `ratings` | `boolean` | No | `true` |
| `showFacts` | `boolean` | No | `true` |
| `tagline` | `string \| null` | No | none |
| `originalName` | `string \| null` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--r-card` | `calc(12px * var(--radius-scale))` | `calc(12px * var(--radius-scale))` |
| `--r-pill` | `999px` | `999px` |
| `--s-4` | `1rem` | `1rem` |
| `--s-5` | `1.25rem` | `1.25rem` |
| `--shade` | `#000` | `#000` |
| `--tag-font` | `600 .6875rem / 1 var(--font-ui)` | `600 .6875rem / 1 var(--font-ui)` |
| `--tag-h` | `1.25rem` | `1.25rem` |
| `--tag-pad` | `0 .4375rem` | `0 .4375rem` |
| `--tag-r` | `calc(5px * var(--radius-scale))` | `calc(5px * var(--radius-scale))` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/ExploreHero.svelte`
- `app/frontend/src/lib/discover/TitlePage.svelte`
- `app/frontend/src/lib/mediafiles/CopyControls.svelte`
- `app/frontend/src/lib/mediafiles/RelinkFolder.svelte`
- `app/frontend/src/lib/movies/MovieVersions.svelte`
- `app/frontend/src/lib/shows/EpisodeList.svelte`
- `app/frontend/src/lib/shows/SeasonFolds.svelte`
- `app/frontend/src/lib/shows/ShowPage.svelte`
- `app/frontend/src/lib/shows/ShowVersions.svelte`
- `app/frontend/src/lib/ui/GrowCard.svelte`
- `app/frontend/src/lib/ui/HoverPreview.svelte`
- `app/frontend/src/routes/library/[id]/+page.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Metadata loading is shared and cached in `richMetadata`. Word helpers like `runtimeWords` export from the same file.
