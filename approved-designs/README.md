# Approved designs

These are the concepts for new screens and components of this fork, chosen by its owner. Nothing here is in the app yet. The [design system](../design-system/README.md) describes the app as it is developed today. The makers of HolyArrs had no part in these designs.

## Screens

| Screen | Approved | State |
| --- | --- | --- |
| [Watch page](screens/watch-page/README.md) | 2026-12-31, newest parts 2027-01-01 | Concept, not built |

### Watch page, the whole page

**As a list**

[<picture><source media="(prefers-color-scheme: light)" srcset="screens/watch-page/full-pages/watch-list-desktop-light.jpg"><img src="screens/watch-page/full-pages/watch-list-desktop-dark.jpg" width="100%" alt="As a list on a desktop"></picture>](screens/watch-page/README.md)

**As posters**

[<picture><source media="(prefers-color-scheme: light)" srcset="screens/watch-page/full-pages/watch-posters-desktop-light.jpg"><img src="screens/watch-page/full-pages/watch-posters-desktop-dark.jpg" width="100%" alt="As posters on a desktop"></picture>](screens/watch-page/README.md)

**When the episode is on your server**

[<picture><source media="(prefers-color-scheme: light)" srcset="screens/watch-page/full-pages/watch-on-server-desktop-light.jpg"><img src="screens/watch-page/full-pages/watch-on-server-desktop-dark.jpg" width="100%" alt="When the episode is on your server on a desktop"></picture>](screens/watch-page/README.md)

**On the phone**

[<picture><source media="(prefers-color-scheme: light)" srcset="screens/watch-page/full-pages/watch-list-phone-light.jpg"><img src="screens/watch-page/full-pages/watch-list-phone-dark.jpg" width="31%" alt="As a list on a phone"></picture>](screens/watch-page/README.md) [<picture><source media="(prefers-color-scheme: light)" srcset="screens/watch-page/full-pages/watch-posters-phone-light.jpg"><img src="screens/watch-page/full-pages/watch-posters-phone-dark.jpg" width="31%" alt="As posters on a phone"></picture>](screens/watch-page/README.md) [<picture><source media="(prefers-color-scheme: light)" srcset="screens/watch-page/full-pages/watch-on-server-phone-light.jpg"><img src="screens/watch-page/full-pages/watch-on-server-phone-dark.jpg" width="31%" alt="On your server on a phone"></picture>](screens/watch-page/README.md)

## Components

The [components](components/README.md) the screens are built from, one folder each with a picture, its forms and its settings:

- [Tokens](components/tokens/README.md): colours, sizes and glass
- [Atoms](components/atoms/README.md): buttons and bars
- [Molecules](components/molecules/README.md): button groups, labels, filter chips, tabs and switches
- [Organisms](components/organisms/README.md): menus, the filter, the show row, the dropped shows, the poster card, the movie card, the large card, the side panels, windows, the View menu, the phone bar and the Library pills

## What belongs here

- `screens/` holds only screens the owner approved, as JPG in light and dark. Drafts and proposals stay in [specs](../specs/README.md).
- `components/` holds only approved components. The [parts guide](parts-guide.md) says where each one comes from and how to draw the next.
- `source/` holds the code and sample data behind the pictures. Never edit it by hand. Check it with `shasum -a 256 -c SHA256SUMS`, run inside `source/watch-page/`.
- A design moves to the design system when it is built in the app.
