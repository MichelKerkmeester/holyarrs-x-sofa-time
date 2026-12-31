---
title: "FollowButton"
description: "A follow toggle for a title or artist, synced with the server."
layer: "molecules"
component: "FollowButton"
file: "app/frontend/src/lib/ui/FollowButton.svelte"
---

# FollowButton

A bell toggle that follows a movie, show or artist and stays in sync with the server.

![FollowButton gallery](follow-button.png)

![FollowButton states](../../../states/molecules/follow-button-states.png)

The states picture shows the bell unfollowed and followed for a movie, a show and an artist.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Compound part |
| Svelte component | `FollowButton` |
| Code | `../../../../app/frontend/src/lib/ui/FollowButton.svelte` |
| Follows | Own design |

## When to use it

Use it on a title page or a card where a person can follow a movie, show or artist. A one-off action uses [action-button](../../atoms/action-button/README.md) directly.

## Anatomy

The part is one round bell button with a hover label. The bell fills when the follow is on, and the label reads Follow or Following.

## States

- A new title starts off until the server answers.
- While the toggle is saved, the button shows its busy pulse.
- A failed save raises a fail toast with the server message.

## Behaviour

A local title id wins over the tmdb id, and a target with neither does nothing when pressed. The button reads the follow state from the server, and only the newest answer counts.

## Keyboard and screen reader

The button comes from the shared action button, so Tab, Enter and Space work there. It carries `aria-pressed` with the follow state and `aria-busy` while saving.

The round form names itself with the label, because the visible word shows only on hover.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `titleId` | `number` | No | none |
| `tmdb` | `string` | No | none |
| `kind` | `'movie' \| 'show' \| 'artist'` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
This part uses no tokens.
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitlePage.svelte`
- `app/frontend/src/lib/music/ArtistOverview.svelte`
- `app/frontend/src/lib/shows/ShowPage.svelte`
- `app/frontend/src/routes/library/[id]/+page.svelte`
<!-- component-pages:where-used:end -->
