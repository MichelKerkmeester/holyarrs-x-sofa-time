---
title: "My account"
description: "A short address that forwards to Settings > My account, keeping its query."
route: "/account"
---

# My account

`/account` draws no screen of its own. It forwards to Settings > My account and keeps the query, so old links keep working.

![My account screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/account` |
| Opens from | The account menu under your name in the side menu, and the More sheet on phones. |
| Module | Route `account`, one load function that redirects |
| Main code | [code/README.md](code/README.md) |
| Parts | None of its own. The target page draws its parts. |
| Pictures | [screenshots/README.md](screenshots/README.md), showing the target page |
| Words | None read here. The target page reads its own files. |

## What you can do

- Open your account page through the short address `/account`, which every menu and older link may use.
- Arrive with a query such as `?sso=finish` after linking single sign-on, and keep it on the way.

## Layout

No layout draws here. The load function answers a 307 redirect to `/settings/account` before the page renders, so the target page's layout is what you see.

## Window width

Does not apply here. The redirect happens before anything draws, so the frame widths of the target page decide what you see.

## States

- Loading: Does not happen here. The target page answers with its own loader.
- Empty: Does not happen here. The target page answers for itself.
- Load failed: Does not happen here. The target page shows its own error state.
- Offline: Does not happen here. The frame's Reconnecting… pill covers the wait on the target page.
- No permission: Every signed-in person may open `/account`. A signed-out visitor reaches sign-in first, then comes back here.
- Kid account: Does not happen here. The target page answers for a Kid.
- Part off: Does not happen. The core part owns this screen, and it stays on at all times.

## Rules

- The redirect keeps the whole query. A link that needs a `#` part points at `/settings/account` directly, because a load cannot read the part after `#`.
- The pictures in this folder show the target page, Settings > My account, not a screen of this address.

## Change this page

- The redirect sits in [+page.ts](code/+page.ts). The placeholder [+page.svelte](code/+page.svelte) holds one comment.

## More about this page

- [Desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png) show the target page in the other picture states.
