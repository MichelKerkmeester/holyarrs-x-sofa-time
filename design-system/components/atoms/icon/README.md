---
title: "Icon"
description: "One Phosphor icon from a named set."
layer: "atoms"
component: "Icon"
file: "app/frontend/src/lib/ui/Icon.svelte"
---

# Icon

One icon from the shared set. The shapes are Phosphor Icons in the bold weight.

![Icon gallery](icon.png)

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `Icon` |
| Code | `../../../../app/frontend/src/lib/ui/Icon.svelte` |
| Follows | Phosphor Icons 2.1.1 |

## When to use it

Use it beside a word, never alone, unless the button around it carries the label.

## Anatomy

The icon is one filled path on a 256 by 256 grid. It uses the text colour around it. The name picks the path from a fixed set.

## Sizes

- `size` sets the width and height, 20 by default. The icon draws it in rem, 16 to 1rem, so it grows with the text.
- There is one line weight for every icon, so a row of icons looks even.

## States

`on` keeps the outline and tints the inside of heart, star and bookmark. `solid` fills the shape and is only for the star of a rating. The part around the icon carries any other state.

## Behaviour

Four direction icons carry the class `flip`. In right-to-left text that class mirrors them with `scaleX(-1)`. The mirrored names are the chevrons, the arrow and the back arrow.

## Keyboard and screen reader

