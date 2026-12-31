---
title: "Groups"
description: "A short-lived route that sends old followed-groups links to the History feed tab."
route: "/downloads/groups"
---

# Groups

Groups holds no screen of its own. Open it and you land on the History page, on the tab for the groups you follow.

![Groups screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/downloads/groups` |
| Opens from | Nowhere in the app. Old links and bookmarks land here. |
| Module | Route `downloads/groups`, one small page |
| Main code | [code/README.md](code/README.md) |
| Parts | None. The page renders only its document title. |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `sources.json`, `downloads.json` |

## What you can do

- Follow an old followed-groups link and land on the feed tab of History.
- The back button skips this address, because the redirect replaces it.

## Layout

The page draws no content. It sets the document title "Followed groups" and, on mount, replaces this address with `/downloads/history?tab=groups`.

The target tab shows new releases from the release groups you follow. The list of those groups lives in Settings under Searching.

## Window width

No width rule lives here. The History page answers for its own widths.

## States

- Loading: Does not happen. No data is read here. The redirect fires on mount, before anything draws.
- Empty: Does not happen here. The target tab has its own empty lines for a feed without releases.
- Load failed: Does not happen. No read can fail here, because the page reads nothing.
- Offline: The send-on needs no network, so it works offline too. The shell still shows its Reconnecting… pill while the stream is away.
- No permission: The route needs `settings`. Without it the layout turns you away to Home before any redirect. A signed-out visitor lands on sign-in first.
- Kid account: No Kid rule exists here. The `settings` guard in the layout decides.
- Part off: Does not apply. The core part owns the route, so no part switch can hide it.

## Rules

- `replaceState` sends you on, so this address leaves no history entry.
- The target reads `?tab=groups`. With no followed group, the History tab shows instead, because the feed tab needs one.
- The feed tab itself shows only while at least one release group is followed.

## Keyboard and screen reader

- Nothing here takes focus. Focus moves to the target page's main area after the change.

## Change this page

- All of it sits in [+page.svelte](code/+page.svelte), thirteen lines around one redirect.

## More about this page

- The pictures show the History page you land on, not this route: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).
