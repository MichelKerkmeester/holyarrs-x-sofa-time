---
title: "Backups"
description: "Backups page of the HolyArrs design system."
route: "/settings/backups"
---

# Backups

Save and restore HolyArrs. Make a backup now, pick a plan, download a copy or restore from a file.

![Backups screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/backups` |
| Opens from | The System group page and the Settings search. |
| Group | System |
| Requires | The settings permission. The key kit download needs the owner role. |
| Page folder | `pages/settings/backups` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Make a backup now with the "Back up now" button in the header.
- Pick a plan: Balanced, Light, Careful or Off.
- Download a saved backup, or delete one.
- Restore from a file, and download the master key kit as the owner.

## Layout

The header reads "Backups" and carries the "Back up now" button.

The saved backups card lists each copy with its date, size and kind, a Download button and a trash button. Its header holds the "Restore from a file" picker.

Under it the "How often" card shows the four plans as radio cards. The master key card appears when the server reports a fingerprint.

## Window width

The plan cards sit four across on wide screens, two across under 1100 pixels and one per row under 700 pixels.

Below 768 pixels the frame narrows the card padding from 18 to 14 pixels.

## States

- Loading: two skeleton rows show until the backup list answers.
- Empty: the list card shows the line "No backups" when nothing is saved yet.
- Load failed: a failed read shows the error box with "Try again". A 404 answer means backups are off in this build and shows that empty state instead.
- Offline: the same box as a failed load. The frame shows its reconnecting pill.
- No permission: the layout shows the "You can't change this" card with a "Back to Settings" button.
- Kid account: a Kid may not open this page. The layout shows the same card.
- Part off: no media part owns this page, so a switched-off part changes nothing here.

## Rules

- Downloading a backup file asks for the password first when the sign-in is older than 10 minutes.
- Restoring asks first and says HolyArrs restarts. A ready restore waits for the next start.
- The Off plan keeps the backups you already have.
- Backups never include the master key. The key card says to keep a copy apart.

## Keyboard and screen reader

- The plans are one radio group labelled "How often".
- The restore picker is a file input inside a label shaped like a button, with a visible focus ring.
- Each delete button names the backup it removes.

## Change this page

The words come from `settings-backups.json`. The page source is `app/frontend/src/routes/settings/backups/+page.svelte`.

## More about this page

- [SettingsCard](../../../components/organisms/settings-card/README.md) draws the plan and key cards.
- [EmptyState](../../../components/molecules/empty-state/README.md) shows the backups-off note.
