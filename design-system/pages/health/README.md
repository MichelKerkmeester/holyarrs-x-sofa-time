---
title: "Health"
description: "The Status screen: parts, checks, jobs, logs, updates, support and about, in tabs."
route: "/health"
---

# Health

The Health route opens the Status screen. It shows the parts and checks of the server, and what needs attention.

![Health screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/health` |
| Opens from | The Status row in the System group, for people with `manage_library`. The account menu's Support HolyArrs row opens the Support tab. |
| Module | Route `health`, with parts from `#lib/health` and `#lib/updates` |
| Main code | [code/README.md](code/README.md) |
| Parts | `PageHeader`, `PageLoader`, `LoadError`, `HealthSections`, `Updates` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `health.json`, `frame.json`, `ui.json` |

## What you can do

- See the state of every part, with a big check mark when nothing needs attention.
- Read the checks that need attention, each with the reason it gives.
- Open the Jobs tab for every scheduled job, its last run and its next run.
- Open the Logs tab with the `users` permission, and the Updates, Support and About tabs.
- Run the checks again or run a job now, with the `settings` permission.

## Layout

A PageHeader titled "Status" stands at the top. Under it a tab row switches between Status, Jobs, Logs, Updates, Support and About.

The Status tab lists the parts and their checks under group headings. Each row shows its state, and a check that needs attention shows its reason.

The page reads its data in one batch. A read that fails names what failed in an inline notice, and the rest still shows.

## Window width

The content holds a maximum width of 1120 pixels and stays centered.

The usual shell widths apply, 768 and 1120 pixels. On phones the page heading drops to 30 pixels.

From 768 pixels up the main area keeps a little extra room at the bottom. On phones the layout keeps room for the tab bar.

## States

- Loading: A PageLoader shows with the words "Loading Status" (`health.page.loading`) while the first batch of reads is away.
- Empty: With no source or downloader added, the page says there is nothing to check yet and offers Add a source.
- Load failed: A full LoadError block shows when the first batch fails completely. A single failed read leaves an inline notice that names what failed, and the rest stays.
- Offline: The shell pill reads Reconnecting… while the live stream is away. The page reads again on live health and job events, and polls every 60 seconds while it is visible.
- No permission: The page needs `manage_library`. Without it the layout sends you to Home. Signed-out visitors reach sign-in before anything else.
- Kid account: No Kid rule exists in the page itself. The `manage_library` guard in the layout decides, and it sends anyone without it to Home.
- Part off: Does not happen here. Health belongs to the core part, and the frame never hides it.

## Rules

- The tabs live in the address as `?tab=jobs`, `?tab=logs`, `?tab=updates`, `?tab=support` and `?tab=about`. With no tab, the Status tab shows.
- The Logs tab shows only with the `users` permission. The check and run buttons show only with `settings`.
- Live health and job events re-read the page, at most once every 400 ms.
- A read that answers 403 leaves its kind out of the page. Other failures name what failed.
- The Support tab offers a support bundle. It is a zip with the log, with passwords and keys removed.

## Keyboard and screen reader

- The tab row is a tablist. Each tab is a button, and the arrow keys move between tabs.
- Each tab panel is a tabpanel. Focus stays on the picked tab after a switch.
- The usual shell keys work here too. Ctrl K or / still opens Search.

## Change this page

- The page source is [+page.svelte](code/+page.svelte). The tab sections and their rows live in `#lib/health`.
- The Updates tab comes from `#lib/updates`, next to the health parts.

## More about this page

- Status in three more states: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).
