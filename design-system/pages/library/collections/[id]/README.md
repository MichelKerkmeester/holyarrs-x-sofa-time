---
title: "Collection"
description: "One movie collection: its titles, and a reviewed removal for managers."
route: "/library/collections/[id]"
---

# Collection

Collection is the page for one movie collection. It lists the titles inside and lets a manager remove some of them after a review.

![Collection screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/library/collections/[id]` |
| Opens from | The Open series link on a group heading in the Library's movie list, when movies are grouped by series. |
| Module | Route `library/collections/[id]`, with parts from `#lib/mediafiles` |
| Main code | [code/README.md](code/README.md) |
| Parts | `PageHeader`, `PageLoader`, `LoadError`, `StatusPill`, `Button`, `Icon` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `library.json`, `mediafiles.json` |

## What you can do

- See every title in the collection, with its versions and files counted.
- Pick the titles to remove, and preview the removal before it runs.
- Read the result line for each title after the removal.

## Layout

A PageHeader stands at the top with the collection's name and a back link. Its subtitle warns that the removal also touches other collections.

The titles fill one card as rows. Each row is a label with a checkbox, the name, the year, and a small line that counts versions and files.

A protected copy carries a status pill. Managers see a review card under the list with the file and never-add choices.

The preview opens a confirm card with one row per picked title. The applied result replaces it with one line per title.

## Window width

The shell switches at 768 and 1120 pixels as usual. The page itself keeps one column at every width.

The choice rows keep a 44-pixel minimum height, so they stay tappable on phones.

## States

- Loading: A PageLoader with the words "Loading the collection" covers the list until the read lands.
- Empty: No special empty state exists. A collection without titles shows an empty card.
- Load failed: A full LoadError shows while no data has loaded, with a retry button. A later failure shows an inline alert line with `role="alert"`.
- Offline: The shell's Reconnecting… pill appears while the stream is away. A failed read shows its error line, and the retry button reads again.
- No permission: Any signed-in person may open the page. The removal choices show only with `manage_library`.
- Kid account: The page itself never mentions Kid accounts. The removal choices follow the `manage_library` permission alone.
- Part off: The screen belongs to the movies part. When movies are off, the frame shows "This part is off" instead.

## Rules

- The page reads `/collections/<id>` on mount, and `/settings/files` for the delete-at-once setting.
- The back link points at `/library/collections`, which redirects to the Library's movies grouped by series.
- Every title starts picked. The review button stays disabled while none is picked.
- The preview asks the server what would happen. The apply step sends the review token back.
- While delete files is on and a picked title is protected, an extra acknowledgement tick appears.
- The result card is a polite live region, and a failed line shows in red.

## Keyboard and screen reader

- Each title row is a label around its checkbox, so the whole row toggles.
- The confirm card and the result card carry their own headings.
- Errors carry `role="alert"`.

## Change this page

- The page source is [+page.svelte](code/+page.svelte). The body and the result lines come from `#lib/mediafiles`.

## More about this page

- The title card and the review card keep their own pictures: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).
