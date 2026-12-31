---
title: "Requests"
description: "The Requests page: weekly limits, approved request defaults, approvals and watchlists."
route: "/settings/requests"
---

# Requests

The rules for requests: weekly limits, where approved requests go, who is approved at once, and the watchlists.

![Requests screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/requests` |
| Opens from | The Settings home, the Users & Access group page, the sidebar, the settings search, and the where card on Quality Rules |
| Group | Users & Access, under the name Requests |
| Requires | The settings permission. The section has no own need, so the default rule applies |
| Main code | `app/frontend/src/routes/settings/requests/+page.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [SettingsCard](../../../components/organisms/settings-card/README.md), [Field](../../../components/atoms/field/README.md), [SaveBar](../../../components/organisms/save-bar/README.md), [LoadError](../../../components/molecules/load-error/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-requests.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You set what a request costs, where an approved one goes, and which outside lists feed requests.

- Weekly limits sets how many movie, show and music requests a person may make per 7 days. 0 means no limit.
- Approved requests picks the folder and the quality for each kind, and whether a search starts at once.
- Approvals turns automatic approval on per person, for movies and for shows.
- The 4K copy and Anime cards give those requests their own folder and quality.
- What people can ask for orders the quality buttons on request sheets, when the server sends them.
- Plex watchlists, WeTrakr watchlists and favourites turn outside lists into requests.
- My streaming services picks the services a request may be skipped for.

## Layout

The group name Users & Access stands above the back link Requests. Cards follow in one column inside one form.

- Weekly limits holds three number boxes side by side, each with its own hint, and a shared note under them.
- Approved requests opens with the folder selects, then the Search when approved switch, then an Advanced fold with the quality selects.
- Approvals lists one row per person with two switches, Movies and Shows. The owner row carries an Owner tag.
- Anime holds two groups, Anime movies and Anime shows, each with folder, quality and 4K selects.
- The save bar floats at the bottom once anything changed.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the Users & Access pages. From 1120px it stays fixed and can fold to icons.
- The three weekly boxes sit side by side while the pane allows 180px each, and stack below that.
- Anime groups pair their fields into two columns once the pane is 700px wide.
- Approval rows wrap their switches onto a new line when the name is long.

## States

- Loading: three skeleton rows stand in while the request settings load.
- Empty: the page names no empty state. Without the users permission the Approvals card shows only the owner row.
- Load failed: a LoadError with a retry button replaces the whole form.
- Offline: the frame shows a "Reconnecting…" pill. The load fails into the LoadError.
- No permission: the section needs the settings permission. Without it the Settings layout shows the note "You can't change this" with a Back to Settings button.
- Kid account: a Kid may only ask for titles, so a Kid never has this permission. The Settings layout shows the blocked note.
- Part off: the server names this page as wishlist. When requests are turned off in Features, the frame hides the page behind the part-off screen.

## Rules

- The save bar appears when a setting or a person's approval changed. Discard restores both.
- Save sends the request settings first, then each changed person's permissions. A toast reads "Request settings saved".
- The owner's approval switches are request settings. Everyone else's are their own permission, saved per person.
- Folder selects offer the first folder of the kind, or the storage groups' choice when folders are grouped.
- The weekly limits note links to the People page only when you may open it.
- The streaming cleanup waits until the services are saved, and asks before it removes anything.
- The address keeps no choice. Search links carry anchors such as `#ask-rules`.

## Keyboard and screen reader

- The form is labelled "Request rules" and the save bar sends it by its id.
- Each approval row is a labelled group named after the person, with two labelled switches.
- A failed save shows its error in an inline alert under the form.

## Change this page

The page file holds the form and the save loop. The watchlist and streaming cards come from `app/frontend/src/lib/requests/` and `app/frontend/src/lib/mediafiles/`. Words live in `settings-requests.json` under `settings.requests`.

## More about this page

- One person's own limits are set on [People](../users/README.md).
- The part switch for requests is on [Features](../parts/README.md).
- The quality sets the selects offer are on [Quality Rules](../pick-rules/README.md).
