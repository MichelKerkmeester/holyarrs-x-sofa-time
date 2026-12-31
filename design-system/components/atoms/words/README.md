---
title: "Words"
description: "One translated line with bold, code and link markers."
layer: "atoms"
component: "Words"
file: "app/frontend/src/lib/ui/Words.svelte"
---

# Words

One translated line that renders bold, code and link markers, with the text always escaped.

![Words gallery](words.png)

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `Words` |
| Code | `../../../../app/frontend/src/lib/ui/Words.svelte` |
| Follows | Own design |

## When to use it

Use it for a message that needs a bold word, a code span or a link inside the sentence.

## Anatomy

The part renders one translated line as a row of parts. Markers in the message turn into bold, code or link elements. Plain runs stay plain text.

## Variants

- Markers cover `b`, `strong`, `em`, `code`, `mono`, `a`, `a2` and `a3`.

## States

No pointer or key acts on the line. Any link inside it keeps the link states.

## Behaviour

- Values fill in after the split, so they cannot add markers.
- The `external` flag opens links in a new tab.

## Keyboard and screen reader

The line itself handles no keys. Any link inside is a real anchor, so Tab reaches it. All text stays escaped, and links come only from the `links` prop.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `key` | `string` | Yes | none |
| `vars` | `Record<string, string \| number>` | No | none |
| `links` | `Record<string, string>` | No | `{}` |
| `linkClass` | `string` | No | none |
| `codeClass` | `string` | No | none |
| `external` | `boolean` | No | `false` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
This part uses no tokens.
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/AccountSecurity.svelte`
- `app/frontend/src/lib/accounts/SimklCard.svelte`
- `app/frontend/src/lib/accounts/TraktCard.svelte`
- `app/frontend/src/lib/accounts/WetrakrCard.svelte`
- `app/frontend/src/lib/arrapi/ApiKeysCard.svelte`
- `app/frontend/src/lib/arrapi/SeerrCard.svelte`
- `app/frontend/src/lib/downloads/DlSelBars.svelte`
- `app/frontend/src/lib/health/WhyNote.svelte`
- `app/frontend/src/lib/mediafiles/CopyControls.svelte`
- `app/frontend/src/lib/migrate/MoveStep.svelte`
- `app/frontend/src/lib/music/ArtistStats.svelte`
- `app/frontend/src/lib/requests/AddArtistDialog.svelte`
- `app/frontend/src/lib/requests/AddMovieDialog.svelte`
- `app/frontend/src/lib/requests/AddShowDialog.svelte`
- `app/frontend/src/lib/requests/AskAllSheet.svelte`
- `app/frontend/src/lib/requests/WetrakrAppCard.svelte`
- `app/frontend/src/lib/sources/ConnectBridge.svelte`
- `app/frontend/src/lib/updates/GoBack.svelte`
- `app/frontend/src/routes/+layout.svelte`
- `app/frontend/src/routes/invite/[token]/+page.svelte`
- `app/frontend/src/routes/library/import/+page.svelte`
- `app/frontend/src/routes/settings/ai/+page.svelte`
- `app/frontend/src/routes/settings/api/+page.svelte`
- `app/frontend/src/routes/settings/danger/+page.svelte`
- `app/frontend/src/routes/settings/outside-lists/+page.svelte`
- `app/frontend/src/routes/settings/parts/+page.svelte`
- `app/frontend/src/routes/settings/pick-rules/+page.svelte`
- `app/frontend/src/routes/settings/schedules/+page.svelte`
- `app/frontend/src/routes/settings/sign-in/+page.svelte`
- `app/frontend/src/routes/settings/title-defaults/+page.svelte`
- `app/frontend/src/routes/settings/tmdb/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- External links also set `rel` to noopener noreferrer.
