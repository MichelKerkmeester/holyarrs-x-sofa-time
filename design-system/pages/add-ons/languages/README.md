---
title: "Languages"
description: "Every language HolyArrs can be read in, each with its own Download or Remove, as a tab of Add-ons."
route: "/add-ons/languages"
---

# Languages

Languages is the Add-ons tab for the languages HolyArrs can be read in. The owner downloads a language pack or removes one.

![Languages screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/add-ons/languages` |
| Opens from | The Languages tab of Add-ons, for the owner. It is not a row of the side menu. |
| Module | Route `add-ons/languages`, with `LanguagesSection` from `#lib/plugins` |
| Main code | [code/README.md](code/README.md) |
| Parts | `AddOnsTabs`, `LanguagesSection`, `AddOnHub`, `AddSheet`, `EmptyState`, `LoadError`, `Menu` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `plugins.json`, `accounts.json`, `downloads.json` |

## What you can do

- Read every language with its flag, native name, country, download count and size.
- Download a language pack, remove one, or retry one that failed.
- Pick the language you read the app in, from the Your language row.
- Sort the list by name, country, downloads or size, and search it.

## Layout

The Add-ons tabs stand on top. Under them the Your language row shows the installed languages as small flag buttons, with a menu for the rest.

The list draws one row per language: flag, names, country, downloads, size and the action button. Column heads sort the list.

## Window width

The shared settings card look applies, with the frame widths at 768 and 1120 pixels.

Under a 560 pixel container the side columns step away, so the flag, names and action keep the row.

Under 420 pixels the current language's name steps away too.

## States

- Loading: A settings skeleton with two rows (`SkSettings`) stands while the language list loads.
- Empty: Does not happen as its own screen. A read that answers no rows shows the `LoadError` block with its retry.
- Load failed: The full `LoadError` appears on a failed read, with its message and a retry.
- Offline: A download button stays disabled and carries "Offline mode is on" (`plugins.offline`) as its title.
- No permission: Everyone but the owner gets an `EmptyState` with a shield, the Add-ons title and "Only the owner can manage plugins." (`plugins.ownerOnly`).
- Kid account: Kid accounts are members too, and see the same owner-only note.
- Part off: No part switch hides this screen, because the core part owns it.

## Rules

- A language that failed shows a retry button with a refresh icon instead of Download.
- The language you read in is chosen from the Your language row. Flag buttons carry `aria-pressed`, and a menu holds the rest.
- Removing is offered only where the list allows it, and the button carries the language's name in its label.

## Keyboard and screen reader

- The tab row is a nav labelled "Add-ons", and the current tab carries `aria-current="page"`.
- Column head buttons carry `aria-pressed` and show an arrow on the active sort. On touch screens each head keeps a 44 pixel hit area.
- Action buttons name the language in their label, such as "Use {name}" (`plugins.languageUseName`).

## Change this page

- The page source is [+page.svelte](code/+page.svelte). It draws `LanguagesSection` from `app/frontend/src/lib/plugins/LanguagesSection.svelte` inside the shared hub.

## More about this page

- More states: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).
