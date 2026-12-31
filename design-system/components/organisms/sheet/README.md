---
title: "Sheet"
description: "A modal dialog that adapts to a box, bottom sheet, drawer or side panel."
layer: "organisms"
component: "Sheet"
file: "app/frontend/src/lib/ui/Sheet.svelte"
---

# Sheet

A modal dialog that adapts to a centered box, a bottom sheet, a drawer or a side panel, with Back support.

![Sheet gallery](sheet.png)

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `Sheet` |
| Code | `../../../../app/frontend/src/lib/ui/Sheet.svelte` |
| Follows | Own design |

## When to use it

Use it for any flow that needs a focused step over the page. It keeps the page behind it in place.

## Anatomy

- A native dialog element with a title, an optional description and a close button.
- A body area that scrolls, and an optional footer for actions.
- A back arrow appears left of the title when a flow has steps.

## Variants

- Centered box, bottom sheet, top, side panel, right panel, drawer or full screen.
- On phones, most placements become a bottom sheet with a grab handle.
- The side and right panels slide in from their edge and mirror in right-to-left.

## Sizes

- Four widths from 400 to 1180 pixels, named sm, md, lg and xl.
- The steady prop keeps one height on desktop, so filtering never moves the box.

## States

- The dialog scales in with a spring ease and fades its scrim.
- Closing plays a short exit animation, skipped when motion is reduced.
- A fallback timer closes the dialog even if the animation never ends.

## Behaviour

Dragging the grab handle or title row down closes a phone sheet past 30 percent or on a flick. A press on the backdrop closes it, but only when the press started there too.

With keepTyped, closing after typing asks first, and navigation away asks too. With onback, the browser Back key returns to the previous step instead of leaving the page.

## Keyboard and screen reader

