---
title: "Search"
description: "The Searching page: nightly search, fake release checks, season packs and music."
route: "/settings/search"
---

# Search

How HolyArrs searches: the nightly run, the checks that turn fakes down, season packs and music.

![Search screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/search` |
| Opens from | The Settings home, the Media Quality group page, the sidebar, and the settings search |
| Group | Media Quality, under the name Searching |
| Requires | The settings permission. The section has no own need, so the default rule applies |
| Main code | `app/frontend/src/routes/settings/search/+page.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [SettingsCard](../../../components/organisms/settings-card/README.md), [Field](../../../components/atoms/field/README.md), [SaveBar](../../../components/organisms/save-bar/README.md), [LoadError](../../../components/molecules/load-error/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-search.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You decide when and how HolyArrs searches, and which releases it refuses before they download.

- Check feeds now and Find a better copy for all start a run at once, from the header.
- Nightly search sets how many titles are searched each night, and whether episodes and better copies are included.
- Early and fake Releases turns down releases posted early, fakes by size, and wrong audio.
- Season packs chooses when a pack is taken and whether it beats single episodes.
- Music sets album searches, whole discographies and how many tracks an album may lack.
- Followed release groups lists the groups whose new releases show up in History.

## Layout

The group name Media Quality stands above the back link Searching, with the two run buttons at the right.

- Four cards follow in one column: Nightly search, Early and fake Releases, Season packs and Music.
- Each card ends with an Advanced fold, named like "Advanced: feed timing".
- Switch rows carry a bold label with a hint under it. Number boxes stay narrow.
- The Followed release groups card comes after the form, then the save bar floats at the bottom.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the Media Quality pages. From 1120px it stays fixed and can fold to icons.
- Card bodies place two fields side by side once the pane is 700px wide. Below that they stack in one column.
- Controls are 36px tall, and 44px on touch screens.

## States

- Loading: three skeleton rows stand in while the search settings load.
- Empty: the page names no empty state. The form shows the saved values, or the defaults on a fresh install.
- Load failed: a LoadError with a retry button replaces the whole form.
- Offline: the frame shows a "Reconnecting…" pill. The load fails into the LoadError.
- No permission: the section needs the settings permission. Without it the Settings layout shows the note "You can't change this" with a Back to Settings button.
- Kid account: a Kid may only ask for titles, so a Kid never has this permission. The Settings layout shows the blocked note.
- Part off: the server names this page as media. When Movies, TV shows and Music are all off, the frame hides the page behind the part-off screen.

## Rules

- The save bar appears when any value differs from the load. Discard restores the loaded values.
- Feed minutes must be 10 to 120, or 0 for off. A wrong value shows "Use 10 to 120, or 0 for off" and saves nothing.
- Titles to search each night takes 0 to 500. 0 turns the nightly search off.
- A run button disables both buttons while it works and shows busy. A failure toast reads "Couldn't start search".
- Save answers with the toast "Search settings saved". An error shows inline above the save bar.
- The address keeps no choice. Search links carry anchors such as `#nightly`.

## Keyboard and screen reader

- The form is labelled "Search settings" and the save bar sends it by its id.
- Each switch row is a labelled checkbox that shows as a switch, with its hint as description.
- A run button shows `aria-busy` while its search is being sent.

## Change this page

The page file holds the form and the run buttons. The followed groups card comes from `app/frontend/src/lib/sources/`. Words live in `settings-search.json` under `settings.search`.

## More about this page

- The Indexers that are searched are set on [Indexers](../sources/README.md).
- The quality each search asks for is set on [Quality Rules](../pick-rules/README.md).
- The jobs that run the searches are listed on [Jobs](../schedules/README.md).
