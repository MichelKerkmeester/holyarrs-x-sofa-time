---
title: "Sign in"
description: "Sign in page of the HolyArrs design system."
route: "/login"
---

# Sign in

One card on dark art signs a person in. On a new server the same card creates the first owner account.

![Sign in screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/login` |
| Opens from | The layout sends every signed-out visitor here, with the wanted address kept in `?next=`. |
| Module | `accounts`, the sign-in screens |
| Main code | [code/README.md](code/README.md) |
| Parts | `SigninRecent`, `SigninPerson`, `SigninLoginForm`, `SigninTiles`, `SigninCode`, `SigninWait`, `SetupBar` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `accounts.json`, `welcome.json` |

## What you can do

The card signs a person in with a password, a media server or a code. Its button reads "Sign in" (`accounts.signin.signIn`).

When people signed in on this device before, a list leads with their names. The heading asks "Who's signing in?" (`accounts.login.who`).

One person shows their face, a password field and the other ways. A second factor asks for the 6-digit code under "Two-step check" (`accounts.login.twoStep`).

On a new server the card creates the owner account. A step bar above it walks language, welcome and account.

## Layout

The page is bare. No side menu and no top bar. A backdrop and one glass panel hold a single card.

The panel shows a brand mark, then one view at a time: the recent list, one person, the form, the way tiles or a code.

Setup modes add a `SetupBar` step bar above the card and widen it.

## Window width

The card is `clamp(360px, 24vw, 440px)` wide. Setup cards are 740 pixels wide.

Below 601 pixels the card floats low over full-bleed art and rides above the on-screen keyboard.

From 1100 pixels a setup card takes a fixed size and centres its step. From 1600 pixels a zoom factor grows type and card together.

## States

- Loading: while the session is unknown, a skeleton block fills the card. A returning single sign-on adds "Finishing your sign-in…" (`accounts.login.finishing`).
- Empty: with no recent people on this device, the card shows the form or the way tiles at once.
- Load failed: no list loads here. A refused attempt shows a form error with `role="alert"`, and a 429 answer adds a countdown in seconds.
- Offline: the card stays. A failed attempt shows the server's answer as a form error under the fields.
- No permission: this page is the way in. Anyone may open it, signed in or not.
- Kid account: no branch reads Kid status. A kid signs in like anyone else, and the server applies the limits after.
- Part off: the Core part owns this screen and is never off, so the layout shows no part-off note here.

## Rules

`?next=` keeps the address to return to after sign-in. `?out=1` signs out in place and says the person was signed out (`accounts.login.signedOutNote`).

Too many failed tries answer 429. The card shows "Too many failed sign-ins. Wait a little and try again." (`accounts.login.tooMany`) with the wait in seconds.

A paused import shows a note that points to the Import a library page and its Scan button (`accounts.login.importPaused`).

`?setup=account&edit=1` opens the account editor, and `?sso=` carries a single sign-on return.

## Keyboard and screen reader

The heading stays for screen readers when one person's face leads the card.

Errors sit in `role="alert"` paragraphs. Status notes sit in `role="status"`.

A step change moves focus to the new heading, so keyboard and screen reader start there.

The password field has a show toggle named "Show password" (`accounts.signin.showPasswordLabel`).

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). Its words sit under `accounts.signin.*` and `accounts.login.*` in `accounts.json`.

The setup views come from `app/frontend/src/lib/accounts/` and `app/frontend/src/lib/setup/`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)
