---
title: "Menu"
description: "A dropdown menu with keyboard navigation, built on Popover."
layer: "organisms"
component: "Menu"
file: "app/frontend/src/lib/ui/Menu.svelte"
---

# Menu

A dropdown menu with arrow key navigation, separators and headings, built on Popover.

![Menu gallery](menu.png)

![Menu states](../../../states/organisms/menu-states.png)

The states picture shows rest, hover, open, disabled and focused on the icon trigger. The button and row forms sit on their own rows. The phone views show rest and focused.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `Menu` |
| Code | `../../../../app/frontend/src/lib/ui/Menu.svelte` |
| Follows | Own design |

## When to use it

Use it wherever a trigger opens a list of actions. It sits on Popover, so it inherits placement and closing.

## Anatomy

- A trigger button opens a panel with the role menu and the label as its name.
- Entries are links, buttons, switches, radio rows, headings or separators.
- An entry can carry an icon, a second line and a key hint.
- A facts block can sit above the entries, such as who asked.

## Variants

- A plain item runs its action and closes the menu.
- A switch item flips and keeps the menu open, so the change shows.
- A checked item takes the role menuitemradio and opens on the current value.
- A destructive item paints its label red.
- A link item navigates instead of running a handler.

## States

- Hover and keyboard focus paint the row background.
- A disabled entry is dimmed, skipped by keys and ignores presses.
- Long labels wrap onto a second line instead of being cut.
- Rows grow to 44 pixels on touch screens.

## Keyboard and screen reader

- ArrowDown and ArrowUp on the trigger open the menu. ArrowUp lands on the last entry.
- Inside, the arrow keys wrap around. Home and End jump to the ends.
- Tab closes the menu and focus returns to the trigger.
- Escape closes the menu through Popover.
- Disabled entries are skipped, so keys never land on them.
- Switch rows take the role menuitemcheckbox and radio rows menuitemradio, both with aria-checked.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `label` | `string` | Yes | none |
| `items` | `MenuItem[]` | Yes | none |
| `icon` | `IconName` | No | none |
| `text` | `string` | No | none |
| `trigger` | `Snippet` | No | none |
| `variant` | `'icon' \| 'button' \| 'row'` | No | `'icon'` |
| `align` | `'start' \| 'end'` | No | `'end'` |
| `placement` | `'below' \| 'above'` | No | `'below'` |
| `width` | `number` | No | `220` |
| `open` | `boolean` | No | `$bindable(false)` |
| `tabindex` | `number` | No | none |
| `portal` | `boolean` | No | `true` |
| `panelClass` | `string` | No | `''` |
| `head` | `Snippet` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--disabled-opacity` | `.6` | `.55` |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--fail-text` | `#b3000f` | `var(--fail)` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--ok` | `#248a3d` | `#2d8449` |
| `--r-pill` | `999px` | `999px` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--surface-3` | `#e9e9ec` | `#2a2a2e` |
| `--t-footnote` | `500 .75rem / 1.3 var(--font-ui)` | `500 .75rem / 1.3 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |

Set in the part or at run time: `--menu-r`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/alerts/AlertsPanel.svelte`
- `app/frontend/src/lib/discover/DetailsSourceRow.svelte`
- `app/frontend/src/lib/discover/SeasonFoldersRow.svelte`
- `app/frontend/src/lib/discover/SeasonPacksRow.svelte`
- `app/frontend/src/lib/discover/TitleLibrary.svelte`
- `app/frontend/src/lib/discover/TitlePage.svelte`
- `app/frontend/src/lib/discover/episode-groups.ts`
- `app/frontend/src/lib/discover/episode-order.svelte.ts`
- `app/frontend/src/lib/discover/title-owned.svelte.ts`
- `app/frontend/src/lib/downloads/DecisionPanel.svelte`
- `app/frontend/src/lib/downloads/DlHead.svelte`
- `app/frontend/src/lib/downloads/DlPane.svelte`
- `app/frontend/src/lib/downloads/DlRow.svelte`
- `app/frontend/src/lib/downloads/DlSections.svelte`
- `app/frontend/src/lib/downloads/OwnTraits.svelte`
- `app/frontend/src/lib/health/LogsView.svelte`
- `app/frontend/src/lib/mediafiles/ImportToolbar.svelte`
- `app/frontend/src/lib/mediafiles/LibrarySelectBar.svelte`
- `app/frontend/src/lib/mediafiles/LibrarySortFilter.svelte`
- `app/frontend/src/lib/mediafiles/LibraryToolbar.svelte`
- `app/frontend/src/lib/mediafiles/LibraryViewSwitch.svelte`
- `app/frontend/src/lib/mediafiles/version-stop.ts`
- `app/frontend/src/lib/movies/MovieVersions.svelte`
- `app/frontend/src/lib/music/ArtistLibrary.svelte`
- `app/frontend/src/lib/music/ArtistOverview.svelte`
- `app/frontend/src/lib/music/ArtistTopSongs.svelte`
- `app/frontend/src/lib/music/UnmatchedMusicNote.svelte`
- `app/frontend/src/lib/plugins/AddOnHub.svelte`
- `app/frontend/src/lib/plugins/LanguagesSection.svelte`
- `app/frontend/src/lib/plugins/SegBar.svelte`
- `app/frontend/src/lib/plugins/ThemeHub.svelte`
- `app/frontend/src/lib/shows/EpisodeSheet.svelte`
- `app/frontend/src/lib/shows/SeasonPicker.svelte`
- `app/frontend/src/lib/shows/ShowPage.svelte`
- `app/frontend/src/lib/shows/ShowVersions.svelte`
- `app/frontend/src/lib/ui/ActionMenu.svelte`
- `app/frontend/src/lib/ui/LibraryRow.svelte`
- `app/frontend/src/lib/ui/SettingPick.svelte`
- `app/frontend/src/lib/ui/TitleInfoMenu.svelte`
- `app/frontend/src/lib/ui/VersionRows.svelte`
- `app/frontend/src/lib/ui/plugin-cards.ts`
- `app/frontend/src/routes/+layout.svelte`
- `app/frontend/src/routes/add-ons/+page.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/library/+page.svelte`
- `app/frontend/src/routes/library/[id]/+page.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
- `app/frontend/src/routes/library/import/+page.svelte`
- `app/frontend/src/routes/music/album/[mbid]/+page.svelte`
- `app/frontend/src/routes/requests/+page.svelte`
- `app/frontend/src/routes/settings/library-folders/+page.svelte`
- `app/frontend/src/routes/settings/pick-rules/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Pick ActionMenu when the trigger sits over art.
- Pick Popover when the panel holds custom content.
- Pick Sheet for a focused step over the page.
- Pick HoverPreview for a peek that needs no click.
