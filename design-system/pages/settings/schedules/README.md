---
title: "Schedules"
description: "The Jobs page: every scheduled job, its rhythm, its last run and its next run."
route: "/settings/schedules"
---

# Schedules

Every scheduled job, grouped under headings, with its rhythm, last run, next run and Run now button.

![Schedules screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/schedules` |
| Opens from | Health rows that point at a job, the Maintenance page that embeds it, and the settings search. It has no menu row |
| Group | System, under the name Jobs |
| Requires | The settings permission. Run now needs manage library too, and Change needs settings |
| Main code | `app/frontend/src/routes/settings/schedules/+page.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [Button](../../../components/atoms/button/README.md), [LoadError](../../../components/molecules/load-error/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-schedules.json`, `health.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You see every job the app runs on a timer, and you start or retime the ones you may touch.

- Running now lists the jobs that are running or waiting their turn, with a pulsing dot.
- Each group card lists its jobs with a state dot, the name, a short about line, and three time columns.
- Run now starts a job at once, when you hold the manage library permission.
- Change opens an inline editor under the row, with a number box for the rhythm and its allowed range.
- The editor also turns automatic refresh and automatic rescan on or off, for those two jobs.
- A failed last run shows a red line with the error. A skipped run shows a muted line with the reason.
- The Stages section lists the always-running loops and links to Features for their controls.

## Layout

The group name System stands above the back link Jobs. Group headings stand over rounded cards.

- Each card opens with a column header row: Name, How often, Last run, Next run.
- A row shows a colored state dot, the job name in bold, and its about line under it.
- The time columns read like "Every 6 hours", "2 min ago" with the duration, and "in 6 h".
- Run now and Change sit at the row's end. A skip reason line with an info icon sits under the row.
- The inline editor opens under its row like an inset sheet, with Save and Cancel at its end.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the System pages. From 1120px it stays fixed and can fold to icons.
- Inside a card narrower than 640px the columns give way: name and buttons on top, the times on one line under them with their labels showing.
- On narrow cards the about line hides, and empty time cells drop out.

## States

- Loading: four skeleton rows stand in while the schedules load.
- Empty: the page names no empty state. The Running now section stays away when no job runs.
- Load failed: a LoadError with a retry button replaces the groups. With data already shown, it stands above them.
- Offline: the frame shows a "Reconnecting…" pill. The load fails into the LoadError, and the page polls again every 30 seconds.
- No permission: the section needs the settings permission. Without it the Settings layout shows the note "You can't change this" with a Back to Settings button.
- Kid account: a Kid may only ask for titles, so a Kid never has this permission. The Settings layout shows the blocked note.
- Part off: the server names this page as core. No part switch hides it, but a job whose part is off shows its state word in the Next run column.

## Rules

- Run now answers with a toast like "{label} started" or "{label} already queued", and watches the job until it ends.
- The end of a watched run tells itself: finished, nothing to do with the reason, or failed with the error.
- Save in the editor answers "{label} schedule saved" with the new rhythm as its body.
- The next run moves to now plus the new time. Escape closes the editor and returns focus to Change.
- Turning automatic refresh or rescan off shows a stale note under the row, and the editor holds the on or off switch.
- Safe mode shows a warning and most schedules wait for a normal start.
- A skip reason can be a link to the settings page that would change it.

## Keyboard and screen reader

- The state dot carries a screen-reader-only word, and its title names the state.
- Time cells use `time` elements with datetime set and the full date as title.
- The Change button carries `aria-expanded` and `aria-controls` pointing at its editor.
- The editor focuses its number box when it opens, and Escape closes it.
- Column headers are hidden from screen readers. Each cell keeps its own label word.

## Change this page

The page file holds the groups, the rows and the inline editor. The schedule helpers live in `app/frontend/src/lib/health/`. Words live in `settings-schedules.json` under `settings.schedules`.

## More about this page

- The part switches that stop jobs are on [Features](../parts/README.md).
- The search jobs follow the settings on [Searching](../search/README.md).
- Maintenance embeds this page inside its own tabs.
