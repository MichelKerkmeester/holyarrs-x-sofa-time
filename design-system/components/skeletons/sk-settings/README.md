---
title: "SkSettings"
description: "A loading stand-in for settings cards."
layer: "skeletons"
component: "SkSettings"
file: "app/frontend/src/lib/ui/sk/SkSettings.svelte"
---

# SkSettings

A loading stand-in for settings cards: a heading line, then label and field rows, in a chosen count.

![SkSettings gallery](sk-settings.png)

| Fact | Value |
|------|-------|
| Layer | Skeleton |
| Kind | Single part |
| Svelte component | `SkSettings` |
| Code | `../../../../app/frontend/src/lib/ui/sk/SkSettings.svelte` |
| Follows | Own design |

## When to use it

Use it on a settings page while its panels load.

## Anatomy

- A bordered panel per card with a heading line.
- Each row pairs a label line with a field cap.

## States

- The card and row counts are props, so the page keeps its height.
- The `.sk` class and its colours live in `app/frontend/src/lib/core/tokens.css`.
- A reduced motion setting stills the shimmer into a tinted tile.

## Keyboard and screen reader

- Every panel is aria-hidden and takes no focus.
- Silhouette speaks through aria-busy and Orbit through `role="status"`. This stand-in stays silent.
- The part handles no keys.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `cards` | `number` | No | `1` |
| `rows` | `number` | No | `3` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--r-btn` | `calc(10px * var(--radius-scale))` | `calc(10px * var(--radius-scale))` |
| `--r-panel` | `calc(16px * var(--radius-scale))` | `calc(16px * var(--radius-scale))` |
| `--s-4` | `1rem` | `1rem` |
| `--s-5` | `1.25rem` | `1.25rem` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/health/LogsView.svelte`
- `app/frontend/src/lib/migrate/MoveSkeleton.svelte`
- `app/frontend/src/lib/plugins/LanguagesSection.svelte`
- `app/frontend/src/lib/sources/SitesSection.svelte`
- `app/frontend/src/routes/add-ons/+page.svelte`
- `app/frontend/src/routes/settings/ai/+page.svelte`
- `app/frontend/src/routes/settings/alerts/+page.svelte`
- `app/frontend/src/routes/settings/api/+page.svelte`
- `app/frontend/src/routes/settings/backups/+page.svelte`
- `app/frontend/src/routes/settings/downloaders/+page.svelte`
- `app/frontend/src/routes/settings/health/+page.svelte`
- `app/frontend/src/routes/settings/library-folders/+page.svelte`
- `app/frontend/src/routes/settings/media-servers/+page.svelte`
- `app/frontend/src/routes/settings/music/+page.svelte`
- `app/frontend/src/routes/settings/naming/+page.svelte`
- `app/frontend/src/routes/settings/outside-lists/+page.svelte`
- `app/frontend/src/routes/settings/parts/+page.svelte`
- `app/frontend/src/routes/settings/pick-rules/+page.svelte`
- `app/frontend/src/routes/settings/remote-access/+page.svelte`
- `app/frontend/src/routes/settings/requests/+page.svelte`
- `app/frontend/src/routes/settings/schedules/+page.svelte`
- `app/frontend/src/routes/settings/search/+page.svelte`
- `app/frontend/src/routes/settings/sign-in/+page.svelte`
- `app/frontend/src/routes/settings/sources/+page.svelte`
- `app/frontend/src/routes/settings/sources/[id]/+page.svelte`
- `app/frontend/src/routes/settings/storage/+page.svelte`
- `app/frontend/src/routes/settings/subtitles/+page.svelte`
- `app/frontend/src/routes/settings/this-app/+page.svelte`
- `app/frontend/src/routes/settings/title-defaults/+page.svelte`
- `app/frontend/src/routes/settings/tmdb/+page.svelte`
- `app/frontend/src/routes/settings/users/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The field cap width matches the real inputs.
