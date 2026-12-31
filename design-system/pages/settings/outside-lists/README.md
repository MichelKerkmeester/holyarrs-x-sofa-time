---
title: "Outside lists"
description: "The Lists & Tracking page: outside lists that add titles, their keys, and the Never-add list."
route: "/settings/outside-lists"
---

# Outside lists

Lists from TMDB, Trakt and other services that add titles for you, with the keys they need.

![Outside lists screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/outside-lists` |
| Opens from | The Settings home, the Connected Apps group page, the sidebar, the settings search, and the where card on Quality Rules |
| Group | Connected Apps, under the name Lists & Tracking |
| Requires | The settings permission. The section has no own need, so the default rule applies |
| Main code | `app/frontend/src/routes/settings/outside-lists/+page.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [SettingsCard](../../../components/organisms/settings-card/README.md), [Field](../../../components/atoms/field/README.md), [Sheet](../../../components/organisms/sheet/README.md), [EmptyState](../../../components/molecules/empty-state/README.md), [LoadError](../../../components/molecules/load-error/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-outside-lists.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You connect outside lists and decide what their titles trigger. Each list is a row with its own buttons.

- Add a list opens a sheet form: its kind, what it adds, its folder, quality, 4K choice and read rhythm.
- Each row offers Read now, Change and Remove. Chips name the kind, Movies or Shows, Requests, Off and Problem.
- Make Requests instead turns list titles into requests in your name, following your approval settings.
- The Trakt, MDBList and Simkl cards hold the keys those services need, folded shut until opened.
- The Trakt card also signs the owner in with a device code, to read private lists.
- The Never-add list keeps titles out of every list and every hand add, until removed.

## Layout

The group name Connected Apps stands above the back link Lists & Tracking, with the Add a list button at the right.

- With no lists, an empty note with an inbox icon offers the Add a list button.
- Each list row shows its name with chips, a muted line with its address and read rhythm, and the last read result.
- A last error shows in red under the row. The buttons sit at the row's end.
- The Trakt key, MDBList key and Simkl key cards follow, each folded with a Not set or Saved note.
- The Never-add list card ends the page: a small form, then the kept-out titles.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the Connected Apps pages. From 1120px it stays fixed and can fold to icons.
- Under 700px a list row stacks its buttons under the text, and they wrap onto new lines.
- The add form opens as a large centered sheet. Its fields stack in one column on a phone.
- The Never-add form places its boxes side by side while the pane is wide.

## States

- Loading: two skeleton rows stand in while the lists, folders, rules and keys load.
- Empty: a "No Outside lists" note with an inbox icon offers an Add a list button.
- Load failed: a LoadError with a retry button replaces the page. With data already shown, it stands above the rows.
- Offline: the frame shows a "Reconnecting…" pill. The load fails into the LoadError.
- No permission: the section needs the settings permission. Without it the Settings layout shows the note "You can't change this" with a Back to Settings button.
- Kid account: a Kid may only ask for titles, so a Kid never has this permission. The Settings layout shows the blocked note.
- Part off: the server names this page as media. When Movies, TV shows and Music are all off, the frame hides the page behind the part-off screen.

## Rules

- Save answers with the toast "List saved", and its body says "Reading it now" or "The list is off".
- Read every takes 6 to 168 hours. Saving reads the list at once.
- Remove asks first, with a danger confirm. Movies or shows the list added stay in the Library.
- Make Requests instead hides the folder, quality and auto-download fields, because requests follow the Request rules.
- A Trakt list without a key shows the warning "Add a Trakt key below first" in its form.
- A 403 on a key answers "Sign in with your password to change the key."
- The Never-add form wants the TMDB number and the name. A wrong entry shows "Give the TMDB number and the name."
- Live events reload the rows when a list is read elsewhere.

## Keyboard and screen reader

- The sheet form focuses its first field when it opens.
- A last error is a status region, so a screen reader hears it.
- The Never-add Remove button is labelled "Take off {name}".
- The Trakt device code is drawn large with wide letter spacing, and the steps line is a status region.

## Change this page

The page file holds the rows, the sheet form and the key cards. The list helpers live in `app/frontend/src/lib/requests/`. Words live in `settings-outside-lists.json` under `settings.outsideLists`.

## More about this page

- What requests do with list titles is set on [Requests](../requests/README.md).
- The folders and quality sets the form offers are on [Folders](../library-folders/README.md) and [Quality Rules](../pick-rules/README.md).
- Defaults for new titles sit on [New Titles](../title-defaults/README.md).
