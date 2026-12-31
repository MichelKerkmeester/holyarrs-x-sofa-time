---
title: "Cleanup"
description: "Cleanup page of the HolyArrs design system."
route: "/settings/cleanup"
---

# Cleanup

Free up space. Rules that pick titles to remove, such as watched or old ones, each previewed before it can run.

![Cleanup screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/cleanup` |
| Opens from | The Libraries group page and the Settings search. |
| Group | Libraries |
| Requires | The users permission |
| Page folder | `pages/settings/cleanup` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Set rules that pick titles to remove from each library folder.
- Preview what a rule would remove before it runs.

## Layout

The header reads "Free up space". One card sits in the card grid below it.

The card holds the cleanup rules part, which reads the library folders the page loaded and draws a rule per folder.

## Window width

The card grid holds two columns above 760 pixels and one column below it. This page has one card, so it keeps the full width either way.

Below 768 pixels the frame narrows the card padding from 18 to 14 pixels.

## States

- Loading: only the header shows until the folders answer. This page stands no skeleton of its own.
- Empty: with no library folder the empty state says "No libraries yet" and asks to add one first. Its button reads "Add library" and opens the add form on the Folders page.
- Load failed: the error box shows with "Try again".
- Offline: the same box as a failed load. The frame shows its reconnecting pill.
- No permission: the layout shows the "You can't change this" card with a "Back to Settings" button.
- Kid account: a Kid may not open this page. The layout shows the same card.
- Part off: this page belongs to core, so a switched-off part never covers it.

## Rules

- The rules read the same library folders as the Folders page.
- Every rule is previewed before it can run, so nothing is removed unseen.

## Keyboard and screen reader

- The empty state's button is a link to the Folders page, reached with Tab.
- Escape on this page goes back to the parent page, as on every Settings page.

## Change this page

The words come from `settings-cleanup.json` and `mediafiles.json`. The rules part is `CleanupRules` from `app/frontend/src/lib/mediafiles/`. The page source is `app/frontend/src/routes/settings/cleanup/+page.svelte`.

## More about this page

- [Library folders](../library-folders/README.md) holds the folders these rules read.
- [EmptyState](../../../components/molecules/empty-state/README.md) shows the no-libraries note.
