---
title: "PersonText"
description: "Text that may hold people's names, with a deleted mark for gone people."
layer: "atoms"
component: "PersonText"
file: "app/frontend/src/lib/ui/PersonText.svelte"
---

# PersonText

A name text that marks a deleted person with a faint slashed circle, a muted word and a tooltip.

![PersonText gallery](person-text.png)

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `PersonText` |
| Code | `../../../../app/frontend/src/lib/ui/PersonText.svelte` |
| Follows | Own design |

## When to use it

Use it wherever a person's name appears next to content they created.

## Anatomy

The part walks the text and finds marked names of deleted people. A deleted name draws a small slashed circle before it. The name itself turns faint.

## States

- The words never react to input.
- A deleted name shows a hover title with the word deleted.
- Other names render as plain text with no mark.

## Keyboard and screen reader

No keys act on the text itself. The visible mark stays hidden from readers. A hidden span reads the name followed by the word deleted.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `text` | `string \| null \| undefined` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--text-faint` | `#8e8e93` | `#7c7c80` |

Set in the part or at run time: `--person-gone`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/InviteLinks.svelte`
- `app/frontend/src/lib/downloads/DlRow.svelte`
- `app/frontend/src/lib/downloads/DlTabsView.svelte`
- `app/frontend/src/lib/downloads/HistoryDetail.svelte`
- `app/frontend/src/lib/downloads/HistoryLine.svelte`
- `app/frontend/src/lib/downloads/HistoryList.svelte`
- `app/frontend/src/lib/downloads/HistoryTimeline.svelte`
- `app/frontend/src/lib/mediafiles/LibraryList.svelte`
- `app/frontend/src/lib/mediafiles/LibraryPoster.svelte`
- `app/frontend/src/lib/music/ArtistPage.svelte`
- `app/frontend/src/lib/requests/ReportsList.svelte`
- `app/frontend/src/lib/requests/RequestWindow.svelte`
- `app/frontend/src/lib/requests/RequestsBoard.svelte`
- `app/frontend/src/lib/shows/ShowPage.svelte`
- `app/frontend/src/lib/ui/Chip.svelte`
- `app/frontend/src/lib/ui/TitleInfoMenu.svelte`
- `app/frontend/src/routes/library/[id]/+page.svelte`
- `app/frontend/src/routes/library/[id]/AskedByLine.svelte`
- `app/frontend/src/routes/requests/+page.svelte`
- `app/frontend/src/routes/settings/users/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The marks come from the shared plain text helpers.
- The faint colour has its own token with a mixed fallback.