- The native dialog traps focus inside and gives it back on close.
- Escape closes the sheet, after the keepTyped question when text was typed.
- Backspace returns to the previous step when onback is set, except inside a field.
- The title labels the dialog with aria-labelledby, and the description with aria-describedby.
- hideTitle keeps the title for screen readers while hiding it on screen.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `open` | `boolean` | No | `$bindable(false)` |
| `title` | `string` | Yes | none |
| `description` | `string` | No | none |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | No | `'md'` |
| `placement` | `'auto' \| 'center' \| 'bottom' \| 'top' \| 'side' \| 'right' \| 'full' \| 'drawer'` | No | `'auto'` |
| `hideTitle` | `boolean` | No | `false` |
| `steady` | `boolean` | No | `false` |
| `keepTyped` | `boolean` | No | `false` |
| `closeLabel` | `string` | No | `t('ui.sheet.close')` |
| `children` | `Snippet` | Yes | none |
| `footer` | `Snippet` | No | none |
| `onclose` | `() => void` | No | none |
| `onback` | `() => void` | No | none |
| `backLabel` | `string` | No | `t('frame.top.back')` |
| `dialog` | `HTMLDialogElement` | No | `$bindable()` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--dur` | `240ms` | `240ms` |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-in` | `cubic-bezier(.4, 0, 1, 1)` | `cubic-bezier(.4, 0, 1, 1)` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--ease-spring` | `var(--ease-out)` | `var(--ease-out)` |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--line-strong` | `rgb(0 0 0 / 16%)` | `rgb(255 255 255 / 18%)` |
| `--r-modal` | `calc(20px * var(--radius-scale))` | `calc(20px * var(--radius-scale))` |
| `--r-panel` | `calc(16px * var(--radius-scale))` | `calc(16px * var(--radius-scale))` |
| `--radius-scale` | `1` | `1` |
| `--scrim` | `rgb(0 0 0 / 40%)` | `rgb(0 0 0 / 60%)` |
| `--shadow-modal` | `0 1.5rem 4rem color-mix(in srgb, var(--shade, #000) 24%, transparent)` | `0 1.5rem 4rem color-mix(in srgb, var(--shade, #000) 56%, transparent), var(--ring-dark)` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--t-callout` | `400 .875rem / 1.4 var(--font-ui)` | `400 .875rem / 1.4 var(--font-ui)` |
| `--t-title3` | `600 1.1875rem / 1.25 var(--font-title, var(--font-display))` | `600 1.1875rem / 1.25 var(--font-title, var(--font-display))` |
| `--t-title3-track` | `-0.014em` | `-0.014em` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |

Set in the part or at run time: `--dir`, `--w`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/LanguagePicker.svelte`
- `app/frontend/src/lib/accounts/ThemeAddSheet.svelte`
- `app/frontend/src/lib/accounts/ThemeSheets.svelte`
- `app/frontend/src/lib/alerts/AlertsPanel.svelte`
- `app/frontend/src/lib/discover/CalWindow.svelte`
- `app/frontend/src/lib/discover/CatalogFilters.svelte`
- `app/frontend/src/lib/discover/HideSheet.svelte`
- `app/frontend/src/lib/discover/OwnTitleRow.svelte`
- `app/frontend/src/lib/discover/SearchWordsRow.svelte`
- `app/frontend/src/lib/discover/TitleLeftovers.svelte`
- `app/frontend/src/lib/discover/TitleLibrary.svelte`
- `app/frontend/src/lib/discover/TitleOwnedSheets.svelte`
- `app/frontend/src/lib/discover/TitlePage.svelte`
- `app/frontend/src/lib/downloads/AddTorrents.svelte`
- `app/frontend/src/lib/downloads/ConfirmMatch.svelte`
- `app/frontend/src/lib/downloads/DlBar.svelte`
- `app/frontend/src/lib/downloads/HistoryEventSheet.svelte`
- `app/frontend/src/lib/downloads/HistoryFilterWin.svelte`
- `app/frontend/src/lib/downloads/OwnTraits.svelte`
- `app/frontend/src/lib/downloads/SteerSheet.svelte`
- `app/frontend/src/lib/mediafiles/ChangeMatchSheet.svelte`
- `app/frontend/src/lib/mediafiles/CleanupRules.svelte`
- `app/frontend/src/lib/mediafiles/ColumnChooser.svelte`
- `app/frontend/src/lib/mediafiles/CopyControls.svelte`
- `app/frontend/src/lib/mediafiles/DeleteSheet.svelte`
- `app/frontend/src/lib/mediafiles/FileCheck.svelte`
- `app/frontend/src/lib/mediafiles/FolderPicker.svelte`
- `app/frontend/src/lib/mediafiles/HeldBetterSheet.svelte`
- `app/frontend/src/lib/mediafiles/LibrarySelectBar.svelte`
- `app/frontend/src/lib/mediafiles/ReleaseSheet.svelte`
- `app/frontend/src/lib/mediafiles/ShowDeleteDialog.svelte`
- `app/frontend/src/lib/mediafiles/StorageGroups.svelte`
- `app/frontend/src/lib/mediafiles/TidyFolders.svelte`
- `app/frontend/src/lib/migrate/BeforeSheet.svelte`
- `app/frontend/src/lib/migrate/ChooseStep.svelte`
- `app/frontend/src/lib/migrate/ItemsSheet.svelte`
- `app/frontend/src/lib/migrate/ReadSheet.svelte`
- `app/frontend/src/lib/music/AlbumFolderLink.svelte`
- `app/frontend/src/lib/music/ArtistAbout.svelte`
- `app/frontend/src/lib/music/ArtistLibrary.svelte`
- `app/frontend/src/lib/music/ArtistUnmatched.svelte`
- `app/frontend/src/lib/plugins/AddOnHub.svelte`
- `app/frontend/src/lib/plugins/AddSheet.svelte`
- `app/frontend/src/lib/plugins/RemoteAccess.svelte`
- `app/frontend/src/lib/plugins/ThemeHub.svelte`
- `app/frontend/src/lib/requests/AddArtistDialog.svelte`
- `app/frontend/src/lib/requests/AddMovieDialog.svelte`
- `app/frontend/src/lib/requests/AddShowDialog.svelte`
- `app/frontend/src/lib/requests/AskAllSheet.svelte`
- `app/frontend/src/lib/requests/AskArtistDialog.svelte`
- `app/frontend/src/lib/requests/AskMovieDialog.svelte`
- `app/frontend/src/lib/requests/AskShowDialog.svelte`
- `app/frontend/src/lib/requests/ReportSheet.svelte`
- `app/frontend/src/lib/requests/ReportsList.svelte`
- `app/frontend/src/lib/shows/EpisodeSheet.svelte`
- `app/frontend/src/lib/shows/SeasonToolsSheet.svelte`
- `app/frontend/src/lib/sources/ConnectBridge.svelte`
- `app/frontend/src/lib/sources/SignInSheet.svelte`
- `app/frontend/src/lib/ui/SaveBar.svelte`
- `app/frontend/src/lib/ui/TitleCast.svelte`
- `app/frontend/src/lib/ui/TitleReviews.svelte`
- `app/frontend/src/lib/ui/TitleRows.svelte`
- `app/frontend/src/routes/(frame)/AskHost.svelte`
- `app/frontend/src/routes/+layout.svelte`
- `app/frontend/src/routes/add-ons/+page.svelte`
- `app/frontend/src/routes/calendar/+page.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/downloads/+page.svelte`
- `app/frontend/src/routes/library/+page.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
- `app/frontend/src/routes/library/deleted/+page.svelte`
- `app/frontend/src/routes/library/import/+page.svelte`
- `app/frontend/src/routes/library/stats/+page.svelte`
- `app/frontend/src/routes/people/[id]/+page.svelte`
- `app/frontend/src/routes/requests/+page.svelte`
- `app/frontend/src/routes/settings/+layout.svelte`
- `app/frontend/src/routes/settings/ai/+page.svelte`
- `app/frontend/src/routes/settings/alerts/+page.svelte`
- `app/frontend/src/routes/settings/downloaders/+page.svelte`
- `app/frontend/src/routes/settings/library-folders/+page.svelte`
- `app/frontend/src/routes/settings/media-servers/+page.svelte`
- `app/frontend/src/routes/settings/move/+page.svelte`
- `app/frontend/src/routes/settings/outside-lists/+page.svelte`
- `app/frontend/src/routes/settings/pick-rules/+page.svelte`
- `app/frontend/src/routes/settings/sign-in/+page.svelte`
- `app/frontend/src/routes/settings/sources/+page.svelte`
- `app/frontend/src/routes/settings/subtitles/+page.svelte`
- `app/frontend/src/routes/settings/users/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Pick Menu or Popover for a small floating panel.
- Pick ActionMenu for overflow actions on art.
- Pick HoverPreview for a passive peek.
- Pick Confirm for a password proof, not a step.
- One history entry per step lets the browser Back key walk the flow. The drag and backdrop helpers live in `sheet-drag.ts` and `sheet-backdrop.ts`.
- An action that can be taken back offers Undo in its toast, from `toasts.svelte.ts`.
