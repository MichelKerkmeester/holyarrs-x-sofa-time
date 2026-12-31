---
title: "LoadError"
description: "An error state: a compact banner when old data is still shown, otherwise a full block."
layer: "molecules"
component: "LoadError"
file: "app/frontend/src/lib/ui/LoadError.svelte"
---

# LoadError

An error message that stays a compact banner while old data is on screen and grows to a full block otherwise.

![LoadError gallery](load-error.png)

![LoadError states](../../../states/molecules/load-error-states.png)

The states picture shows rest and busy, with the inline and network forms on their own rows.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Compound part |
| Svelte component | `LoadError` |
| Code | `../../../../app/frontend/src/lib/ui/LoadError.svelte` |
| Follows | Own design |

## When to use it

Use it where a load can fail, with a retry when a retry can help. A request that worked and found nothing uses [empty-state](../empty-state/README.md) instead, and a wait uses [skeleton](../../atoms/skeleton/README.md).

## Anatomy

The full block centers an alert icon, a heading, a help line and an optional retry button. The inline banner holds an alert icon, one line and a small retry button.

## Variants

- With `hasData`, the error stays an inline banner over the old content.
- Without `hasData`, the error grows to a full block.
- The `network` flag swaps the help line for a connection hint.

## States

- The retry button shows its busy state while a retry runs.
- No `onretry` means no retry button at all.
- A message that matches the switched-off words shows one calm info line instead.
- When a page notice already covers it, the part renders nothing.

## Behaviour

The inline banner says the old content is still shown, and the full block asks to try again. The default message reads Could not load this.

## Keyboard and screen reader

There is no own key handling, and the retry is a shared button. The inline banner carries the status role, and the full block carries the alert role. The calm source line also carries the status role.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `hasData` | `boolean` | Yes | none |
| `message` | `string` | No | `t('ui.loadError.couldNotLoad')` |
| `onretry` | `() => void` | No | none |
| `busy` | `boolean` | No | `false` |
| `network` | `boolean` | No | `false` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--fail` | `#d70015` | `#ff6961` |
| `--fail-text` | `#b3000f` | `var(--fail)` |
| `--r-btn` | `calc(10px * var(--radius-scale))` | `calc(10px * var(--radius-scale))` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--t-callout` | `400 .875rem / 1.4 var(--font-ui)` | `400 .875rem / 1.4 var(--font-ui)` |
| `--t-title3` | `600 1.1875rem / 1.25 var(--font-title, var(--font-display))` | `600 1.1875rem / 1.25 var(--font-title, var(--font-display))` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
| `--wait` | `#b25000` | `#ffb340` |
| `--wait-text` | `#8f4000` | `var(--wait)` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/LocalSkipCard.svelte`
- `app/frontend/src/lib/alerts/FinishAlerts.svelte`
- `app/frontend/src/lib/arrapi/SeerrCard.svelte`
- `app/frontend/src/lib/discover/CatalogGrid.svelte`
- `app/frontend/src/lib/discover/HiddenCard.svelte`
- `app/frontend/src/lib/discover/TitlePage.svelte`
- `app/frontend/src/lib/downloads/HistoryFrame.svelte`
- `app/frontend/src/lib/downloads/OwnTraits.svelte`
- `app/frontend/src/lib/health/LogsView.svelte`
- `app/frontend/src/lib/mediafiles/LibraryCards.svelte`
- `app/frontend/src/lib/mediafiles/LibraryList.svelte`
- `app/frontend/src/lib/mediafiles/ReleaseList.svelte`
- `app/frontend/src/lib/migrate/ReadStep.svelte`
- `app/frontend/src/lib/music/ArtistOverview.svelte`
- `app/frontend/src/lib/music/ArtistPage.svelte`
- `app/frontend/src/lib/plugins/LanguagesSection.svelte`
- `app/frontend/src/lib/plugins/PluginSettings.svelte`
- `app/frontend/src/lib/requests/ReportsList.svelte`
- `app/frontend/src/lib/setup/DownloadsForm.svelte`
- `app/frontend/src/lib/shows/ShowPage.svelte`
- `app/frontend/src/lib/sources/ConnectBridge.svelte`
- `app/frontend/src/lib/sources/FollowedGroups.svelte`
- `app/frontend/src/lib/sources/SitesSection.svelte`
- `app/frontend/src/routes/(home)/+page.svelte`
- `app/frontend/src/routes/activity/playback/+page.svelte`
- `app/frontend/src/routes/add-ons/+page.svelte`
- `app/frontend/src/routes/calendar/+page.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/downloads/+page.svelte`
- `app/frontend/src/routes/explore/+page.svelte`
- `app/frontend/src/routes/health/+page.svelte`
- `app/frontend/src/routes/library/[id]/+page.svelte`
- `app/frontend/src/routes/library/collections/[id]/+page.svelte`
- `app/frontend/src/routes/library/deleted/+page.svelte`
- `app/frontend/src/routes/library/import/+page.svelte`
- `app/frontend/src/routes/library/leaving-soon/+page.svelte`
- `app/frontend/src/routes/library/missing-subtitles/+page.svelte`
- `app/frontend/src/routes/library/stats/+page.svelte`
- `app/frontend/src/routes/music/album/[mbid]/+page.svelte`
- `app/frontend/src/routes/people/[id]/+page.svelte`
- `app/frontend/src/routes/popular/+page.svelte`
- `app/frontend/src/routes/requests/+page.svelte`
- `app/frontend/src/routes/search/+page.svelte`
- `app/frontend/src/routes/settings/ai/+page.svelte`
- `app/frontend/src/routes/settings/alerts/+page.svelte`
- `app/frontend/src/routes/settings/api/+page.svelte`
- `app/frontend/src/routes/settings/backups/+page.svelte`
- `app/frontend/src/routes/settings/cleanup/+page.svelte`
- `app/frontend/src/routes/settings/downloaders/+page.svelte`
- `app/frontend/src/routes/settings/health/+page.svelte`
- `app/frontend/src/routes/settings/library-folders/+page.svelte`
- `app/frontend/src/routes/settings/media-servers/+page.svelte`
- `app/frontend/src/routes/settings/move/+page.svelte`
- `app/frontend/src/routes/settings/music/+page.svelte`
- `app/frontend/src/routes/settings/naming/+page.svelte`
- `app/frontend/src/routes/settings/outside-lists/+page.svelte`
- `app/frontend/src/routes/settings/parts/+page.svelte`
- `app/frontend/src/routes/settings/pick-rules/+page.svelte`
- `app/frontend/src/routes/settings/pick-rules/[id]/+page.svelte`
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

The full block retry uses the secondary variant with a refresh icon, and the inline retry uses the small plain variant.
