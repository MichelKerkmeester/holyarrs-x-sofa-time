---
title: "Pick rule"
description: "The editor of one quality set: steps, traits, waits, language and size."
route: "/settings/pick-rules/[id]"
---

# Pick rule

The editor of one quality set. The same page serves a new set, a copy and an existing set.

![Pick rule screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/pick-rules/[id]`, also `/settings/pick-rules/new` and `?from=<id>` for a copy |
| Opens from | The Change and Open buttons on [Quality Rules](../README.md), and its Make a copy menu item |
| Group | Media Quality, under the name Quality Rules |
| Requires | The settings or the manage library permission. Editing needs the settings permission alone |
| Main code | `app/frontend/src/routes/settings/pick-rules/[id]/+page.svelte` |
| Parts | [PageHeader](../../../../components/molecules/page-header/README.md), [SettingsCard](../../../../components/organisms/settings-card/README.md), [Field](../../../../components/atoms/field/README.md), [SaveBar](../../../../components/organisms/save-bar/README.md), [EmptyState](../../../../components/molecules/empty-state/README.md), [LoadError](../../../../components/molecules/load-error/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-pick-rule-edit.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You shape how a quality set judges a release. Cards hold the name, the steps, the waits and the limits.

- Name and kinds sets the name and the media types. Ready-made sets show these fixed.
- Library folder picks the folder new titles get, per video kind.
- Quality steps is the ladder, best at the top. Switches allow steps, arrows move them, and an equal button ranks two steps the same.
- Good enough at stops the search for a better copy, with optional points.
- Waiting holds the preferred protocol and the wait minutes for torrents and Usenet.
- Traits and points scores releases on one step. Must have, Never and Keep hold chip lists.
- Language, Indexers and Size limit what may be taken. TRaSH Guides can fill the points.

## Layout

The group name Media Quality stands above the set name, with a Make a copy button at the right.

- A back link returns to Quality Rules. The subtitle names where the set is used.
- All cards sit in one column inside a single form. A save bar floats at the bottom when something changed.
- Name and kinds comes first, then Library folder with one select per video kind.
- Quality steps lists each step as a switch row with equal, up and down buttons at the right.
- Equal steps share one shaded box with the note "Equal rank: points decide".
- The traits card hides its rarer fields under an Advanced fold.
- The TRaSH Guides card appears only for video sets that are already saved.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the Media Quality pages. From 1120px it stays fixed and can fold to icons.
- Field pairs sit side by side while the pane allows 180px each, and stack below that.
- Under 600px a trait row wraps: the trait select takes the first line, points and remove sit below.
- Controls are 36px tall, and 44px on touch screens.

## States

- Loading: a page loader with the word "Loading…" stands in while the set, the folders and your traits load.
- Empty: a new set without the settings permission shows a "Needs the Settings permission" note. An unknown id shows "Quality set not found".
- Load failed: a LoadError with a retry button replaces the form.
- Offline: the frame shows a "Reconnecting…" pill. The load fails into the LoadError.
- No permission: without either permission the Settings layout shows the note "You can't change this" and a Back to Settings button.
- Kid account: a Kid may only ask for titles, so a Kid never has this permission. The Settings layout shows the blocked note.
- Part off: the server names this page as media. When Movies, TV shows and Music are all off, the frame hides the page behind the part-off screen.

## Rules

- A person with only the manage library permission sees a read-only hint and a disabled form. No save bar appears.
- Save checks the form first. The first wrong field is opened, scrolled to and focused.
- A server error that names a field marks that control invalid and points at its error line.
- A new set moves to its own address after save. Toasts read "{name} made" and "Quality set saved".
- Switching between video and music resets the steps and the traits.
- Discard in the save bar restores the loaded values.
- Applying a TRaSH profile needs a saved set with no unsaved changes. The result lists scored and left-out traits.

## Keyboard and screen reader

- Each step row is a switch with three labelled icon buttons. Focus returns to the pressed arrow after a move.
- Trait rows carry screen-reader labels "Trait {n}" and "Points for {trait}".
- Chip lists are labelled groups. Their add selects carry screen-reader-only labels.
- The save bar sends the form by its id, so Enter in a field saves.

## Change this page

The page file holds the form and the save logic. The rule helpers live in `app/frontend/src/lib/downloads/`. Words live in `settings-pick-rule-edit.json` under `settings.pickRuleEdit`.

## More about this page

- The list of all sets is on [Quality Rules](../README.md).
- Your own traits are made on [Quality Rules](../README.md#your-quality-sets).
- The folders the set points at are on [Folders](../../library-folders/README.md).
