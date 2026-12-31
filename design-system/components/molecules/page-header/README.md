---
title: "PageHeader"
description: "A page title with optional subtitle and actions."
layer: "molecules"
component: "PageHeader"
file: "app/frontend/src/lib/ui/PageHeader.svelte"
---

# PageHeader

A page title with an optional subtitle, a back link and actions, plus a small bar that appears on phones when scrolled.

![PageHeader gallery](page-header.png)

![PageHeader states](../../../states/molecules/page-header-states.png)

The states picture shows the large and title1 sizes and the subtitle form, each on its own row.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Single part |
| Svelte component | `PageHeader` |
| Code | `../../../../app/frontend/src/lib/ui/PageHeader.svelte` |
| Follows | Own design |

## When to use it

Use it at the top of every settings and list page. A titled block inside a page uses [title-section](../title-section/README.md).

## Anatomy

The part holds a main heading, an optional subtitle and an optional action row. On phones a small fixed bar repeats the title once the heading scrolls away.

## Sizes

The `size` prop picks between the `large` and `title1` heading scales. The default is `large`.

## States

- The mini bar stays hidden until the main heading scrolls off the top.
- Inside an embedded page, the part renders a small inner heading instead.

## Behaviour

An observer watches the main heading and shows the mini bar once it leaves the top. The mini bar appears only on screens under 768 pixels wide.

## Keyboard and screen reader

There is no own key handling, and the actions come from the caller. The main title is the page `h1`, and the mini bar is hidden from screen readers. Inside an embedded page the title becomes an `h2`.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `title` | `string` | Yes | none |
| `subtitle` | `string` | No | none |
| `actions` | `Snippet` | No | none |
| `size` | `'large' \| 'title1'` | No | `'large'` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--bg` | `#ffffff` | `#0b0b0c` |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--sidebar-bg` | `rgb(246 246 247 / 86%)` | `rgb(22 22 24 / 86%)` |
| `--t-body` | `400 .9375rem / 1.5 var(--font-ui)` | `400 .9375rem / 1.5 var(--font-ui)` |
| `--t-headline` | `600 1rem / 1.35 var(--font-ui)` | `600 1rem / 1.35 var(--font-ui)` |
| `--t-large-title` | `var(--title-weight, 700) 2.125rem / 1.12 var(--font-title, var(--font-display))` | `var(--title-weight, 700) 2.125rem / 1.12 var(--font-title, var(--font-display))` |
| `--t-large-title-track` | `-0.022em` | `-0.022em` |
| `--t-title1` | `var(--title-weight, 700) 1.75rem / 1.15 var(--font-title, var(--font-display))` | `var(--title-weight, 700) 1.75rem / 1.15 var(--font-title, var(--font-display))` |
| `--t-title1-track` | `-0.02em` | `-0.02em` |
| `--t-title3` | `600 1.1875rem / 1.25 var(--font-title, var(--font-display))` | `600 1.1875rem / 1.25 var(--font-title, var(--font-display))` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/Account.svelte`
- `app/frontend/src/lib/sources/FollowedGroups.svelte`
- `app/frontend/src/routes/(home)/+page.svelte`
- `app/frontend/src/routes/activity/playback/+page.svelte`
- `app/frontend/src/routes/ai/+page.svelte`
- `app/frontend/src/routes/ai/approve/+page.svelte`
- `app/frontend/src/routes/calendar/+page.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/health/+page.svelte`
- `app/frontend/src/routes/library/collections/[id]/+page.svelte`
- `app/frontend/src/routes/settings/+layout.svelte`
- `app/frontend/src/routes/settings/+page.svelte`
- `app/frontend/src/routes/settings/ai/+page.svelte`
- `app/frontend/src/routes/settings/alerts/+page.svelte`
- `app/frontend/src/routes/settings/api/+page.svelte`
- `app/frontend/src/routes/settings/appearance/+page.svelte`
- `app/frontend/src/routes/settings/backups/+page.svelte`
- `app/frontend/src/routes/settings/cleanup/+page.svelte`
- `app/frontend/src/routes/settings/danger/+page.svelte`
- `app/frontend/src/routes/settings/download-apps/+page.svelte`
- `app/frontend/src/routes/settings/downloaders/+page.svelte`
- `app/frontend/src/routes/settings/health/+page.svelte`
- `app/frontend/src/routes/settings/home-explore/+page.svelte`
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
- `app/frontend/src/routes/settings/request-apps/+page.svelte`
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

The type accepts a `back` prop, but the component never reads it. The subtitle line caps at 62 characters wide.
