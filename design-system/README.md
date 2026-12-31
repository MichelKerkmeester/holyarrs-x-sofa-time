# HolyArrs design system

This folder documents the design of the HolyArrs fork at release 1.4.26.

The release pin lives in [version.json](version.json). The manifests list the parts and pages that exist today.

## Folder map

- [components/](components/) holds the shared part docs by layer: [atoms](components/atoms/README.md), [molecules](components/molecules/README.md), [organisms](components/organisms/README.md) and [skeletons](components/skeletons/README.md).
- [components.json](components.json) is the generated manifest of every part and helper.
- [tokens/](tokens/) holds the design token files.
- [pages/](pages/) holds the page docs and the page manifest.
- [guides/](guides/) holds the how-to guides, such as [the token guide](guides/tokens.md).
- [guides/keeping-it-true.md](guides/keeping-it-true.md) and [guides/releases.md](guides/releases.md) hold the maintenance loop and the release steps.
- [approved/](approved/README.md) keeps each design as the owner approved it, with its pictures and source.
- [library/](library/README.md) holds the approved new parts, one folder each, with a README and a picture. They are not in the app yet.
- [scripts/](scripts/) holds the helper scripts.
- [assets/screenshots/](assets/screenshots/) stages the pictures.
- [planned.json](planned.json) and [planned.md](planned.md) list the concept parts that are not built yet.

## All parts

<!-- component-pages:manifest-list:start -->
### atoms

- [ActionButton](components/atoms/action-button/README.md) (`ActionButton`)
- [AdminLinkButton](components/atoms/admin-link-button/README.md) (`AdminLinkButton`)
- [ArtPill](components/atoms/art-pill/README.md) (`ArtPill`)
- [ArtPlaceholder](components/atoms/art-placeholder/README.md) (`ArtPlaceholder`)
- [Avatar](components/atoms/avatar/README.md) (`Avatar`)
- [Badge](components/atoms/badge/README.md) (`Badge`)
- [BrandMark](components/atoms/brand-mark/README.md) (`BrandMark`)
- [Button](components/atoms/button/README.md) (`Button`)
- [ConnectHelp](components/atoms/connect-help/README.md) (`ConnectHelp`)
- [Field](components/atoms/field/README.md) (`Field`)
- [Icon](components/atoms/icon/README.md) (`Icon`)
- [IconButton](components/atoms/icon-button/README.md) (`IconButton`)
- [Isolated](components/atoms/isolated/README.md) (`Isolated`)
- [KeepTick](components/atoms/keep-tick/README.md) (`KeepTick`)
- [OrbitMark](components/atoms/orbit-mark/README.md) (`OrbitMark`)
- [PersonText](components/atoms/person-text/README.md) (`PersonText`)
- [PillButton](components/atoms/pill-button/README.md) (`PillButton`)
- [Poster](components/atoms/poster/README.md) (`Poster`)
- [ProgressBar](components/atoms/progress-bar/README.md) (`ProgressBar`)
- [RowIcon](components/atoms/row-icon/README.md) (`RowIcon`)
- [SettingsTile](components/atoms/settings-tile/README.md) (`SettingsTile`)
- [Skeleton](components/atoms/skeleton/README.md) (`Skeleton`)
- [StatusDot](components/atoms/status-dot/README.md) (`StatusDot`)
- [StatusIcon](components/atoms/status-icon/README.md) (`StatusIcon`)
- [TestTag](components/atoms/test-tag/README.md) (`TestTag`)
- [Words](components/atoms/words/README.md) (`Words`)

### molecules

- [AddChoices](components/molecules/add-choices/README.md) (`AddChoices`)
- [CardBadges](components/molecules/card-badges/README.md) (`CardBadges`)
- [Chip](components/molecules/chip/README.md) (`Chip`)
- [ChoiceBar](components/molecules/choice-bar/README.md) (`ChoiceBar`)
- [EmptyState](components/molecules/empty-state/README.md) (`EmptyState`)
- [FilterChips](components/molecules/filter-chips/README.md) (`FilterChips`)
- [FolderSeen](components/molecules/folder-seen/README.md) (`FolderSeen`)
- [FollowButton](components/molecules/follow-button/README.md) (`FollowButton`)
- [FormActions](components/molecules/form-actions/README.md) (`FormActions`)
- [LibrarySection](components/molecules/library-section/README.md) (`LibrarySection`)
- [LoadError](components/molecules/load-error/README.md) (`LoadError`)
- [MoreOptions](components/molecules/more-options/README.md) (`MoreOptions`)
- [PageHeader](components/molecules/page-header/README.md) (`PageHeader`)
- [PersonCircle](components/molecules/person-circle/README.md) (`PersonCircle`)
- [RatingsStrip](components/molecules/ratings-strip/README.md) (`RatingsStrip`)
- [SegmentedControl](components/molecules/segmented-control/README.md) (`SegmentedControl`)
- [SettingGroup](components/molecules/setting-group/README.md) (`SettingGroup`)
- [SettingPick](components/molecules/setting-pick/README.md) (`SettingPick`)
- [SettingRow](components/molecules/setting-row/README.md) (`SettingRow`)
- [SettingsGroup](components/molecules/settings-group/README.md) (`SettingsGroup`)
- [SettingsLinks](components/molecules/settings-links/README.md) (`SettingsLinks`)
- [StatusCard](components/molecules/status-card/README.md) (`StatusCard`)
- [StatusLabel](components/molecules/status-label/README.md) (`StatusLabel`)
- [StatusPill](components/molecules/status-pill/README.md) (`StatusPill`)
- [TitleSection](components/molecules/title-section/README.md) (`TitleSection`)
- [TitleTabs](components/molecules/title-tabs/README.md) (`TitleTabs`)
- [VersionRoutingFields](components/molecules/version-routing-fields/README.md) (`VersionRoutingFields`)
- [VersionRows](components/molecules/version-rows/README.md) (`VersionRows`)

