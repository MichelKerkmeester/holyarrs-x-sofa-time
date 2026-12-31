---
title: "Sources"
description: "The Indexers list: add, test, pause and remove the sites HolyArrs searches."
route: "/settings/sources"
---

# Sources

The list of Indexers, with a card per site, an add form in a sheet, and the search limits.

![Sources screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/sources` |
| Opens from | The Settings home, the Downloads group page, the sidebar, the settings search, and Add-ons with a `?add=` address |
| Group | Downloads, under the name Indexers |
| Requires | The settings permission. The section has no own need, so the default rule applies |
| Main code | `app/frontend/src/routes/settings/sources/+page.svelte` and `+layout.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [SettingsCard](../../../components/organisms/settings-card/README.md), [Field](../../../components/atoms/field/README.md), [Sheet](../../../components/organisms/sheet/README.md), [EmptyState](../../../components/molecules/empty-state/README.md), [LoadError](../../../components/molecules/load-error/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-sources.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You manage the sites HolyArrs searches for downloads. Each Indexer is a card with its state and its buttons.

- Add an Indexer opens a sheet form for a built-in site, a Torznab or Newznab feed, or an RSS feed.
- Each card offers Test, Pause or Resume, Health, Change and Remove. A paused Indexer also offers Try now.
- The Prowlarr or Jackett card links the Indexers you already set up there.
- The Test search card tries every Indexer with one title you type.
- The Limits card sets the minimum age, the retention and the maximum size for Usenet posts.

## Layout

The group name Downloads stands above the back link Indexers, with the status pill and the Add an Indexer button.

- A lead line reads "Priority 1 goes first. One that fails is skipped for up to six hours."
- The layout above the page shows a warning notice for each open status item that points here.
- Each Indexer card shows its name as a link, chips such as Built-in or via Prowlarr, and a test result tag.
- A facts row gives Type, Priority, Speed and Picks. A note line gives the health text.
- The buttons sit at the end of the card and wrap onto new lines when space runs out.
- The Prowlarr or Jackett card, the Test search card and the Limits card follow the list.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the Downloads pages. From 1120px it stays fixed and can fold to icons.
- Card bodies place two fields side by side once the pane is 700px wide. Below that they stack in one column.
- The add form opens as a large centered sheet. Its fields stack in one column on a phone.

## States

- Loading: one skeleton row stands in while the list, the limits and the downloaders load.
- Empty: a "No Indexers" note offers an Add an Indexer button and a link to browse built-in sites in Add-ons.
- Load failed: a LoadError with a retry button replaces the list. With data already shown, it stands above the list.
- Offline: the frame shows a "Reconnecting…" pill. The loads fail into the LoadError.
- No permission: the section needs the settings permission. Without it the Settings layout shows the note "You can't change this" with a Back to Settings button.
- Kid account: a Kid may only ask for titles, so a Kid never has this permission. The Settings layout shows the blocked note.
- Part off: the server names this page as core, so the frame never hides it. The page reads the sources part itself and shows a "Searching is off" note when the list is empty.

## Rules

- Priority runs 1 to 50. The lowest number goes first and wins ties.
- The kind of feed is chosen once. A built-in site keeps its kind after creation.
- Save tests the Indexer again right after, so its state never rests on an old test. A toast reads "{name} saved".
- Remove asks "Remove {name}? Its Releases and history go too." and needs a danger confirm.
- A test that wants a sign-in opens a sheet for the picture words or the two-step code.
- The Limits card saves on its own, with its own Save and Cancel buttons once a value changed.
- An address `?add=own` opens an empty form. `?add=` with a site id opens the form filled in.
- Live events update a card's health without a reload.

## Keyboard and screen reader

- The sheet form focuses its first field when it opens.
- Each card carries screen-reader-only text with its address, priority, key state, proxy and tags.
- The Remove button is labelled "Remove {name}". The Test button shows busy while it runs.
- A healthy state hides its word from sight but keeps it for screen readers.

## Change this page

The page file holds the list, the sheet form and the limits card. The source helpers live in `app/frontend/src/lib/sources/`. Words live in `settings-sources.json` under `settings.sources`.

## More about this page

- The health and history of one Indexer sit on [its own page](./[id]/README.md).
- The part switch that stops searching is on [Features](../parts/README.md).
- The downloaders that receive the picks are set on [Downloaders](../downloaders/README.md).
