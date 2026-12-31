# Phase 015/003: Visibility settings screen

## What the person can do

- Open `/settings/profile-visibility` and see the three level cards: Private (Default), This server only, Public.
- Pick This server only to share chosen parts with people on the same server.
- Pick Public to open the handle dialog, choose a made-up handle, and see the Public profile panel.
- In the Public profile panel: switch Public profile and Approve each follower, set an audience for each part (Only me, This server, Followers, Everyone), open the Lists sheet, write a bio, and see the How others see you card.
- Switch Show other people in HolyArrs off to hide following, public lists and people everywhere.
- As owner: switch Allow profiles on this server, with a line about Calendar names.
- Pick Private or switch Public profile off to open the go-private dialog.

## Parts used

PageHeader, SettingsCard, SegmentedControl (audience pickers), Button, Icon, Badge, Sheet (handle dialog, go-private dialog, lists sheet), EmptyState (feature off, Kid), LoadError (error), Skeleton (loading), Avatar (preview card), Field (handle, bio). Switches use the native `label.switch` pattern from the appearance page.

## New parts

No new shared part. The level cards, part rows and preview card are page-level layout built from existing tokens and parts.

## Choices the spec leaves open

- The page is not registered in `settings.ts` for this mockup, so the settings layout shows no group capsules above it. The back link goes to Settings.
- The handle dialog opens as a centered Sheet on desktop. The spec says a full page on a phone; the Sheet component handles that itself.
- The go-private dialog at level `server` uses the same title. The spec says the buttons read "Keep sharing" and "Make private" there; the first line change is not drawn.
- The Lists sheet is reachable from the Lists row button. It is not drawn as a separate state.
- The "Check and make public" button is disabled with "Publishing is not available yet." below it, as the spec requires for this phase.
- Bio save button appears only when the text changed.
- The preview card uses a plain band (no cover) because no favourite backdrop is set in the mock data.
- Each card title stands once. The switch inside a card keeps only its hint line, so the card title and the switch name never say the same words twice.
- The Always shown mark keeps the width of its words on every screen, as in phase 007. On the phone it sits at the start edge under the part name.
- The `public-parts` state scrolls the phone to the part rows, so the four audience choices show how they fit on a narrow screen.

## Picture check

- private: all four pictures clean. Desktop shows the operator notice below the fold.
- server: all four clean. Everyone choice is disabled on every picker.
- public: all four clean. Phone stacks cards and puts the preview card below the part rows.
- public-parts: all four clean. Phone shows the part rows with Only me, This server, Followers and Everyone, and the Always shown mark as small as its words.
- handle: all four clean. Dialog stands on the page with the page visible behind it. The publishing note sits at the start edge under the field.
- goprivate: all four clean. Dialog stands on the public page.
- loading: all four clean. Three skeleton blocks.
- error: all four clean. LoadError with Try again.
- featureoff: all four clean. EmptyState plus the owner switch with its Calendar line.
- kid: all four clean. The account is the Kid member demo.member, so the frame shows the member tabs and no Manage. EmptyState with the Kid notice, no other controls.
