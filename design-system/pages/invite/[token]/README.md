---
title: "Invite"
description: "The join page behind an invite link: pick a way to join, then name and password."
route: "/invite/[token]"
---

# Invite

Invite is the page behind an invite link. It stands outside the signed-in frame, like the sign-in page, and lets a new member join.

![Invite screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/invite/[token]` |
| Opens from | The link the owner sends. No menu row points here. |
| Module | Route `invite/[token]`, with parts from `#lib/accounts` |
| Main code | [code/README.md](code/README.md) |
| Parts | `BrandMark`, `Words`, `Button`, `IconButton`, `SigninBackdrop`, `SigninPortals` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `accounts.json` |

## What you can do

- Read who the invite is for: a Member, an Admin, or a Kid up to a top rating.
- Join with a name and password, or with one of the outside ways the owner turned on.
- Join with Plex alone when the invite shares a Plex server's libraries.
- See a clear line when the link is used up, and a way to the sign-in page.

## Layout

The page wears the sign-in frame: a full-bleed wallpaper, an edge frame, and one glass card in the middle. The brand mark and the word HolyArrs sit above the heading "Join HolyArrs".

A lead line names the role the invite carries. Below it, tiles for the outside ways stand above the name and password form, with an "or" line between.

The form asks for a name, a password with its minimum length, and the same password again. One button submits: "Join and sign in".

A note under the form says when the join also makes a media server account with the same name and password.

## Window width

The card holds a width between 360 and 440 pixels and stays centered. The edge frame grows with the window, from 14 pixels to 32.

Under 600 pixels the card floats at the bottom of the screen and takes the full width, up to 440 pixels.

On very large screens the whole card zooms, to 1.08 and then 1.2.

This page stands outside the shell. The frame's 768 and 1120 switches do not apply here.

## States

- Loading: While the invite read is away, a plain skeleton block shows in the card, three hundred pixels tall.
- Empty: Does not happen. An invite is either valid, used up, or still loading.
- Load failed: A used-up link shows "This invite is used up or has ended" and a Go to sign in link. Other failures show the server's message.
- Offline: No Reconnecting… pill shows here, because the page stands outside the shell. A failed read shows its error line in the card.
- No permission: No gate exists. Anyone with the link may open the page, signed in or signed out.
- Kid account: The invite itself can be for a Kid. The lead line then reads "Invited as a Kid · up to {max}" with the top rating.
- Part off: Not possible. Invite answers to the core part, which is always on.

## Rules

- The page reads `/auth/invites/<token>` on mount, and `/auth/state` for the ways that are on.
- A 404 or 410 answer means the link is used up. Any other failure is worth a retry.
- A signed-in visitor sees their name, a Go home button, and a Sign out and join link.
- The password must reach the minimum length the server sends, and both password fields must match.
- A Plex join opens a Plex window and polls every two seconds, for up to nine minutes.
- An outside account that already has a user keeps the invite unused, and the page offers sign-in instead.
- Discreet sign-in (Settings > Appearance) also covers invites: no artwork, no logo.

## Keyboard and screen reader

- The heading "Join HolyArrs" is the page's h1. Errors carry `role="alert"`, so they are announced.
- The password field names its minimum length for screen readers, next to the show-password toggle.
- The Plex wait is a polite live region with a Cancel button.
- On touch screens the text links keep a 44-pixel tap target.

## Change this page

- The page source is [+page.svelte](code/+page.svelte). It shares the sign-in page's styles through `routes/login/discreet.css`.
- The ways, the Plex window and the tiles live in `#lib/accounts`.

## More about this page

- The card also has [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png) pictures.
