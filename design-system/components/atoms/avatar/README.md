---
title: "Avatar"
description: "A round user picture that falls back to a generated placeholder."
layer: "atoms"
component: "Avatar"
file: "app/frontend/src/lib/ui/Avatar.svelte"
---

# Avatar

A round picture for a person, with a generated initial tile when the image is missing or fails.

![Avatar gallery](avatar.png)

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Compound part |
| Svelte component | `Avatar` |
| Code | `../../../../app/frontend/src/lib/ui/Avatar.svelte` |
| Follows | Own design |

## When to use it

Use it for the signed-in person in a header, a menu or a comment row.

## Anatomy

The part shows a round image or a generated initial tile. An accent gradient sits behind the image while it loads. The `size` prop sets the width in pixels.

## Variants

- `bare` shows a logo as it is, with no circle and no fill.

## States

- No pointer or key does anything here.
- A missing or failed image falls back to the initial tile.
- A new `src` clears an earlier failure and tries again.

## Keyboard and screen reader

Keys pass the picture by. A `label` gives the span the role `img` and reads that label.

Without a `label` the whole span stays hidden from readers. The image itself always has an empty alt.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `name` | `string` | Yes | none |
| `src` | `string \| null` | No | `null` |
| `size` | `number` | No | `32` |
| `label` | `string` | No | none |
| `bare` | `boolean` | No | `false` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--accent` | `#e5352b` | `#ff453a` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--text-on-red` | `#ffffff` | `#ffffff` |

Set in the part or at run time: `--av`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/Account.svelte`
- `app/frontend/src/lib/accounts/EditorInfo.svelte`
- `app/frontend/src/lib/accounts/LocalSkipCard.svelte`
- `app/frontend/src/lib/discover/FollowWho.svelte`
- `app/frontend/src/lib/mediafiles/library-poster-base.test.ts`
- `app/frontend/src/lib/plugins/PluginInfo.svelte`
- `app/frontend/src/lib/plugins/ThemeHub.svelte`
- `app/frontend/src/lib/requests/ReportsList.svelte`
- `app/frontend/src/lib/requests/RequestWindow.svelte`
- `app/frontend/src/lib/requests/RequestsBoard.svelte`
- `app/frontend/src/routes/+layout.svelte`
- `app/frontend/src/routes/add-ons/+page.svelte`
- `app/frontend/src/routes/library/stats/+page.svelte`
- `app/frontend/src/routes/settings/users/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The image address runs through `coverFor` with the pixel size.
