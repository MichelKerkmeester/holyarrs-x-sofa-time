---
title: "PageLoader"
description: "A calm page loader that keeps aria-busy on while any loader is busy."
layer: "organisms"
component: "PageLoader"
file: "app/frontend/src/lib/ui/PageLoader.svelte"
---

# PageLoader

A page loader that appears after a short delay, fades the content in and keeps aria-busy on while any loader is busy.

![PageLoader gallery](page-loader.png)

![PageLoader states](../../../states/organisms/page-loader-states.png)

The states picture shows rest with the loaded page and busy with the loader.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `PageLoader` |
| Code | `../../../../app/frontend/src/lib/ui/PageLoader.svelte` |
| Follows | Own design |

## When to use it

Use it around the main content of a page that loads data. It is for a whole page. The sk parts copy one shape, and Skeleton is the plain block.

## Anatomy

- A centered loader box with a mark, a status line and an optional retry button.
- The content snippet replaces it once loading ends.

## States

- Fast loads never show the loader at all.
- The mark appears after 300 milliseconds, the status line after 3 seconds.
- After 10 seconds a reassure line and a try-again button appear.
- A shown loader stays up for a minimum time, so it never flashes.

## Behaviour

While any loader is busy, the main element keeps aria-busy. When data arrives, the content fades in unless motion is reduced.

## Keyboard and screen reader

- The loader box is a progressbar with the loading label.
- The status line is a polite live region.
- The retry button is a native button.
- The part adds no keys of its own.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `loading` | `boolean` | Yes | none |
| `children` | `Snippet` | No | none |
| `status` | `string` | No | `''` |
| `label` | `string` | No | `t('ui.pageLoader.loading')` |
| `immediate` | `boolean` | No | `false` |
| `cached` | `boolean` | No | `false` |
| `onretry` | `() => void` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--accent-fill` | `#d42d24` | `#d42d24` |
| `--accent-fill-hover` | `#c42a21` | `#c42a21` |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--r-btn` | `calc(10px * var(--radius-scale))` | `calc(10px * var(--radius-scale))` |
| `--t-callout` | `400 .875rem / 1.4 var(--font-ui)` | `400 .875rem / 1.4 var(--font-ui)` |
| `--t-footnote` | `500 .75rem / 1.3 var(--font-ui)` | `500 .75rem / 1.3 var(--font-ui)` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
| `--text-on-red` | `#ffffff` | `#ffffff` |

Set in the part or at run time: `--topbar-h`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitlePage.svelte`
- `app/frontend/src/lib/downloads/DlEmpty.svelte`
- `app/frontend/src/lib/mediafiles/LibraryList.svelte`
- `app/frontend/src/lib/music/ArtistOverview.svelte`
- `app/frontend/src/routes/(home)/+page.svelte`
- `app/frontend/src/routes/activity/playback/+page.svelte`
- `app/frontend/src/routes/explore/+page.svelte`
- `app/frontend/src/routes/health/+page.svelte`
- `app/frontend/src/routes/library/[id]/+page.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
- `app/frontend/src/routes/library/collections/[id]/+page.svelte`
- `app/frontend/src/routes/library/copies/+page.svelte`
- `app/frontend/src/routes/library/deleted/+page.svelte`
- `app/frontend/src/routes/library/import/+page.svelte`
- `app/frontend/src/routes/library/leaving-soon/+page.svelte`
- `app/frontend/src/routes/library/missing-subtitles/+page.svelte`
- `app/frontend/src/routes/library/stats/+page.svelte`
- `app/frontend/src/routes/music/album/[mbid]/+page.svelte`
- `app/frontend/src/routes/people/[id]/+page.svelte`
- `app/frontend/src/routes/popular/+page.svelte`
- `app/frontend/src/routes/requests/+page.svelte`
- `app/frontend/src/routes/settings/pick-rules/[id]/+page.svelte`
- `app/frontend/src/routes/welcome/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Timing rules live in `pageload.ts`. The mark is the OrbitMark part.
- The cached prop skips the hold for a warm load.
