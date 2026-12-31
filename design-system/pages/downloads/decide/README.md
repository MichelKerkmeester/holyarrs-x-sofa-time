---
title: "Decide"
description: "A short-lived route that sends old decision links to the Downloads rows."
route: "/downloads/decide"
---

# Decide

Decide holds no screen of its own. Open it and you land on the Downloads page, on the Problems tab with the rows that wait for a decision.

![Decide screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/downloads/decide` |
| Opens from | The alerts panel, when decisions wait. Old links and bookmarks land here too. |
| Module | Route `downloads/decide`, one small page |
| Main code | [code/README.md](code/README.md) |
| Parts | None. The page renders only its document title. |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `downloads.json` |

## What you can do

- Follow an old decision link and land on the right tab of Downloads.
- Arrive with the back button intact, because the redirect replaces this address.

## Layout

The page draws no content. It sets the document title "Downloads · HolyArrs" and, on mount, replaces this address with `/downloads?show=problems.decide`.

The pictures show the Downloads page in its empty state, with "No downloads yet" and no tabs.

The capture took them before the target page read its rows. With rows present, the target shows the Problems tab and its decision sub-tab. A row's sheet holds the choices.

## Window width

Nothing here answers to width. The page draws nothing, and the target page keeps its own widths.

## States

- Loading: Does not happen. No data is read here. The redirect runs as soon as the page mounts.
- Empty: Does not happen. The target page holds its own empty state.
- Load failed: Does not happen. No read can fail here. The target page shows its own LoadError.
- Offline: The redirect still works, because it needs no network. The frame shows its Reconnecting… pill as on every page.
- No permission: The route needs `manage_library`. Without it the layout sends you to Home before the redirect runs. A signed-out visitor goes to sign-in first.
- Kid account: No Kid rule exists here. The `manage_library` guard in the layout decides.
- Part off: The screen belongs to the Media part. When movies, shows and music are all off, the frame shows "This part is off" instead of sending you on.

## Rules

- The redirect uses `replaceState`, so this address leaves no step in the browser history.
- The target reads `show=problems.decide`: the Problems tab with its decision sub-tab.
- The Downloads menu row stays current on this address, because it names `/downloads/decide` as an alias.

## Keyboard and screen reader

- Nothing here takes focus. After the change, focus lands on the main area of the target page.

## Change this page

- The whole page is [+page.svelte](code/+page.svelte), thirteen lines with one redirect.

## More about this page

- This route draws nothing of its own, so its pictures show the page you land on: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).
