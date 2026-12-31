---
title: "Parts"
description: "The Features page: turn parts on or off, and pause or restart background work and links."
route: "/settings/parts"
---

# Parts

The switches for the parts of the app, plus the controls for background work and linked apps.

![Parts screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/parts` |
| Opens from | The Settings home, the System group page, the sidebar, the settings search, and the Open Parts buttons on other pages |
| Group | System, under the name Features |
| Requires | The users permission. An admin has it, a member does not |
| Main code | `app/frontend/src/routes/settings/parts/+page.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [SettingsCard](../../../components/organisms/settings-card/README.md), [Button](../../../components/atoms/button/README.md), [LoadError](../../../components/molecules/load-error/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-parts.json`, `mediafiles.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You turn the parts of the app on or off, and you restart what is stuck. Nothing is deleted.

- Turn features on or off lists Movies, TV shows, Music, Subtitles, Requests and Indexers, each with a When off line.
- Each part row offers Restart and Turn off, or Turn on when it is off.
- Background work lists the always-running stages, with Pause or Resume and Restart for the ones that can pause.
- Linked apps lists the connections, with a button to test or reconnect one.
- A control that needs a second step shows a confirm card with a Yes and a Cancel button.
- Controls used, under More options, lists the last control actions. The whole app link opens Restart & Shut Down.

## Layout

The group name System stands above the back link Features. Cards follow in one column.

- Each part row shows the part name in bold, a state chip when it is not running, and muted lines under it.
- The muted lines say what stops when off, what the part needs, and any reason the server gives.
- The buttons sit at the row's end and share one width, so their edges line up.
- A safe mode warning stands above the cards, with a link to Restart & Shut Down.
- The confirm card is framed in red and takes focus when it appears.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the System pages. From 1120px it stays fixed and can fold to icons.
- Under 600px a row stacks its buttons under the text. Background work rows stay on one line, name left and buttons right.
- Buttons in a list keep a minimum width of 96px so their edges line up.

## States

- Loading: three skeleton rows stand in while the parts, the health states and the events load.
- Empty: the cards say "Nothing running", "No linked apps yet" and "Nothing used yet" when their lists are empty.
- Load failed: a LoadError with a retry button replaces the cards. With data already shown, it stands above them.
- Offline: the frame shows a "Reconnecting…" pill. The load fails into the LoadError, and the page polls again every 15 seconds.
- No permission: without the users permission the page shows only the warning "Owner and admins only". The Settings layout hides the menu row.
- Kid account: a Kid may only ask for titles, so a Kid never has the users permission and sees the same warning.
- Part off: the server names this page as core. No part switch can hide it, because this page holds the switches.

## Rules

- A part that is off hides its screens and stops its work, but its data is kept.
- Each control answers with a toast in the server's words, like "{name} turned off" or "{name} restarted".
- A control that asks first shows a confirm card titled "{label}?" with a destructive Yes button. It expires in 60 seconds.
- The Yes button takes focus when the card appears, and Cancel closes it.
- Safe mode refuses the feature switches and the background work controls until a normal start.
- The page reloads itself every 15 seconds while it is visible, and on health events.
- A failed control answers with a fail toast that names the action and the reason.

## Keyboard and screen reader

- The confirm card is an alertdialog, labelled by its heading and described by its text.
- Every button carries an aria-label that names the part or stage, like "Turn {name} off".
- Buttons show `aria-busy` and disable while their control runs.
- Event times use a `time` element with its datetime set.

## Change this page

The page file holds the rows and the confirm card. The part words come from `app/frontend/src/lib/mediafiles/` and the health words from `app/frontend/src/lib/health/`. Words live in `settings-parts.json` under `settings.parts`.

## More about this page

- What each part hides is named on the pages it owns, like [Indexers](../sources/README.md) and [Requests](../requests/README.md).
- Restart and safe mode live on [Restart & Shut Down](../danger/README.md).
- The people who may use this page are managed on [People](../users/README.md).
