---
title: "Poster"
description: "A poster image that shows a placeholder until the art loads."
layer: "atoms"
component: "Poster"
file: "app/frontend/src/lib/ui/Poster.svelte"
---

# Poster

A poster image that holds a generated placeholder until the art loads, and keeps it when the load fails.

![Poster gallery](poster.png)

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Compound part |
| Svelte component | `Poster` |
| Code | `../../../../app/frontend/src/lib/ui/Poster.svelte` |
| Follows | Own design |

## When to use it

Use it wherever a poster sized image arrives from a remote source.

## Anatomy

The poster is a fixed ratio box with a rounded edge. A generated placeholder fills it until the image lands. The image then covers the whole box.

## States

- Nothing here is clickable.
- The placeholder sweeps while the image loads.
- A failed image returns to the placeholder with the name.
- An unusable address shows the placeholder at once.

## Behaviour

- Small boxes ask the server for a 250px copy.
- Only own art routes can resize.
- The loading placeholder shows no initials.
- Images load lazily and never send a referrer.

## Keyboard and screen reader

Nothing here listens for keys. The image carries an empty alt and stays decorative. The placeholder is hidden from readers too.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `src` | `string \| null` | No | none |
| `name` | `string` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--ha-steel` | `var(--text-faint)` | `var(--text-faint)` |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--poster-ratio` | `2 / 3` | `2 / 3` |
| `--r-sm` | `calc(6px * var(--radius-scale))` | `calc(6px * var(--radius-scale))` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/downloads/DlPane.svelte`
- `app/frontend/src/lib/downloads/DlRow.svelte`
- `app/frontend/src/lib/downloads/DlSections.svelte`
- `app/frontend/src/lib/downloads/HistoryDetail.svelte`
- `app/frontend/src/lib/downloads/HistoryLine.svelte`
- `app/frontend/src/lib/downloads/HistoryList.svelte`
- `app/frontend/src/lib/mediafiles/ChangeMatchSheet.svelte`
- `app/frontend/src/lib/mediafiles/ImportList.svelte`
- `app/frontend/src/lib/mediafiles/LibraryList.svelte`
- `app/frontend/src/lib/mediafiles/ReleaseList.svelte`
- `app/frontend/src/lib/mediafiles/RenamePreview.svelte`
- `app/frontend/src/lib/mediaservers/PlexPlayback.svelte`
- `app/frontend/src/lib/requests/RequestWindow.svelte`
- `app/frontend/src/routes/library/copies/+page.svelte`
- `app/frontend/src/routes/library/deleted/+page.svelte`
- `app/frontend/src/routes/library/leaving-soon/+page.svelte`
- `app/frontend/src/routes/library/missing-subtitles/+page.svelte`
- `app/frontend/src/routes/people/[id]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- A shared observer reports the box width for sizing.
