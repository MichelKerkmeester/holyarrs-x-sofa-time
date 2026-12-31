---
title: "Playback"
description: "What plays on the media servers now, and the playback history with filters and rankings."
route: "/activity/playback"
---

# Playback

Playback shows what is playing on the connected media servers right now, and the history of what was played.

![Playback screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/activity/playback` |
| Opens from | The Playback row of the side menu, for the owner or an admin when a media server answers. |
| Module | Route `activity/playback`, with the `PlexPlayback` part from `#lib/mediaservers` |
| Main code | [code/README.md](code/README.md) |
| Parts | `PageHeader`, `PageLoader`, `LoadError`, `Field`, `SegmentedControl`, `Poster`, `StreamDetails`, `PlayDays` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-media-servers.json`, `downloads.json`, `server-lines.json`, `ui.json` |

## What you can do

- See the streams playing now, with poster, person, device, state, progress and timecode.
- Read the playback history with filters for title, person, library and dates.
- Pick the server in the address, or read all servers together when there is more than one.
- Open Media servers settings as the owner, from the button in the page header.

## Layout

The page header carries the title "Playback" and, for the owner, a Media servers button. Under it a Server select chooses the source.

The `PlexPlayback` part shows a Now playing section with stream cards. A Playback history section follows with a range switch, filters, count tiles, a chart, meters, rankings and paged rows.

## Window width

The page centers at 1280 pixels at most. The filter form holds five columns on wide windows, three up to 1180 pixels and two up to 940 pixels.

History rows stack up to 540 pixels. The frame switches at 768 and 1120 pixels as everywhere.

## States

- Loading: The `PageLoader` covers the wait for the server list. Inside, a muted "Loading" line (`ui.pageLoader.loading`) stands until the first answer arrives.
- Empty: No server answers with "Monitor playback · Off". Nothing playing says "Nothing is playing." (`settings.mediaServers.playback.idle`). An empty history says "Nothing matches." (`library.copies.nothingMatches`).
- Load failed: A failed server list shows a full `LoadError` with its message and a retry. A failed read inside shows the error as an alert line with a Try again button.
- Offline: A stale answer says "The media server is unavailable. Showing the last known streams." (`settings.mediaServers.playback.stale`) and names the servers that did not answer. The frame's Reconnecting… pill covers the app server.
- No permission: Anyone who is not the owner or an admin sees the muted note "sign in as the owner to manage playback" (`server.mediaservers.sign-in-as-the-owner-to`). The side menu hides that row too.
- Kid account: A Kid is a member, so a Kid sees the same muted note as other members. The menu row needs the owner or an admin.
- Part off: When Movies, TV shows and Music are all off, the frame hides this page behind its part-off notice. The screen belongs to the media parts.

## Rules

- The chosen server stays in the address as `?server=<id>`. With more than one server, an All servers choice reads them together.
- The history reads 50 rows a page. Previous and Next buttons move through it, and a new filter starts again at the first page.
- Now playing polls every 5 seconds while the tab is visible. The position clock ticks while something plays.
- A ranking row is a button: it filters the history by that title, person or library.

## Keyboard and screen reader

- The sections head with "Now playing" and "Playback history" as `h2`. The range switch carries the label "Time range" (`settings.mediaServers.playback.range`).
- A stream poster links to the Library with the label "Open in Library" (`downloads.act.library`). Its progress bar is labelled "Progress" (`downloads.col.progress`).
- Error lines carry `role="alert"` and waiting lines `role="status"`, so changes are announced.

## Change this page

- The page source is [+page.svelte](code/+page.svelte). It reads the server list and draws the `PlexPlayback` part from `app/frontend/src/lib/mediaservers/PlexPlayback.svelte`.

## More about this page

- Further pictures: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).
