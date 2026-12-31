---
title: "Subtitles"
description: "Languages, subtitle sites, a translator and cleanup steps."
route: "/settings/subtitles"
---

# Subtitles

Which languages to look for, which sites to ask, and how saved subtitles are cleaned.

![Subtitles screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/subtitles` |
| Opens from | The Settings home, the Libraries group page, the sidebar, and the settings search |
| Group | Libraries |
| Requires | The settings permission. The section has no own need, so the default rule applies |
| Main code | `app/frontend/src/routes/settings/subtitles/+page.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [SettingsCard](../../../components/organisms/settings-card/README.md), [Sheet](../../../components/organisms/sheet/README.md), [SaveBar](../../../components/organisms/save-bar/README.md), [EmptyState](../../../components/molecules/empty-state/README.md), [LoadError](../../../components/molecules/load-error/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-subtitles.json`, `subtitles.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You choose the languages HolyArrs looks for and the sites it asks. Each site can be tested, paused and removed.

- Default languages sets the wanted languages for movies and, separately, for shows.
- Subtitle sites lists every site as a card with its state, its priority and its own buttons.
- Translate subtitles lets your own translator make a subtitle when none is found.
- When to look, Inside the video, Clean up subtitles and Sync fix wait under a More options fold.

## Layout

The group name Libraries stands above the page heading Subtitles. Cards follow in one column.

- Default languages holds two switch rows, the language list with its Add a language button, and the fold Advanced: pass marks.
- The Subtitle sites section has its own heading and note, with an Add a Subtitle site button at the right.
- Each site card shows a state chip, a state line, a meta line and the buttons Test, Pause, Change and Remove.
- The translator card keeps its own Save and Test buttons, apart from the page's save bar.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the Libraries pages. From 1120px it stays fixed and can fold to icons.
- Field pairs and triples sit side by side above a 600px wide pane and stack below it. The sites heading stacks with its button.

## States

- Loading: two skeleton rows stand in while the settings, languages, translator and sites load.
- Empty: with no sites, a note reads "No Subtitle sites" and "Add one to find missing subtitles." next to an add button. An empty language list reads "No languages yet. Add one to get subtitles."
- Load failed: a LoadError with a retry button replaces the page. When only the sites failed, the error shows above the cards that did load.
- Offline: the frame shows a "Reconnecting…" pill. The loads fail into the LoadError, and live updates stop until the server returns.
- No permission: the section needs the settings permission. Without it the Settings layout shows the note "You can't change this" with a Back to Settings button.
- Kid account: a Kid may only ask for titles, so a Kid never has this permission. The Settings layout shows the blocked note.
- Part off: the server names this page as the Subtitles part. When that part is off, the frame hides the page behind the part-off screen.

## Rules

- The save bar saves the settings form. The translator card saves on its own and tests itself after a save.
- A site saves inside a Sheet and is tested at once after. Remove asks first in a danger dialog.
- Pause and Turn on save at once with a toast. A failing site rests, then retries, as the sites note says.
- Cleanup steps belong to one language. The All languages row covers every language without its own row.
- Clean every subtitle now queues a run. The other-app variant asks first.
- The address keeps no choice. Search links carry anchors such as `#sites-card`.

## Keyboard and screen reader

- Every site button names its site for screen readers, such as the pause and remove labels.
- The site form opens in a Sheet and puts the cursor in its first field.
- A test answer shows as a tag with its message, and a failure also shows red text under it.

## Change this page

The page file holds the cards, the sites section and the site Sheet. Its words live in `settings-subtitles.json` under `settings.subtitles`.

## More about this page

- The files subtitles sit beside are named on [Naming](../naming/README.md).
- Missing subtitles are listed on the Library's missing-subtitles page, owned by phase 011.
- The Subtitles part switch itself lives on [Features](../parts/README.md).
