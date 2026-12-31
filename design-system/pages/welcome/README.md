---
title: "Welcome"
description: "Welcome page of the HolyArrs design system."
route: "/welcome"
---

# Welcome

The first-run wizard sets up a new server step by step. A later visit changes only the parts and returns Home.

![Welcome screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/welcome` |
| Opens from | The first-run address `/welcome?first=1`. The layout sends a new owner here, and the Finish setup pill links here. |
| Module | `setup`, the first-run wizard |
| Main code | [code/README.md](code/README.md) |
| Parts | `SetupBar`, `PartTiles`, `LinkServers`, `FolderParts`, `DownloadsForm`, `BringApps`, `PageLoader` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `welcome.json` |

## What you can do

With `?first=1` the wizard walks the steps: parts, media server, folders, sources, downloads, subtitles when on, access and done.

The parts step chooses "Bring my apps" (`welcome.bringMyApps`) or "Start fresh" (`welcome.choose.fresh`). Each later step connects one thing.

The done step lists what is left, with "Open Home" (`welcome.openHome`) and "Invite family" (`welcome.inviteFamily`).

Without `first=1` the page shows only the part tiles and a Continue button (`welcome.continue`). It saves the parts and returns Home.

## Layout

With `first=1` the page is bare: a backdrop, a glass sheet and a `SetupBar` step bar on top.

The sheet holds one step at a time. Each step has a heading, a lead line and its own form or tiles.

Without `first=1` the page renders inside the shell, with the part tiles and one Continue button.

## Window width

The sheet is `min(680px, 100% - 32px)` wide. Over art it is 672 pixels.

Below 521 pixels phone rules shrink the padding so the short steps fit without scrolling. Touch targets grow to 44 pixels.

The choose cards drop to one column below 641 pixels. From 1100 pixels one fixed setup card holds the step.

## States

- Loading: `PageLoader` shows "Loading folders" (`welcome.loadingFolders`) while the folder and server lists read.
- Empty: a step with nothing to choose says so, like "Everything is already set up." (`welcome.choose.allSet`) on the apps step.
- Load failed: a failed step shows a form error with `role="alert"`, often "Couldn't finish setup. Try again." (`welcome.couldnTFinishSetup`).
- Offline: the sheet keeps its step. A failed save shows the error note and stays put.
- No permission: the page shows a notice instead of the steps when the person may not finish setup (`welcome.onlyTheOwnerOr`).
- Kid account: no branch reads Kid status. The wizard is for the owner and the admins.
- Part off: the Core part owns this screen and is never off.

## Rules

The step lives in the address as `?first=1&step=`, so a reload keeps it. A reload never lands past the first required step that is not finished.

Each step adds one history entry, so Back and Forward walk the steps.

Once the wizard is done in this tab, Back or a reload on a step goes Home instead.

A running import shows "Your import is still running. You can keep going." (`welcome.importRunning`).

"Finish setup later" (`welcome.skipSetup`) skips the rest while setup is open.

The notice shows without the users permission, and on the first run without Settings access.

## Keyboard and screen reader

Each step change focuses the step heading and announces it in a polite live region.

The step bar names every step, and each step button says "Go to {step}" (`welcome.bar.goTo`).

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). Its words sit under `welcome.*` in `welcome.json`.

The step parts come from `app/frontend/src/lib/setup/`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)
