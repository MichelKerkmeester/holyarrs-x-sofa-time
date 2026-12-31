---
title: "Source"
description: "The health page of one Indexer: state, charts over time and recent calls."
route: "/settings/sources/[id]"
---

# Source

The health of one Indexer: its state, five number tiles, two bar charts and a table of recent calls.

![Source screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/sources/[id]` |
| Opens from | The name link and the Health button on each card of [Indexers](../README.md) |
| Group | Downloads, under the name Indexers |
| Requires | The settings permission. The section has no own need, so the default rule applies |
| Main code | `app/frontend/src/routes/settings/sources/[id]/+page.svelte` |
| Parts | [PageHeader](../../../../components/molecules/page-header/README.md), [SettingsCard](../../../../components/organisms/settings-card/README.md), [LoadError](../../../../components/molecules/load-error/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-source-detail.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You read how one Indexer is doing. The page loads its stats for a chosen number of days.

- The header names the Indexer, with a subtitle of its kind, protocol, priority and uses.
- A state chip shows its health word. A paused Indexer also gets a Try now button.
- Five tiles give the state, the last answer, the last result, the response time today and the totals.
- The Over time card charts calls, failures and picks per day, with a select for 7, 14, 30 or 90 days.
- A second chart gives the average response time per day.
- The Recent calls card lists the latest calls with their kind, result and time.

## Layout

The group name Downloads stands above the Indexer name, with the state chip at the right.

- A back link returns to Indexers. The subtitle line reads like "Torznab · Torrent · priority 25".
- The five tiles sit in one row that wraps on narrow panes.
- The Over time card holds a legend, the bar chart and the days select at its top right.
- Bars are green for answered calls, red for failures, with a dot for picks. Days run in UTC.
- The Response time heading starts a shorter chart under the first one.
- Recent calls is a table with the columns When, What, Result and Time.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the Downloads pages. From 1120px it stays fixed and can fold to icons.
- The tiles grid fits as many 170px tiles as the pane allows, so five tiles wrap to fewer columns on a phone.
- The calls table scrolls sideways inside its card when the pane is too narrow.

## States

- Loading: two skeleton rows stand in while the stats load.
- Empty: the charts read "No calls in this period" and "No answers yet". Recent calls reads "No calls yet. Test it from Indexers."
- Load failed: a LoadError with a retry button replaces the page. With data already shown, it stands above the tiles.
- Offline: the frame shows a "Reconnecting…" pill. The load fails into the LoadError.
- No permission: the section needs the settings permission. Without it the Settings layout shows the note "You can't change this" with a Back to Settings button.
- Kid account: a Kid may only ask for titles, so a Kid never has this permission. The Settings layout shows the blocked note.
- Part off: the server names this page as core. No part switch hides it, and the page reads no part itself.

## Rules

- The days select reloads the stats for 7, 14, 30 or 90 days. 14 days is the start value.
- Live events for this Indexer reload the page, unless a test is running.
- Try now and a test that wants a sign-in open the same sign-in sheet as the list page.
- A failed call names its kind, such as Down, Rate limited or Login refused.
- Changing the Indexer happens on the list page, not here.

## Keyboard and screen reader

- Each chart is one image with a label that sums up what it shows. Each day also carries a title with its numbers.
- The calls table sits in a labelled scroll region that takes focus, so keyboard users can scroll it.
- The days select has a screen-reader-only label "Days shown".

## Change this page

The page file holds the tiles, the charts and the calls table. The chart helpers live in `app/frontend/src/lib/sources/`. Words live in `settings-source-detail.json` under `settings.sourceDetail`.

## More about this page

- The list of all Indexers is on [Indexers](../README.md).
- The part switch that stops searching is on [Features](../../parts/README.md).
