# Approved designs

These are the concepts for new screens and components of this fork, chosen by its owner. Nothing here is in the app yet. The [design system](../design-system/README.md) describes the app as it is developed today. The makers of HolyArrs had no part in these designs.

## Screens

| Screen | Approved | State |
| --- | --- | --- |
| [Watch page](screens/watch-page/README.md) | 2026-12-31 | Concept, not built |

[<picture><source media="(prefers-color-scheme: light)" srcset="screens/watch-page/watch-list-desktop-light.jpg"><img src="screens/watch-page/watch-list-desktop-dark.jpg" width="100%" alt="Watch page on a desktop"></picture>](screens/watch-page/README.md)

## Components

The [components](components/README.md) the screens are built from, one folder each with a picture, its forms and its settings:

- [Tokens](components/tokens/README.md): colours and sizes
- [Atoms](components/atoms/README.md): buttons and bars
- [Molecules](components/molecules/README.md): button groups, labels, tabs and switches
- [Organisms](components/organisms/README.md): menus, the show row, the poster card and the large card

## What belongs here

- `screens/` holds only screens the owner approved, as JPG in light and dark. Drafts and proposals stay in [specs](../specs/README.md).
- `components/` holds only approved components. The [parts guide](parts-guide.md) says where each one comes from and how to draw the next.
- `source/` holds the code and sample data behind the pictures. Never edit it by hand. Check it with `shasum -a 256 -c SHA256SUMS`, run inside `source/watch-page/`.
- A design moves to the design system when it is built in the app.
