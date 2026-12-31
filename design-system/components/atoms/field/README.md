---
title: "Field"
description: "A label, an input slot, a hint and an error text, linked by the input id."
layer: "atoms"
component: "Field"
file: "app/frontend/src/lib/ui/Field.svelte"
---

# Field

A form field: a label, the input slot, an optional unit, a hint and an error line.

![Field gallery](field.png)

![Field states](../../../states/atoms/field-states.png)

The states picture shows rest and error for the input, with the required mark on its own row.

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `Field` |
| Code | `../../../../app/frontend/src/lib/ui/Field.svelte` |
| Follows | Own design |

## When to use it

Use it around every text input, select or textarea in a settings form.

## Anatomy

The field wraps a label, the input slot and optional extra lines. The extra lines are a unit, a hint and an error. Each line takes its id from the input id.

## States

- Only the input inside reacts to pointer and keys.
- `required` adds a star after the label.
- `error` shows the error line in the fail colour.

## Keyboard and screen reader

The wrapper itself handles no keys. The label points at the input through `for` and the input id.

The error line carries the role `alert`, so readers hear it at once. The required star stays hidden from readers.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `id` | `string` | Yes | none |
| `label` | `string` | Yes | none |
| `hint` | `string` | No | none |
| `error` | `string` | No | none |
| `required` | `boolean` | No | `false` |
| `unit` | `string` | No | none |
| `style` | `string` | No | none |
| `children` | `Snippet` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--fail-text` | `#b3000f` | `var(--fail)` |
| `--t-footnote` | `500 .75rem / 1.3 var(--font-ui)` | `500 .75rem / 1.3 var(--font-ui)` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/InviteMediaPicker.svelte`
- `app/frontend/src/lib/accounts/PersonEmail.svelte`
- `app/frontend/src/lib/accounts/SsoCard.svelte`
- `app/frontend/src/lib/alerts/FinishAlerts.svelte`
- `app/frontend/src/lib/discover/HideSheet.svelte`
- `app/frontend/src/lib/discover/TitleLeftovers.svelte`
- `app/frontend/src/lib/downloads/AfterDownload.svelte`
- `app/frontend/src/lib/downloads/FailedNothingField.svelte`
- `app/frontend/src/lib/downloads/ImportedCategories.svelte`
- `app/frontend/src/lib/downloads/KindCategories.svelte`
- `app/frontend/src/lib/downloads/OwnTraits.svelte`
- `app/frontend/src/lib/downloads/StallFields.svelte`
- `app/frontend/src/lib/downloads/UnpackSpace.svelte`
- `app/frontend/src/lib/health/LogsView.svelte`
- `app/frontend/src/lib/health/ProxyCard.svelte`
- `app/frontend/src/lib/mediafiles/NameCheck.svelte`
- `app/frontend/src/lib/mediafiles/SavedTrailersCard.svelte`
- `app/frontend/src/lib/mediafiles/StorageGroups.svelte`
- `app/frontend/src/lib/mediaservers/PlexPlayback.svelte`
- `app/frontend/src/lib/mediaservers/PlexServerPick.svelte`
- `app/frontend/src/lib/mediaservers/TautulliImport.svelte`
- `app/frontend/src/lib/plugins/RemoteAccess.svelte`
- `app/frontend/src/lib/requests/PersonFolders.svelte`
- `app/frontend/src/lib/requests/SimklKeyCard.svelte`
- `app/frontend/src/lib/requests/StreamingServices.svelte`
- `app/frontend/src/lib/requests/WetrakrAppCard.svelte`
- `app/frontend/src/lib/sources/ConnectBridge.svelte`
- `app/frontend/src/lib/sources/SignInSheet.svelte`
- `app/frontend/src/lib/sources/SourceCheck.svelte`
- `app/frontend/src/routes/activity/playback/+page.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/library/import/+page.svelte`
- `app/frontend/src/routes/settings/alerts/+page.svelte`
- `app/frontend/src/routes/settings/api/+page.svelte`
- `app/frontend/src/routes/settings/downloaders/+page.svelte`
- `app/frontend/src/routes/settings/health/+page.svelte`
- `app/frontend/src/routes/settings/library-folders/+page.svelte`
- `app/frontend/src/routes/settings/media-servers/+page.svelte`
- `app/frontend/src/routes/settings/music/+page.svelte`
- `app/frontend/src/routes/settings/naming/+page.svelte`
- `app/frontend/src/routes/settings/outside-lists/+page.svelte`
- `app/frontend/src/routes/settings/pick-rules/[id]/+page.svelte`
- `app/frontend/src/routes/settings/requests/+page.svelte`
- `app/frontend/src/routes/settings/search/+page.svelte`
- `app/frontend/src/routes/settings/sign-in/+page.svelte`
- `app/frontend/src/routes/settings/sources/+page.svelte`
- `app/frontend/src/routes/settings/subtitles/+page.svelte`
- `app/frontend/src/routes/settings/this-app/+page.svelte`
- `app/frontend/src/routes/settings/title-defaults/+page.svelte`
- `app/frontend/src/routes/settings/users/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The hint and error ids let the input point at them.
- Other field styles are global, not part of this file.
