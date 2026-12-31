---
title: "EmptyState"
description: "A centered placeholder with icon, text and one optional action."
layer: "molecules"
component: "EmptyState"
file: "app/frontend/src/lib/ui/EmptyState.svelte"
---

# EmptyState

A centered placeholder with an icon, a title, a text and one optional action, which can serve as the whole page.

![EmptyState gallery](empty-state.png)

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Compound part |
| Svelte component | `EmptyState` |
| Code | `../../../../app/frontend/src/lib/ui/EmptyState.svelte` |
| Follows | Own design |

## When to use it

Use it when a request worked and found nothing to show. A failed load uses [load-error](../load-error/README.md) instead, and a wait in progress uses [skeleton](../../atoms/skeleton/README.md) or [page-loader](../../organisms/page-loader/README.md).

## Anatomy

The part centers an icon circle, a title, an optional text and an optional action row. The action row holds one primary button and any extra content.

## Sizes

The default padding is 48 pixels, and the icon circle is 60 pixels. The `compact` prop shrinks both, so the part fits a small panel.

## States

The part is not interactive, so it has no hover, focus or chosen state of its own. The action button inside carries its own states.

## Behaviour

The action opens as a link when it has an `href`, and as a button otherwise. The text and the action row appear only when they are passed.

## Keyboard and screen reader

The part has no keyboard handling of its own. The action is a shared button, so Tab, Enter and Space work there. The title is an `h1` when `page` is set, and an `h2` otherwise.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `icon` | `IconName` | No | `'info'` |
| `title` | `string` | Yes | none |
| `text` | `string` | No | none |
| `action` | `{ label: string; href?: string; onclick?: () => void; icon?: IconName }` | No | none |
| `compact` | `boolean` | No | `false` |
| `page` | `boolean` | No | `false` |
| `children` | `Snippet` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--t-body` | `400 .9375rem / 1.5 var(--font-ui)` | `400 .9375rem / 1.5 var(--font-ui)` |
| `--t-title3` | `600 1.1875rem / 1.25 var(--font-title, var(--font-display))` | `600 1.1875rem / 1.25 var(--font-title, var(--font-display))` |
| `--t-title3-track` | `-0.014em` | `-0.014em` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/CalEmpty.svelte`
- `app/frontend/src/lib/discover/CatalogGrid.svelte`
- `app/frontend/src/lib/discover/TitlePage.svelte`
- `app/frontend/src/lib/mediafiles/FolderPicker.svelte`
- `app/frontend/src/lib/mediafiles/LibraryList.svelte`
- `app/frontend/src/lib/mediafiles/ReleaseList.svelte`
- `app/frontend/src/lib/migrate/ChooseStep.svelte`
- `app/frontend/src/lib/migrate/ReadStep.svelte`
- `app/frontend/src/lib/music/MusicNewTab.svelte`
- `app/frontend/src/lib/music/MusicTrendingRows.svelte`
- `app/frontend/src/lib/sources/FollowedGroups.svelte`
- `app/frontend/src/routes/+error.svelte`
- `app/frontend/src/routes/add-ons/+page.svelte`
- `app/frontend/src/routes/add-ons/[plugin]/[page]/+page.svelte`
- `app/frontend/src/routes/add-ons/indexers/+page.svelte`
- `app/frontend/src/routes/add-ons/languages/+page.svelte`
- `app/frontend/src/routes/ai/approve/+page.svelte`
- `app/frontend/src/routes/calendar/+page.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/downloads/+page.svelte`
- `app/frontend/src/routes/explore/+page.svelte`
- `app/frontend/src/routes/library/copies/+page.svelte`
- `app/frontend/src/routes/library/deleted/+page.svelte`
- `app/frontend/src/routes/library/import-files/+page.svelte`
- `app/frontend/src/routes/library/import/+page.svelte`
- `app/frontend/src/routes/library/leaving-soon/+page.svelte`
- `app/frontend/src/routes/library/missing-subtitles/+page.svelte`
- `app/frontend/src/routes/library/stats/+page.svelte`
- `app/frontend/src/routes/people/[id]/+page.svelte`
- `app/frontend/src/routes/popular/+page.svelte`
- `app/frontend/src/routes/requests/+page.svelte`
- `app/frontend/src/routes/settings/+page.svelte`
- `app/frontend/src/routes/settings/alerts/+page.svelte`
- `app/frontend/src/routes/settings/backups/+page.svelte`
- `app/frontend/src/routes/settings/cleanup/+page.svelte`
- `app/frontend/src/routes/settings/downloaders/+page.svelte`
- `app/frontend/src/routes/settings/library-folders/+page.svelte`
- `app/frontend/src/routes/settings/media-servers/+page.svelte`
- `app/frontend/src/routes/settings/outside-lists/+page.svelte`
- `app/frontend/src/routes/settings/pick-rules/+page.svelte`
- `app/frontend/src/routes/settings/pick-rules/[id]/+page.svelte`
- `app/frontend/src/routes/settings/sources/+page.svelte`
- `app/frontend/src/routes/settings/subtitles/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

The icon defaults to `info`, and the action button is always the primary variant. Extra content renders after the action button.
