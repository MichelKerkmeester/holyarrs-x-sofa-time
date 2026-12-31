# Icons

Every icon in the app comes from one set in `app/frontend/src/lib/ui/Icon.svelte`. The shapes are [Phosphor Icons](https://phosphoricons.com) 2.1.1 in the bold weight. This page lists all 104 names.

Two shapes are HolyArrs' own, because Phosphor has no equal: `bellOn` and `folderMove`. They join a Phosphor shape with a tick or an arrow, so they match the rest.

These drawings stay outside the set: the HolyArrs mark, logos of other apps, flags, score marks, progress rings, charts and the art of the settings tiles.
<!-- icons:start -->

| Name | Phosphor name | Flips in right-to-left | Notes |
| --- | --- | --- | --- |
| `book` | `book` | no |  |
| `gamepad` | `game-controller` | no |  |
| `menu` | `list` | no |  |
| `equal` | `equals` | no |  |
| `cloudOff` | `cloud-slash` | no |  |
| `home` | `house` | no |  |
| `library` | `books` | no |  |
| `search` | `magnifying-glass` | no |  |
| `download` | `cloud-arrow-down` | no |  |
| `calendar` | `calendar-blank` | no |  |
| `calendarPlus` | `calendar-plus` | no | Calendar with a plus. |
| `calendarCheck` | `calendar-check` | no | Calendar with a tick. |
| `settings` | `gear` | no |  |
| `sun` | `sun` | no |  |
| `moon` | `moon` | no |  |
| `contrast` | `circle-half` | no |  |
| `globe` | `globe` | no |  |
| `translate` | `translate` | no |  |
| `signout` | `sign-out` | no |  |
| `plus` | `plus` | no |  |
| `tag` | `tag` | no |  |
| `trash` | `trash` | no |  |
| `check` | `check` | no |  |
| `checkCircle` | `check-circle` | no | Can be on. Watched or not. |
| `x` | `x` | no |  |
| `sliders` | `sliders-horizontal` | no |  |
| `refresh` | `arrow-clockwise` | no |  |
| `pencil` | `pencil-simple` | no |  |
| `key` | `key` | no |  |
| `folder` | `folder` | no |  |
| `folderMove` | HolyArrs | no | HolyArrs shape: the folder with an arrow. |
| `source` | `list-magnifying-glass` | no |  |
| `image` | `image` | no |  |
| `plug` | `plug` | no |  |
| `downloader` | `tray-arrow-down` | no |  |
| `torrent` | `magnet` | no |  |
| `usenet` | `hard-drives` | no |  |
| `archive` | `archive` | no |  |
| `shield` | `shield` | no |  |
| `drive` | `hard-drive` | no |  |
| `film` | `film-strip` | no |  |
| `tv` | `television-simple` | no |  |
| `info` | `info` | no |  |
| `arrow` | `arrow-right` | yes | Flips in right-to-left text. |
| `back` | `arrow-left` | yes | Flips in right-to-left text. |
| `user` | `user` | no |  |
| `upload` | `upload-simple` | no |  |
| `copy` | `copy` | no |  |
| `wish` | `heart` | no |  |
| `subtitle` | `subtitles` | no |  |
| `bell` | `bell` | no | Pair with `bellOn`. |
| `bellOn` | HolyArrs | no | Pair with `bell`. HolyArrs shape: the bell with a tick. |
| `music` | `music-notes` | no |  |
| `people` | `users` | no |  |
| `sidebar` | `sidebar-simple` | no |  |
| `compass` | `compass` | no |  |
| `chevronLeft` | `caret-left` | yes | Flips in right-to-left text. |
| `chevronRight` | `caret-right` | yes | Flips in right-to-left text. |
| `arrowUpRight` | `arrow-up-right` | no | Points out and up. Does not flip. |
| `chevronDown` | `caret-down` | no |  |
| `chevronUp` | `caret-up` | no |  |
| `chevronUpDown` | `caret-up-down` | no | Two chevrons. Does not flip. |
| `more` | `dots-three` | no |  |
| `play` | `play` | no | Can be on. |
| `pause` | `pause` | no |  |
| `inbox` | `tray` | no |  |
| `requests` | `list-checks` | no |  |
| `tools` | `wrench` | no |  |
| `eye` | `eye` | no | Pair with `eyeOff` for a shown or hidden state. |
| `eyeOff` | `eye-slash` | no | Pair with `eye`. |
| `clock` | `clock` | no |  |
| `grid` | `squares-four` | no |  |
| `list` | `list-bullets` | no |  |
| `compact` | `rows` | no |  |
| `large` | `columns` | no |  |
| `star` | `star` | no | Can be on. |
| `heart` | `heart` | no | Can be on. |
| `coffee` | `coffee` | no |  |
| `coin` | `currency-btc` | no |  |
| `mail` | `envelope-simple` | no |  |
| `sparkle` | `sparkle` | no |  |
| `alert` | `warning` | no |  |
| `appearance` | `circle-half` | no |  |
| `owned` | `check` | no |  |
| `dash` | `minus` | no |  |
| `gauge` | `gauge` | no |  |
| `partOwned` | `circle-half` | no |  |
| `waiting` | `clock` | no |  |
| `declined` | `prohibit` | no |  |
| `calendarDay` | `calendar-blank` | no | Calendar for one day. |
| `sound` | `speaker-high` | no | Pair with `soundOff`. |
| `soundOff` | `speaker-x` | no | Pair with `sound`. |
| `replay` | `arrow-counter-clockwise` | no |  |
| `expand` | `arrows-out-simple` | no |  |
| `bookmark` | `bookmark-simple` | no | Can be on. |
| `watch` | `monitor-play` | no |  |
| `trophy` | `trophy` | no |  |
| `file` | `file` | no |  |
| `lock` | `lock-simple` | no |  |
| `filter` | `funnel` | no |  |
| `repeat` | `repeat` | no |  |
| `wrapText` | `arrow-u-down-left` | no |  |
| `grip` | `dots-six-vertical` | no |  |
| `database` | `database` | no |  |
| `webhook` | `webhooks-logo` | no |  |

<!-- icons:end -->
The check `node design-system/scripts/check-icons.mjs` reads the names from the code and the rows above. It fails on an unknown name, a missing row or an extra row. Add a row in the same commit as the icon.

## How the set behaves

Four names flip in right-to-left text. They are `chevronLeft`, `chevronRight`, `arrow` and `back`. The `flip` class mirrors them with `scaleX(-1)` under `[dir='rtl']`. No other name flips.

Every icon is a bold outline until it is set, so icons in one row look equally heavy.

- A thing that is not set is a bold outline, such as a title that is no favourite.
- `on` draws the fill weight. Use it for a thing that is set and the star of a rating.
- A play icon on a button is always filled, also on the button that opens Plex. The shared buttons do that by themselves.

It works for `heart`, `star`, `bookmark`, `checkCircle` and `play`.

A `label` prop gives the svg the role `img` and reads the label aloud. Without a `label` the svg stays hidden from screen readers, so an icon beside a word needs no label.

The part page for [Icon](../components/atoms/icon/README.md) lists the props. The check script lives in [scripts](../scripts/README.md).

## Sizes and weight

- The `size` prop sets the width and height. The default is 20, and 16 is 1rem.
- There is one weight and no prop for it. The bold weight stays readable from 12 pixels and matches the semibold words beside it.

## Add an icon

1. Look for the shape on the Phosphor site. Use the bold weight.
2. Copy the `d` of its path from version 2.1.1 into `paths` in `Icon.svelte`.
3. Add its row to the table above in the same commit.
4. Draw an own shape only when Phosphor has no equal. Build it from Phosphor shapes on the 256 grid.
