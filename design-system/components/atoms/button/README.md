---
title: "Button"
description: "Button or link with variants, sizes, icons and a busy spinner."
layer: "atoms"
component: "Button"
file: "app/frontend/src/lib/ui/Button.svelte"
---

# Button

The one action control: a button, or a link when given an href, with variants, sizes, icons and a busy spinner.

![Button gallery](button.png)

![Button states](../../../states/atoms/button-states.png)

The states picture shows rest, hover, pressed, focused, disabled and busy, with every variant and size on its own row.

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `Button` |
| Code | `../../../../app/frontend/src/lib/ui/Button.svelte` |
| Follows | Own design |

## When to use it

Use it for every clickable action in a form, a toolbar or a dialog footer.

One icon alone uses [IconButton](../icon-button/README.md). A floating glass action uses [ActionButton](../action-button/README.md). A tab pill uses [PillButton](../pill-button/README.md). A link that must navigate uses [AdminLinkButton](../admin-link-button/README.md).

## Anatomy

The button holds an optional icon, a text span and an optional second icon. A busy spinner replaces the first icon while work runs.

## Variants

- `primary` fills with the accent colour.
- `secondary` fills with the second surface colour and stands as the default.
- `plain` draws no fill and keeps body text colour.
- `destructive` lays a fail tint behind fail text.

## Sizes

- `lg` stands 44px tall with a 20px icon.
- `md` is the default at 36px with an 18px icon.
- `sm` stands 32px tall with a 16px icon.

## States

- Hover darkens the fill while the button is enabled.
- Disabled dims the button and blocks the press scale.
- `busy` shows a spinner and sets `aria-busy`.
- `full` stretches the button to the full width.

## Behaviour

- An `href` turns the button into a link while it is enabled.
- A passed `aria-busy` also starts the busy look on the button form.
- Phones let long labels wrap instead of overflowing.

## Keyboard and screen reader

