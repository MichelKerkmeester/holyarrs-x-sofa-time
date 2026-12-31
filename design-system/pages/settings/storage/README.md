---
title: "Storage"
description: "The Storage page: what the HolyArrs folder holds, what you can limit and what you can clear."
route: "/settings/storage"
---

# Storage

What the HolyArrs folder takes on disk: a donut chart, a card per part, and the limits and clears.

![Storage screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/storage` |
| Opens from | The Settings home, the System group page, the sidebar, and the Maintenance page that embeds it |
| Group | System, under the name Storage |
| Requires | The owner permission. Only the owner may open this page |
| Main code | `app/frontend/src/routes/settings/storage/+page.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [Button](../../../components/atoms/button/README.md), [LoadError](../../../components/molecules/load-error/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-storage.json`, `settings-this-app.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You see what each part of the app keeps on disk, and you limit or clear the parts that are only copies.

- What is using space draws a donut of the whole folder, with a legend of parts, their share and their size.
- Each part card names the part, its size, an about line and its item count.
- Details from outside services and Pictures take a Limit select. History takes a keep time for routine work.
- Clearable parts offer a Clear select, from the last day to everything, and a Clear button.
- Free space inside the database offers a Shrink database button, with the reclaimable size in its heading.
- Your library data is never cleared here.

## Layout

The group name System stands above the back link Storage, with the subtitle line under it.

- The first card holds the donut on the left and the legend on the right, then a free disk line.
- The donut writes the total in its center, with the words "in all" under it.
- Each legend row has a color square, the part name, its percent and its size in bold.
- A part card opens with a color dot, the part name and its size at the right.
- The controls sit under the about line: a labelled select, and for clearable parts a second select with the Clear button.
- The last card is Free space inside the database, with its size at the right and the Shrink database button.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the System pages. From 1120px it stays fixed and can fold to icons.
- The donut and the legend sit side by side while the pane is wide, and wrap under each other when narrow.
- Under 520px the donut shrinks to 148px and centers, and the controls stack in one column with full-width selects.

## States

- Loading: two skeleton rows stand in while the storage report loads.
- Empty: the page names no empty state. A part with nothing shows 0 B, and its Clear button stays disabled.
- Load failed: a LoadError with a retry button replaces the cards. With data already shown, it stands above them.
- Offline: the frame shows a "Reconnecting…" pill. The load fails into the LoadError.
- No permission: the section needs the owner permission. Without it the Settings layout shows the note "You can't change this" with a Back to Settings button.
- Kid account: a Kid may only ask for titles, so a Kid never has this permission. The Settings layout shows the blocked note.
- Part off: the server names this page as core. No part switch can hide it.

## Rules

- A Limit or keep select saves at once and answers with the toast "Limit saved". A failure reloads the report.
- Clear asks first with a danger confirm that names the part and the chosen range.
- A clear answers with the toast "Cleared {n} items", and the report reloads.
- Cleared parts are only copies. They build up again as you use HolyArrs.
- Shrink database stays disabled under 1 MB reclaimable. A full disk answers with a note to free space first.
- Shrinking pauses saves for a moment, so the card asks you to pick a quiet time.

## Keyboard and screen reader

- The donut is one image whose label names the total, like "Chart of what the HolyArrs folder holds, 6.3 MB in all".
- The legend rows carry the same numbers as text, so the chart is never the only way to read them.
- The Clear button shows `aria-busy` while it runs and disables while anything is busy.
- The confirm question takes focus and keeps it until answered.

## Change this page

The page file holds the chart, the part cards and the clear loop. The chart helpers live in `app/frontend/src/lib/storage/`. Words live in `settings-storage.json` under `settings.storage`.

## More about this page

- The keep times for History are also set on [General](../this-app/README.md).
- Saved copies of HolyArrs are managed on [Backups](../backups/README.md).
- The whole app controls are on [Features](../parts/README.md).