### organisms

- [ActionMenu](components/organisms/action-menu/README.md) (`ActionMenu`)
- [Billboard](components/organisms/billboard/README.md) (`Billboard`)
- [Confirm](components/organisms/confirm/README.md) (`Confirm`)
- [FolderBrowse](components/organisms/folder-browse/README.md) (`FolderBrowse`)
- [FolderField](components/organisms/folder-field/README.md) (`FolderField`)
- [FolderPopup](components/organisms/folder-popup/README.md) (`FolderPopup`)
- [GrowCard](components/organisms/grow-card/README.md) (`GrowCard`)
- [HeroMotion](components/organisms/hero-motion/README.md) (`HeroMotion`)
- [HoverPreview](components/organisms/hover-preview/README.md) (`HoverPreview`)
- [LibraryRow](components/organisms/library-row/README.md) (`LibraryRow`)
- [Menu](components/organisms/menu/README.md) (`Menu`)
- [PageLoader](components/organisms/page-loader/README.md) (`PageLoader`)
- [PluginCards](components/organisms/plugin-cards/README.md) (`PluginCards`)
- [Popover](components/organisms/popover/README.md) (`Popover`)
- [PosterCard](components/organisms/poster-card/README.md) (`PosterCard`)
- [SaveBar](components/organisms/save-bar/README.md) (`SaveBar`)
- [SettingsCard](components/organisms/settings-card/README.md) (`SettingsCard`)
- [Sheet](components/organisms/sheet/README.md) (`Sheet`)
- [Shelf](components/organisms/shelf/README.md) (`Shelf`)
- [TagInput](components/organisms/tag-input/README.md) (`TagInput`)
- [TitleCast](components/organisms/title-cast/README.md) (`TitleCast`)
- [TitleHero](components/organisms/title-hero/README.md) (`TitleHero`)
- [TitleInfoMenu](components/organisms/title-info-menu/README.md) (`TitleInfoMenu`)
- [TitleReviews](components/organisms/title-reviews/README.md) (`TitleReviews`)
- [TitleRows](components/organisms/title-rows/README.md) (`TitleRows`)
- [TrailerPlayer](components/organisms/trailer-player/README.md) (`TrailerPlayer`)
- [WideCard](components/organisms/wide-card/README.md) (`WideCard`)

### skeletons

- [Orbit](components/skeletons/orbit/README.md) (`Orbit`)
- [Silhouette](components/skeletons/silhouette/README.md) (`Silhouette`)
- [SkCard](components/skeletons/sk-card/README.md) (`SkCard`)
- [SkGrid](components/skeletons/sk-grid/README.md) (`SkGrid`)
- [SkPerson](components/skeletons/sk-person/README.md) (`SkPerson`)
- [SkRail](components/skeletons/sk-rail/README.md) (`SkRail`)
- [SkRowTitle](components/skeletons/sk-row-title/README.md) (`SkRowTitle`)
- [SkSettings](components/skeletons/sk-settings/README.md) (`SkSettings`)
- [SkTrackRow](components/skeletons/sk-track-row/README.md) (`SkTrackRow`)
- [SkWide](components/skeletons/sk-wide/README.md) (`SkWide`)
<!-- component-pages:manifest-list:end -->

## Checks

Run the checks from the root of the repository.

- `cat design-system/version.json` shows the release pin.
- `rg -n 'word' design-system` finds a word in this folder.
- `node design-system/scripts/check-version.mjs` checks the release pin against `VERSION`.
- `node design-system/scripts/release-diff.mjs <old-tag>..<new-tag>` reports the changes between two releases.
