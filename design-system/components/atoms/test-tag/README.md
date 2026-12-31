---
title: "TestTag"
description: "A pill showing whether a server test passed."
layer: "atoms"
component: "TestTag"
file: "app/frontend/src/lib/ui/TestTag.svelte"
---

# TestTag

A small pill with a check or a cross that shows whether a test of a server passed.

![TestTag gallery](test-tag.png)

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `TestTag` |
| Code | `../../../../app/frontend/src/lib/ui/TestTag.svelte` |
| Follows | Own design |

## When to use it

Use it on the row of a server or downloader after a test runs.

## Anatomy

The tag is one small pill with a border. A passed test shows a check and a short result line. A failed test shows the words Not connected.

## Variants

- `ok` set to true draws the pass form with a check.
- `ok` set to false draws the fail form without an icon.

## States

- Pointer and keys do nothing to the pill.
- The hover title falls back to the result text.
- The fail form uses the fail text colour.

## Behaviour

The result line joins the app name, a version and an extra note. Empty parts fall back to the word Connected.

## Keyboard and screen reader

No key press changes the pill. It is not a button, so Tab skips it. Readers hear the result line or the words Not connected. The hover title adds detail on demand.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `ok` | `boolean` | Yes | none |
| `text` | `string` | No | `''` |
| `app` | `string` | No | `''` |
| `extra` | `string` | No | `''` |
| `hover` | `string` | No | `''` |
| `testid` | `string` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--fail-text` | `#b3000f` | `var(--fail)` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--ok-text` | `#1a6e2e` | `#55b074` |
| `--r-pill` | `999px` | `999px` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/SsoCard.svelte`
- `app/frontend/src/lib/migrate/BroughtList.svelte`
- `app/frontend/src/lib/migrate/ReadSheet.svelte`
- `app/frontend/src/lib/setup/ConnectServer.svelte`
- `app/frontend/src/lib/setup/DownloadsForm.svelte`
- `app/frontend/src/lib/sources/ConnectBridge.svelte`
- `app/frontend/src/lib/sources/SourceCheck.svelte`
- `app/frontend/src/routes/settings/alerts/+page.svelte`
- `app/frontend/src/routes/settings/downloaders/+page.svelte`
- `app/frontend/src/routes/settings/media-servers/+page.svelte`
- `app/frontend/src/routes/settings/sign-in/+page.svelte`
- `app/frontend/src/routes/settings/sources/+page.svelte`
- `app/frontend/src/routes/settings/sources/[id]/+page.svelte`
- `app/frontend/src/routes/settings/subtitles/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The app name and version are parsed from the reply text.
