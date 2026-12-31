---
title: "Logs"
description: "Logs page of the HolyArrs design system."
route: "/settings/logs"
---

# Logs

This address no longer draws a page. It forwards to the Logs tab of the Status page and keeps a search word.

![Logs screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/logs` |
| Opens from | Old links and bookmarks, and the Settings search, which points at Status › Logs. |
| Group | None. Logs left the Settings map and now lives on the Status page. |
| Requires | No permission of its own. The Status page keeps its own guard. |
| Page folder | `pages/settings/logs` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Open an old `/settings/logs` link and land on Status › Logs.
- Keep a `?q=` search word through the forward.

## Layout

Nothing is drawn here. The page file holds only a comment, and the load function answers a redirect.

The redirect is a 307 to `/health?tab=logs`, with the `?q=` word carried over when one was given.

## Window width

No screen is drawn, so no window width changes anything on this address.

## States

- Loading: no page loads. The redirect answers while the address is opened.
- Empty: there is no empty state here. The Status page's Logs tab keeps its own.
- Load failed: there is no load to fail. The redirect reads no data.
- Offline: the redirect still answers, because it reads nothing. The Status page then shows its own state.
- No permission: the redirect answers for anyone. The Status page decides who may read the Logs tab.
- Kid account: the same redirect answers. The Status page keeps its own guard for a Kid.
- Part off: this address belongs to core, so a switched-off part never covers it.

## Rules

- The forward is a 307, so old links and bookmarks keep working.
- A `?q=` search word is carried into the Status page's Logs tab.
- The Settings search still finds Logs and points at Status › Logs, outside Settings.

## Keyboard and screen reader

- Nothing is drawn, so this address adds no keys and no announcements.

## Change this page

The redirect lives in `app/frontend/src/routes/settings/logs/+page.ts`. The page file `+page.svelte` holds only a comment. The log words in `settings-logs.json` belong to the Status page's Logs tab.

## More about this page

- [Status page](../../health/README.md) holds the Logs tab this address forwards to.
- [Maintenance](../health/README.md) is the Settings page that embeds the timed jobs.