Enter and Space activate the part without extra code. Focus draws the shared focus ring. The spinner stays hidden from readers. A disabled button is skipped by Tab.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `variant` | `'primary' \| 'secondary' \| 'plain' \| 'destructive'` | No | `'secondary'` |
| `size` | `'lg' \| 'md' \| 'sm'` | No | `'md'` |
| `href` | `string` | No | none |
| `target` | `string` | No | none |
| `rel` | `string` | No | none |
| `icon` | `IconName` | No | none |
| `iconAfter` | `IconName` | No | none |
| `busy` | `boolean` | No | `false` |
| `full` | `boolean` | No | `false` |
| `type` | inherited | No | `'button'` |
| `disabled` | inherited | No | none |
| `children` | `Snippet` | Yes | none |
| `class` | inherited | No | `''` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--accent-fill` | `#d42d24` | `#d42d24` |
| `--accent-fill-hover` | `#c42a21` | `#c42a21` |
| `--disabled-opacity` | `.6` | `.55` |
| `--fail` | `#d70015` | `#ff6961` |
| `--fail-text` | `#b3000f` | `var(--fail)` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--r-btn` | `calc(10px * var(--radius-scale))` | `calc(10px * var(--radius-scale))` |
| `--radius-scale` | `1` | `1` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--surface-3` | `#e9e9ec` | `#2a2a2e` |
| `--t-headline` | `600 1rem / 1.35 var(--font-ui)` | `600 1rem / 1.35 var(--font-ui)` |
| `--t-subhead` | `500 .8125rem / 1.35 var(--font-ui)` | `500 .8125rem / 1.35 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-on-red` | `#ffffff` | `#ffffff` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/Account.svelte`
- `app/frontend/src/lib/accounts/AccountSecurity.svelte`
- `app/frontend/src/lib/accounts/AppTokens.svelte`
- `app/frontend/src/lib/accounts/CalendarLinkCard.svelte`
- `app/frontend/src/lib/accounts/DeletePersonAsk.svelte`
- `app/frontend/src/lib/accounts/InviteLinks.svelte`
- `app/frontend/src/lib/accounts/LanguagePackNotice.svelte`
- `app/frontend/src/lib/accounts/LanguageRetry.svelte`
- `app/frontend/src/lib/accounts/LocalSkipCard.svelte`
- `app/frontend/src/lib/accounts/MediaServerLink.svelte`
- `app/frontend/src/lib/accounts/NewPeopleCard.svelte`
- `app/frontend/src/lib/accounts/PluginLinks.svelte`
- `app/frontend/src/lib/accounts/Sessions.svelte`
- `app/frontend/src/lib/accounts/SigninCode.svelte`
- `app/frontend/src/lib/accounts/SigninForgot.svelte`
- `app/frontend/src/lib/accounts/SigninLoginForm.svelte`
- `app/frontend/src/lib/accounts/SigninPerson.svelte`
- `app/frontend/src/lib/accounts/SigninServerForm.svelte`
- `app/frontend/src/lib/accounts/SimklCard.svelte`
- `app/frontend/src/lib/accounts/SsoCard.svelte`
- `app/frontend/src/lib/accounts/ThemeAddSheet.svelte`
- `app/frontend/src/lib/accounts/ThemeAdmin.svelte`
- `app/frontend/src/lib/accounts/ThemeEditor.svelte`
- `app/frontend/src/lib/accounts/ThemePicker.svelte`
- `app/frontend/src/lib/accounts/ThemeSheets.svelte`
- `app/frontend/src/lib/accounts/TraktCard.svelte`
- `app/frontend/src/lib/accounts/UserMediaLink.svelte`
- `app/frontend/src/lib/accounts/WetrakrCard.svelte`
- `app/frontend/src/lib/alerts/FinishAlerts.svelte`
- `app/frontend/src/lib/arrapi/ApiKeysCard.svelte`
- `app/frontend/src/lib/arrapi/SeerrCard.svelte`
- `app/frontend/src/lib/discover/CalWindow.svelte`
- `app/frontend/src/lib/discover/CatalogFilters.svelte`
- `app/frontend/src/lib/discover/CatalogGrid.svelte`
- `app/frontend/src/lib/discover/HiddenList.svelte`
- `app/frontend/src/lib/discover/HideSheet.svelte`
- `app/frontend/src/lib/discover/OwnTitleRow.svelte`
- `app/frontend/src/lib/discover/SearchShowCard.svelte`
- `app/frontend/src/lib/discover/SearchWordsRow.svelte`
- `app/frontend/src/lib/discover/TitleLeftovers.svelte`
- `app/frontend/src/lib/downloads/AddTorrents.svelte`
- `app/frontend/src/lib/downloads/BroughtKey.svelte`
- `app/frontend/src/lib/downloads/ConfirmMatch.svelte`
- `app/frontend/src/lib/downloads/DecisionPanel.svelte`
- `app/frontend/src/lib/downloads/HistoryActions.svelte`
- `app/frontend/src/lib/downloads/HistoryFailed.svelte`
- `app/frontend/src/lib/downloads/HistoryFrame.svelte`
- `app/frontend/src/lib/downloads/MissingCategory.svelte`
- `app/frontend/src/lib/downloads/OwnTraits.svelte`
- `app/frontend/src/lib/downloads/SteerSheet.svelte`
- `app/frontend/src/lib/health/LogsView.svelte`
- `app/frontend/src/lib/health/ProxyCard.svelte`
- `app/frontend/src/lib/mediafiles/ChangeMatchSheet.svelte`
- `app/frontend/src/lib/mediafiles/CleanupRules.svelte`
- `app/frontend/src/lib/mediafiles/CollectionMissing.svelte`
- `app/frontend/src/lib/mediafiles/CopyControls.svelte`
- `app/frontend/src/lib/mediafiles/FileCheck.svelte`
- `app/frontend/src/lib/mediafiles/FolderOtherDrive.svelte`
- `app/frontend/src/lib/mediafiles/FolderPicker.svelte`
- `app/frontend/src/lib/mediafiles/LibraryDialogs.svelte`
- `app/frontend/src/lib/mediafiles/LibraryList.svelte`
- `app/frontend/src/lib/mediafiles/LibraryRelinkDialog.svelte`
- `app/frontend/src/lib/mediafiles/LibraryRemoveDialog.svelte`
- `app/frontend/src/lib/mediafiles/LibrarySavedFilters.svelte`
- `app/frontend/src/lib/mediafiles/LibrarySelectBar.svelte`
- `app/frontend/src/lib/mediafiles/LibraryTagsDialog.svelte`
- `app/frontend/src/lib/mediafiles/LibraryToolbar.svelte`
- `app/frontend/src/lib/mediafiles/NameCheck.svelte`
- `app/frontend/src/lib/mediafiles/ReleaseList.svelte`
- `app/frontend/src/lib/mediafiles/RelinkFolder.svelte`
- `app/frontend/src/lib/mediafiles/RenamePreview.svelte`
- `app/frontend/src/lib/mediafiles/ShowDeleteDialog.svelte`
- `app/frontend/src/lib/mediafiles/ShowReleases.svelte`
- `app/frontend/src/lib/mediafiles/StorageGroups.svelte`
- `app/frontend/src/lib/mediafiles/StreamingCleanup.svelte`
- `app/frontend/src/lib/mediafiles/TidyFolders.svelte`
- `app/frontend/src/lib/mediafiles/WatchedCleanup.svelte`
- `app/frontend/src/lib/mediaservers/OwnedLibraries.svelte`
- `app/frontend/src/lib/mediaservers/PlexPlayback.svelte`
- `app/frontend/src/lib/mediaservers/PlexServerPick.svelte`
- `app/frontend/src/lib/mediaservers/ReadLibraries.svelte`
- `app/frontend/src/lib/mediaservers/TautulliImport.svelte`
- `app/frontend/src/lib/migrate/BeforeSheet.svelte`
- `app/frontend/src/lib/migrate/BroughtList.svelte`
- `app/frontend/src/lib/migrate/ChooseStep.svelte`
- `app/frontend/src/lib/migrate/DoneStep.svelte`
- `app/frontend/src/lib/migrate/ItemsSheet.svelte`
- `app/frontend/src/lib/migrate/KeyLogin.svelte`
- `app/frontend/src/lib/migrate/MoveStep.svelte`
- `app/frontend/src/lib/migrate/PasswordCheck.svelte`
- `app/frontend/src/lib/migrate/ReadSheet.svelte`
- `app/frontend/src/lib/migrate/ReadStep.svelte`
- `app/frontend/src/lib/migrate/StepFoot.svelte`
- `app/frontend/src/lib/movies/MovieVersions.svelte`
- `app/frontend/src/lib/music/ArtistLibrary.svelte`
- `app/frontend/src/lib/music/ArtistStats.svelte`
- `app/frontend/src/lib/music/ArtistUnmatched.svelte`
- `app/frontend/src/lib/plugins/AddSheet.svelte`
- `app/frontend/src/lib/plugins/ApproveAccess.svelte`
- `app/frontend/src/lib/plugins/DevActions.svelte`
- `app/frontend/src/lib/plugins/FromPlugin.svelte`
- `app/frontend/src/lib/plugins/NoLockCard.svelte`
- `app/frontend/src/lib/plugins/NoNetLockCard.svelte`
- `app/frontend/src/lib/plugins/PluginPagesLinks.svelte`
- `app/frontend/src/lib/plugins/PluginSettings.svelte`
- `app/frontend/src/lib/plugins/RemoteAccess.svelte`
- `app/frontend/src/lib/plugins/ThemeHub.svelte`
- `app/frontend/src/lib/requests/AddArtistDialog.svelte`
- `app/frontend/src/lib/requests/AddMovieDialog.svelte`
- `app/frontend/src/lib/requests/AddShowDialog.svelte`
- `app/frontend/src/lib/requests/AskAllSheet.svelte`
- `app/frontend/src/lib/requests/AskArtistDialog.svelte`
- `app/frontend/src/lib/requests/AskMovieDialog.svelte`
- `app/frontend/src/lib/requests/AskShowDialog.svelte`
- `app/frontend/src/lib/requests/QualityLines.svelte`
- `app/frontend/src/lib/requests/ReportSheet.svelte`
- `app/frontend/src/lib/requests/ReportsList.svelte`
- `app/frontend/src/lib/requests/SimklKeyCard.svelte`
- `app/frontend/src/lib/requests/StreamingServices.svelte`
- `app/frontend/src/lib/requests/WetrakrAppCard.svelte`
- `app/frontend/src/lib/setup/ConnectServer.svelte`
- `app/frontend/src/lib/setup/DownloadsForm.svelte`
- `app/frontend/src/lib/setup/FinishSetupCard.svelte`
- `app/frontend/src/lib/setup/LinkServers.svelte`
- `app/frontend/src/lib/setup/PickLanguage.svelte`
- `app/frontend/src/lib/setup/SetupIntro.svelte`
- `app/frontend/src/lib/shows/SeasonNamesRow.svelte`
- `app/frontend/src/lib/shows/ShowPage.svelte`
- `app/frontend/src/lib/shows/ShowVersions.svelte`
- `app/frontend/src/lib/sources/ConnectBridge.svelte`
- `app/frontend/src/lib/sources/FollowedGroups.svelte`
- `app/frontend/src/lib/sources/SitesSection.svelte`
- `app/frontend/src/lib/sources/SourceCheck.svelte`
- `app/frontend/src/lib/sources/SuggestedSites.svelte`
- `app/frontend/src/lib/subtitles/LanguageWants.svelte`
- `app/frontend/src/lib/subtitles/SubtitlePanel.svelte`
- `app/frontend/src/lib/ui/Confirm.svelte`
- `app/frontend/src/lib/ui/EmptyState.svelte`
- `app/frontend/src/lib/ui/FolderBrowse.svelte`
- `app/frontend/src/lib/ui/FormActions.svelte`
- `app/frontend/src/lib/ui/LoadError.svelte`
- `app/frontend/src/lib/ui/SaveBar.svelte`
- `app/frontend/src/lib/ui/TitleRows.svelte`
- `app/frontend/src/lib/ui/VersionRows.svelte`
- `app/frontend/src/lib/updates/UpdateScreen.svelte`
- `app/frontend/src/routes/(frame)/AskHost.svelte`
- `app/frontend/src/routes/(home)/+page.svelte`
- `app/frontend/src/routes/(home)/DemoHome.svelte`
- `app/frontend/src/routes/(home)/HomeSystemBoard.svelte`
- `app/frontend/src/routes/(home)/JoinedWelcome.svelte`
- `app/frontend/src/routes/+layout.svelte`
- `app/frontend/src/routes/activity/playback/+page.svelte`
- `app/frontend/src/routes/add-ons/+page.svelte`
- `app/frontend/src/routes/ai/+page.svelte`
- `app/frontend/src/routes/ai/approve/+page.svelte`
- `app/frontend/src/routes/calendar/+page.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/downloads/+page.svelte`
- `app/frontend/src/routes/invite/[token]/+page.svelte`
- `app/frontend/src/routes/library/+page.svelte`
- `app/frontend/src/routes/library/[id]/+page.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
- `app/frontend/src/routes/library/collections/[id]/+page.svelte`
- `app/frontend/src/routes/library/copies/+page.svelte`
- `app/frontend/src/routes/library/deleted/+page.svelte`
- `app/frontend/src/routes/library/import-files/+page.svelte`
- `app/frontend/src/routes/library/import/+page.svelte`
- `app/frontend/src/routes/library/leaving-soon/+page.svelte`
- `app/frontend/src/routes/library/missing-subtitles/+page.svelte`
- `app/frontend/src/routes/library/rename/+page.svelte`
- `app/frontend/src/routes/library/stats/+page.svelte`
- `app/frontend/src/routes/requests/+page.svelte`
- `app/frontend/src/routes/search/+page.svelte`
- `app/frontend/src/routes/settings/+layout.svelte`
- `app/frontend/src/routes/settings/ai/+page.svelte`
- `app/frontend/src/routes/settings/alerts/+page.svelte`
- `app/frontend/src/routes/settings/api/+page.svelte`
- `app/frontend/src/routes/settings/appearance/+page.svelte`
- `app/frontend/src/routes/settings/backups/+page.svelte`
- `app/frontend/src/routes/settings/danger/+page.svelte`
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
- `app/frontend/src/routes/settings/schedules/+page.svelte`
- `app/frontend/src/routes/settings/search/+page.svelte`
- `app/frontend/src/routes/settings/sign-in/+page.svelte`
- `app/frontend/src/routes/settings/sources/+page.svelte`
- `app/frontend/src/routes/settings/sources/[id]/+page.svelte`
- `app/frontend/src/routes/settings/storage/+page.svelte`
- `app/frontend/src/routes/settings/subtitles/+page.svelte`
- `app/frontend/src/routes/settings/this-app/+page.svelte`
- `app/frontend/src/routes/settings/tmdb/+page.svelte`
- `app/frontend/src/routes/settings/users/+page.svelte`
- `app/frontend/src/routes/welcome/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The icon size follows the size prop.
- The link form drops other passed attributes.
