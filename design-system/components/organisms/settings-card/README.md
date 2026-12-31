---
title: "SettingsCard"
description: "A titled settings panel with an optional collapsible Advanced section."
layer: "organisms"
component: "SettingsCard"
file: "app/frontend/src/lib/ui/SettingsCard.svelte"
---

# SettingsCard

A titled settings panel with a description, an optional icon and a collapsible Advanced section that remembers its open state.

![SettingsCard gallery](settings-card.png)

![SettingsCard states](../../../states/organisms/settings-card-states.png)

The states picture shows rest, hover and focused on the card. The phone views show rest and focused.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Single part |
| Svelte component | `SettingsCard` |
| Code | `../../../../app/frontend/src/lib/ui/SettingsCard.svelte` |
| Follows | Own design |

## When to use it

Use it for each panel of a settings page.

## Anatomy

- A header with an optional icon, the title, a description and an actions slot.
- A body, an optional Advanced details block and an optional footer.

## Variants

- The danger tone paints a red ring and a red title.
- The folds prop starts the card folded to its title row.
- The Advanced block can name what it holds.

## States

- The Advanced open state is remembered per person in local storage.
- A folded card remembers its own open state too.
- Storage failures fall back to closed, never open.

## Behaviour

The fold button covers the whole title row and carries aria-expanded and aria-controls. The chevron turns when the card opens.

## Keyboard and screen reader

- The section is labelled by its title with aria-labelledby.
- The Advanced block is a native details element with a summary.
- The fold button is a native button. The part adds no keys of its own.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `title` | `string` | Yes | none |
| `description` | `string` | No | none |
| `icon` | `IconName` | No | none |
| `id` | `string` | No | none |
| `tone` | `'danger'` | No | none |
| `children` | `Snippet` | No | none |
| `advanced` | `Snippet` | No | none |
| `advancedId` | `string` | No | none |
| `advancedName` | `string` | No | none |
| `footer` | `Snippet` | No | none |
| `actions` | `Snippet` | No | none |
| `folds` | `boolean` | No | `false` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--accent-soft` | `rgb(229 53 43 / 10%)` | `rgb(255 69 58 / 16%)` |
| `--accent-text` | `#cf2c23` | `var(--accent)` |
| `--dur` | `240ms` | `240ms` |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--fail` | `#d70015` | `#ff6961` |
| `--fail-text` | `#b3000f` | `var(--fail)` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--r-panel` | `calc(16px * var(--radius-scale))` | `calc(16px * var(--radius-scale))` |
| `--r-sm` | `calc(6px * var(--radius-scale))` | `calc(6px * var(--radius-scale))` |
| `--radius-scale` | `1` | `1` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--t-callout` | `400 .875rem / 1.4 var(--font-ui)` | `400 .875rem / 1.4 var(--font-ui)` |
| `--t-headline` | `600 1rem / 1.35 var(--font-ui)` | `600 1rem / 1.35 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
| `--theme-card` | none | none |
| `--topbar` | `4.0625rem` | `4.0625rem` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/Account.svelte`
- `app/frontend/src/lib/accounts/AccountSecurity.svelte`
- `app/frontend/src/lib/accounts/CalendarLinkCard.svelte`
- `app/frontend/src/lib/accounts/InviteLinks.svelte`
- `app/frontend/src/lib/accounts/LocalSkipCard.svelte`
- `app/frontend/src/lib/accounts/NewPeopleCard.svelte`
- `app/frontend/src/lib/accounts/SimklCard.svelte`
- `app/frontend/src/lib/accounts/SsoCard.svelte`
- `app/frontend/src/lib/accounts/TraktCard.svelte`
- `app/frontend/src/lib/accounts/WetrakrCard.svelte`
- `app/frontend/src/lib/alerts/FinishAlerts.svelte`
- `app/frontend/src/lib/arrapi/SeerrCard.svelte`
- `app/frontend/src/lib/discover/HiddenCard.svelte`
- `app/frontend/src/lib/downloads/OwnTraits.svelte`
- `app/frontend/src/lib/downloads/UnpackSpace.svelte`
- `app/frontend/src/lib/health/ProxyCard.svelte`
- `app/frontend/src/lib/mediafiles/NameCheck.svelte`
- `app/frontend/src/lib/mediafiles/SavedTrailersCard.svelte`
- `app/frontend/src/lib/migrate/ChooseStep.svelte`
- `app/frontend/src/lib/migrate/DoneStep.svelte`
- `app/frontend/src/lib/migrate/MoveStep.svelte`
- `app/frontend/src/lib/migrate/ReadStep.svelte`
- `app/frontend/src/lib/migrate/SetupChoose.svelte`
- `app/frontend/src/lib/plugins/RemoteAccess.svelte`
- `app/frontend/src/lib/requests/SimklKeyCard.svelte`
- `app/frontend/src/lib/requests/WetrakrAppCard.svelte`
- `app/frontend/src/lib/sources/ConnectBridge.svelte`
- `app/frontend/src/lib/sources/SourceCheck.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/settings/+layout.svelte`
- `app/frontend/src/routes/settings/ai/+page.svelte`
- `app/frontend/src/routes/settings/alerts/+page.svelte`
- `app/frontend/src/routes/settings/api/+page.svelte`
- `app/frontend/src/routes/settings/appearance/+page.svelte`
- `app/frontend/src/routes/settings/backups/+page.svelte`
- `app/frontend/src/routes/settings/cleanup/+page.svelte`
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
- `app/frontend/src/routes/settings/request-apps/+page.svelte`
- `app/frontend/src/routes/settings/requests/+page.svelte`
- `app/frontend/src/routes/settings/search/+page.svelte`
- `app/frontend/src/routes/settings/sign-in/+page.svelte`
- `app/frontend/src/routes/settings/sources/+page.svelte`
- `app/frontend/src/routes/settings/sources/[id]/+page.svelte`
- `app/frontend/src/routes/settings/subtitles/+page.svelte`
- `app/frontend/src/routes/settings/this-app/+page.svelte`
- `app/frontend/src/routes/settings/title-defaults/+page.svelte`
- `app/frontend/src/routes/settings/tmdb/+page.svelte`
- `app/frontend/src/routes/settings/users/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The storage key prefix is exported as `advancedKey` for tests and callers.
- The card takes a scroll margin, so an anchor jump clears the top bar.