No key handling lives in the icon. A `label` gives the svg the role `img` and reads that label. Without a `label` the svg stays hidden from readers.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `name` | `IconName` | Yes | none |
| `size` | `number` | No | `20` |
| `label` | `string` | No | none |
| `on` | `boolean` | No | `false` |
| `solid` | `boolean` | No | `false` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
This part uses no tokens.
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/Account.svelte`
- `app/frontend/src/lib/accounts/EditorInfo.svelte`
- `app/frontend/src/lib/accounts/LanguagePackNotice.svelte`
- `app/frontend/src/lib/accounts/LanguagePicker.svelte`
- `app/frontend/src/lib/accounts/LocalSkipCard.svelte`
- `app/frontend/src/lib/accounts/SigninFace.svelte`
- `app/frontend/src/lib/accounts/SigninLoginForm.svelte`
- `app/frontend/src/lib/accounts/SigninServerForm.svelte`
- `app/frontend/src/lib/accounts/SigninTiles.svelte`
- `app/frontend/src/lib/accounts/ThemeAddSheet.svelte`
- `app/frontend/src/lib/accounts/ThemeCards.svelte`
- `app/frontend/src/lib/accounts/ThemeEditor.svelte`
- `app/frontend/src/lib/accounts/ThemeMini.svelte`
- `app/frontend/src/lib/accounts/ThemeSheets.svelte`
- `app/frontend/src/lib/alerts/AlertsPanel.svelte`
- `app/frontend/src/lib/alerts/DotList.svelte`
- `app/frontend/src/lib/arrapi/SeerrCard.svelte`
- `app/frontend/src/lib/core/settings.ts`
- `app/frontend/src/lib/discover/CatalogButton.svelte`
- `app/frontend/src/lib/discover/CatalogFilters.svelte`
- `app/frontend/src/lib/discover/CategoryStrip.svelte`
- `app/frontend/src/lib/discover/GenreBanner.svelte`
- `app/frontend/src/lib/discover/MovieDatePick.svelte`
- `app/frontend/src/lib/discover/SearchField.svelte`
- `app/frontend/src/lib/discover/TitleLeftovers.svelte`
- `app/frontend/src/lib/discover/TitleLibrary.svelte`
- `app/frontend/src/lib/discover/TitleTrailers.svelte`
- `app/frontend/src/lib/discover/search-address.ts`
- `app/frontend/src/lib/downloads/DlBar.svelte`
- `app/frontend/src/lib/downloads/DlColumnPicker.svelte`
- `app/frontend/src/lib/downloads/DlFind.svelte`
- `app/frontend/src/lib/downloads/DlHead.svelte`
- `app/frontend/src/lib/downloads/DlPane.svelte`
- `app/frontend/src/lib/downloads/DlRow.svelte`
- `app/frontend/src/lib/downloads/DlSections.svelte`
- `app/frontend/src/lib/downloads/DlSelBars.svelte`
- `app/frontend/src/lib/downloads/DlStatus.svelte`
- `app/frontend/src/lib/downloads/DlTabsView.svelte`
- `app/frontend/src/lib/downloads/HistoryDetail.svelte`
- `app/frontend/src/lib/downloads/HistoryFilterWin.svelte`
- `app/frontend/src/lib/downloads/HistoryFrame.svelte`
- `app/frontend/src/lib/downloads/HistoryLine.svelte`
- `app/frontend/src/lib/downloads/HistoryList.svelte`
- `app/frontend/src/lib/downloads/HistoryPage.svelte`
- `app/frontend/src/lib/downloads/HistoryTimeline.svelte`
- `app/frontend/src/lib/downloads/HistoryVerb.svelte`
- `app/frontend/src/lib/downloads/NoDownloaderNote.svelte`
- `app/frontend/src/lib/downloads/TopMenu.svelte`
- `app/frontend/src/lib/downloads/history-filter.ts`
- `app/frontend/src/lib/downloads/history-kinds.ts`
- `app/frontend/src/lib/downloads/history-lines.ts`
- `app/frontend/src/lib/health/HealthSections.svelte`
- `app/frontend/src/lib/health/IpCard.svelte`
- `app/frontend/src/lib/health/LogsView.svelte`
- `app/frontend/src/lib/health/PartsRail.svelte`
- `app/frontend/src/lib/health/WhyNote.svelte`
- `app/frontend/src/lib/health/support-links.ts`
- `app/frontend/src/lib/mediafiles/CollectionMissing.svelte`
- `app/frontend/src/lib/mediafiles/ColumnChooser.svelte`
- `app/frontend/src/lib/mediafiles/CopyControls.svelte`
- `app/frontend/src/lib/mediafiles/FolderPicker.svelte`
- `app/frontend/src/lib/mediafiles/KeepBell.svelte`
- `app/frontend/src/lib/mediafiles/LeavingBadge.svelte`
- `app/frontend/src/lib/mediafiles/LibraryCards.svelte`
- `app/frontend/src/lib/mediafiles/LibraryFolderGroups.svelte`
- `app/frontend/src/lib/mediafiles/LibraryList.svelte`
- `app/frontend/src/lib/mediafiles/LibraryPoster.svelte`
- `app/frontend/src/lib/mediafiles/LibrarySelectBar.svelte`
- `app/frontend/src/lib/mediafiles/LibrarySortFilter.svelte`
- `app/frontend/src/lib/mediafiles/LibraryToolbar.svelte`
- `app/frontend/src/lib/mediafiles/LibraryViewSwitch.svelte`
- `app/frontend/src/lib/mediafiles/PosterLightbox.svelte`
- `app/frontend/src/lib/mediafiles/ReleaseSheet.svelte`
- `app/frontend/src/lib/mediafiles/StorageGroups.svelte`
- `app/frontend/src/lib/mediafiles/TitleEmpty.svelte`
- `app/frontend/src/lib/mediafiles/TitleHeldCopies.svelte`
- `app/frontend/src/lib/mediafiles/WatchedMark.svelte`
- `app/frontend/src/lib/mediafiles/library-state.ts`
- `app/frontend/src/lib/mediaservers/PlexPlayback.svelte`
- `app/frontend/src/lib/metadata/MetadataNotice.svelte`
- `app/frontend/src/lib/migrate/BringsPanel.svelte`
- `app/frontend/src/lib/migrate/ChooseStep.svelte`
- `app/frontend/src/lib/migrate/ReadSheet.svelte`
- `app/frontend/src/lib/migrate/ReadStep.svelte`
- `app/frontend/src/lib/migrate/SetupChoose.svelte`
- `app/frontend/src/lib/music/AlbumFolderLink.svelte`
- `app/frontend/src/lib/music/ArtistAbout.svelte`
- `app/frontend/src/lib/music/ArtistHeroBanner.svelte`
- `app/frontend/src/lib/music/ArtistLibrary.svelte`
- `app/frontend/src/lib/music/ArtistTopSongs.svelte`
- `app/frontend/src/lib/music/ArtistUnmatched.svelte`
- `app/frontend/src/lib/music/ArtistVideos.svelte`
- `app/frontend/src/lib/music/MusicBrowseGrid.svelte`
- `app/frontend/src/lib/music/MusicGenreTiles.svelte`
- `app/frontend/src/lib/music/MusicNewTab.svelte`
- `app/frontend/src/lib/music/UnmatchedMusicNote.svelte`
- `app/frontend/src/lib/plugins/AddOnHub.svelte`
- `app/frontend/src/lib/plugins/AddSheet.svelte`
- `app/frontend/src/lib/plugins/ApproveAccess.svelte`
- `app/frontend/src/lib/plugins/DevActions.svelte`
- `app/frontend/src/lib/plugins/FilterPills.svelte`
- `app/frontend/src/lib/plugins/LanguagesSection.svelte`
- `app/frontend/src/lib/plugins/NoLockCard.svelte`
- `app/frontend/src/lib/plugins/NoNetLockCard.svelte`
- `app/frontend/src/lib/plugins/PluginInfo.svelte`
- `app/frontend/src/lib/plugins/PluginSettings.svelte`
- `app/frontend/src/lib/plugins/ScopeDetails.svelte`
- `app/frontend/src/lib/plugins/ThemeHub.svelte`
- `app/frontend/src/lib/requests/AskParts.svelte`
- `app/frontend/src/lib/requests/QualityPicker.svelte`
- `app/frontend/src/lib/requests/QualityPills.svelte`
- `app/frontend/src/lib/requests/ReportSheet.svelte`
- `app/frontend/src/lib/requests/ReportsList.svelte`
- `app/frontend/src/lib/requests/RequestWindow.svelte`
- `app/frontend/src/lib/requests/RequestsBoard.svelte`
- `app/frontend/src/lib/requests/RequestsFilter.svelte`
- `app/frontend/src/lib/requests/ask-cards.svelte.ts`
- `app/frontend/src/lib/setup/BringApps.svelte`
- `app/frontend/src/lib/setup/ConnectServer.svelte`
- `app/frontend/src/lib/setup/DownloadsForm.svelte`
- `app/frontend/src/lib/setup/FinishSetupCard.svelte`
- `app/frontend/src/lib/setup/FinishSetupPill.svelte`
- `app/frontend/src/lib/setup/FolderParts.svelte`
- `app/frontend/src/lib/setup/LinkServers.svelte`
- `app/frontend/src/lib/setup/PartTiles.svelte`
- `app/frontend/src/lib/setup/PickLanguage.svelte`
- `app/frontend/src/lib/setup/SetupBar.svelte`
- `app/frontend/src/lib/setup/SetupIntro.svelte`
- `app/frontend/src/lib/setup/welcome-media.svelte.ts`
- `app/frontend/src/lib/setup/welcome-parts.svelte.ts`
- `app/frontend/src/lib/setup/welcome-tools.svelte.ts`
- `app/frontend/src/lib/shows/EpisodeList.svelte`
- `app/frontend/src/lib/shows/EpisodeSheet.svelte`
- `app/frontend/src/lib/shows/SeasonFolderTree.svelte`
- `app/frontend/src/lib/shows/SeasonToolsSheet.svelte`
- `app/frontend/src/lib/sources/ConnectBridge.svelte`
- `app/frontend/src/lib/sources/SitesSection.svelte`
- `app/frontend/src/lib/subtitles/LanguageWants.svelte`
- `app/frontend/src/lib/subtitles/SubtitlePanel.svelte`
- `app/frontend/src/lib/subtitles/TitleFilter.svelte`
- `app/frontend/src/lib/ui/ActionButton.svelte`
- `app/frontend/src/lib/ui/ActionMenu.svelte`
- `app/frontend/src/lib/ui/AddChoices.svelte`
- `app/frontend/src/lib/ui/AdminLinkButton.svelte`
- `app/frontend/src/lib/ui/ArtPill.svelte`
- `app/frontend/src/lib/ui/Button.svelte`
- `app/frontend/src/lib/ui/CardBadges.svelte`
- `app/frontend/src/lib/ui/Chip.svelte`
- `app/frontend/src/lib/ui/EmptyState.svelte`
- `app/frontend/src/lib/ui/FolderBrowse.svelte`
- `app/frontend/src/lib/ui/FolderField.svelte`
- `app/frontend/src/lib/ui/FolderSeen.svelte`
- `app/frontend/src/lib/ui/GrowCard.svelte`
- `app/frontend/src/lib/ui/IconButton.svelte`
- `app/frontend/src/lib/ui/KeepTick.svelte`
- `app/frontend/src/lib/ui/LibraryRow.svelte`
- `app/frontend/src/lib/ui/LibrarySection.svelte`
- `app/frontend/src/lib/ui/LoadError.svelte`
- `app/frontend/src/lib/ui/Menu.svelte`
- `app/frontend/src/lib/ui/MoreOptions.svelte`
- `app/frontend/src/lib/ui/PageHeader.svelte`
- `app/frontend/src/lib/ui/PersonText.svelte`
- `app/frontend/src/lib/ui/PillButton.svelte`
- `app/frontend/src/lib/ui/PluginCards.svelte`
- `app/frontend/src/lib/ui/Popover.svelte`
- `app/frontend/src/lib/ui/ProgressBar.svelte`
- `app/frontend/src/lib/ui/RowIcon.svelte`
- `app/frontend/src/lib/ui/SegmentedControl.svelte`
- `app/frontend/src/lib/ui/SettingPick.svelte`
- `app/frontend/src/lib/ui/SettingsCard.svelte`
- `app/frontend/src/lib/ui/SettingsLinks.svelte`
- `app/frontend/src/lib/ui/SettingsTile.svelte`
- `app/frontend/src/lib/ui/Shelf.svelte`
- `app/frontend/src/lib/ui/StatusCard.svelte`
- `app/frontend/src/lib/ui/StatusPill.svelte`
- `app/frontend/src/lib/ui/TestTag.svelte`
- `app/frontend/src/lib/ui/TitleHero.svelte`
- `app/frontend/src/lib/ui/TitleInfoMenu.svelte`
- `app/frontend/src/lib/ui/TitleSection.svelte`
- `app/frontend/src/lib/ui/VersionRows.svelte`
- `app/frontend/src/lib/ui/WideCard.svelte`
- `app/frontend/src/lib/updates/Releases.svelte`
- `app/frontend/src/lib/updates/UpdateScreen.svelte`
- `app/frontend/src/routes/(frame)/Sidebar.svelte`
- `app/frontend/src/routes/(frame)/SidebarItem.svelte`
- `app/frontend/src/routes/(frame)/TabBar.svelte`
- `app/frontend/src/routes/(frame)/Toast.svelte`
- `app/frontend/src/routes/(frame)/nav.ts`
- `app/frontend/src/routes/(home)/+page.svelte`
- `app/frontend/src/routes/(home)/DemoHome.svelte`
- `app/frontend/src/routes/(home)/HomeOverview.svelte`
- `app/frontend/src/routes/(home)/HomeSystemBoard.svelte`
- `app/frontend/src/routes/(home)/JoinedWelcome.svelte`
- `app/frontend/src/routes/(home)/home-downloads.svelte.ts`
- `app/frontend/src/routes/(home)/home-overview.svelte.ts`
- `app/frontend/src/routes/+layout.svelte`
- `app/frontend/src/routes/add-ons/+page.svelte`
- `app/frontend/src/routes/calendar/+page.svelte`
- `app/frontend/src/routes/explore/+page.svelte`
- `app/frontend/src/routes/library/+page.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
- `app/frontend/src/routes/library/collections/[id]/+page.svelte`
- `app/frontend/src/routes/library/copies/+page.svelte`
- `app/frontend/src/routes/library/import-files/+page.svelte`
- `app/frontend/src/routes/library/import/+page.svelte`
- `app/frontend/src/routes/library/stats/+page.svelte`
- `app/frontend/src/routes/music/album/[mbid]/+page.svelte`
- `app/frontend/src/routes/people/[id]/+page.svelte`
- `app/frontend/src/routes/popular/+page.svelte`
- `app/frontend/src/routes/requests/+page.svelte`
- `app/frontend/src/routes/settings/(home)/GroupArt.svelte`
- `app/frontend/src/routes/settings/+layout.svelte`
- `app/frontend/src/routes/settings/+page.svelte`
- `app/frontend/src/routes/settings/[group]/+page.svelte`
- `app/frontend/src/routes/settings/ai/+page.svelte`
- `app/frontend/src/routes/settings/alerts/+page.svelte`
- `app/frontend/src/routes/settings/api/+page.svelte`
- `app/frontend/src/routes/settings/backups/+page.svelte`
- `app/frontend/src/routes/settings/download-apps/+page.svelte`
- `app/frontend/src/routes/settings/downloaders/+page.svelte`
- `app/frontend/src/routes/settings/library-folders/+page.svelte`
- `app/frontend/src/routes/settings/media-servers/+page.svelte`
- `app/frontend/src/routes/settings/outside-lists/+page.svelte`
- `app/frontend/src/routes/settings/schedules/+page.svelte`
- `app/frontend/src/routes/settings/sources/+layout.svelte`
- `app/frontend/src/routes/settings/sources/+page.svelte`
- `app/frontend/src/routes/settings/subtitles/+page.svelte`
- `app/frontend/src/routes/settings/tmdb/+page.svelte`
- `app/frontend/src/routes/settings/users/+page.svelte`
- `app/frontend/src/routes/welcome/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Two shapes are HolyArrs' own: the bell with a tick and the folder with an arrow.
- The set of names is fixed in the source file.
