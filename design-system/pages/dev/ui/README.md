---
title: "UI samples"
description: "A catalog of every part of the kit, shown light and dark side by side with made-up data."
route: "/dev/ui"
---

# UI samples

UI samples is a catalog of the parts of the kit. Each part shows twice, light and dark, with made-up data.

![UI samples screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/dev/ui` |
| Opens from | Nowhere in the app. Type the address by hand. Any signed-in person may open it. |
| Module | Route `dev/ui`, with parts from `#lib/ui` |
| Main code | [code/README.md](code/README.md) |
| Parts | `PageHeader`, `SegmentedControl`, `Button`, `Menu`, `Popover`, `Sheet`, `Shelf`, `PosterCard`, `WideCard`, `PersonCircle`, `Table`, `SettingsCard`, `LoadError`, `EmptyState`, `SidebarItem`, `TabBar` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | None. The page hardcodes its English words. |

## What you can do

- See every part of the kit at once, in light and dark, side by side.
- Switch the preview width between Fit, 1024, 834 and 390 pixels.
- Open the sample menus, popovers and sheets, and push the sample toasts.
- See loading, error and empty examples on purpose, next to the working parts.

## Layout

A PageHeader titled "Components" stands at the top. Its subtitle reads "Every part of the HolyArrs kit, light and dark side by side." Its action is the Preview width switch.

Under it, two panes sit side by side. The left pane is light and the right pane is dark. Each pane is its own container, so the parts inside answer to the pane width.

Sections follow. They cover buttons, badges, chips, menus, popovers and sheets. Three Shelves, a Table, a Settings card and Fields follow. Progress, loading and errors, empty state and toasts, and navigation parts come last.

## Window width

In Fit mode the two panes share the row. Under 1280 pixels they stack, one above the other.

The width switch can pin a pane to 1024, 834 or 390 pixels. Each pane is an inline-size container, so container queries answer to the pane, not the window.

The frame around the page still switches at 768 and 1120 pixels, like everywhere else.

## States

- Loading: Does not happen. The page reads nothing from the server, so no loader ever shows.
- Empty: Shown on purpose. The Table section holds an empty table that says "No downloads right now."
- Load failed: Also shown on purpose. The Progress section holds a LoadError inline banner and a full block, side by side with working parts.
- Offline: Does not happen. The page makes no network reads, and its sample art is inline SVG.
- No permission: All signed-in members may open it. The layout sends a signed-out visitor to sign-in.
- Kid account: No Kid rule exists here. A Kid account sees the same catalog as anyone else.
- Part off: Does not happen. The screen belongs to the core part, which the frame never turns off.

## Rules

- Every sample uses made-up names and self-made gradient art. Nothing is read from the server.
- The Preview width switch sets the pane width. Fit lets the panes fill the row.
- The toast buttons push real toasts into the frame's toast area.
- The sheet sample asks for a made-up film, Quiet Harbour, and its Get it button pushes a toast.
- Links in the samples point at "#top", so they stay on the page.

## Keyboard and screen reader

- Each pane is a group labelled Light or Dark, so screen readers name the theme.
- The sample popover says it closes on Escape, an outside click, or a pick, and returns focus to its button.
- The shell keys apply as everywhere else. Ctrl K or / reaches the search.

## Change this page

- The page source is [+page.svelte](code/+page.svelte). The whole catalog stands in that one file.
- The parts themselves live in `#lib/ui`, one file per part.

## More about this page

- The catalog in three more states: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).
