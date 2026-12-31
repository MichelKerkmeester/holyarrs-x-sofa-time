# Design baseline

The baseline is HolyArrs release 1.4.26. The pin lives in [version.json](version.json). This page names the tokens and the rules behind them. The [token export](tokens/tokens.json) holds every value, and the [token guide](guides/tokens.md) explains tiers and overrides.

## Tokens

`app/frontend/src/lib/core/tokens.css` is the only token source. The export at [tokens/tokens.json](tokens/tokens.json) is generated from it, so never edit the export by hand.

The groups are colour, type, space, shape, motion and layout. Regenerate the export with `node design-system/scripts/tokens-export.mjs --apply` after a token change, and check it with `node design-system/scripts/tokens-export.mjs --check`.

## Pick a token

Pick a token by the role it plays, not by the value it holds. A value can change between modes, and a role stays the same.

Name the token in code and never hardcode a value. If no token fits, add one to `tokens.css` instead of inlining a value, so every mode and theme reaches it.

| You need | Pick |
| --- | --- |
| The page background | `--bg` |
| A card or sheet fill | `--surface-1` |
| Body words | `--text` |
| Secondary words | `--text-muted` |
| A brand mark or highlight | `--accent` |
| An error or loss | `--fail` |

The colour ledger below lists every colour with its meaning.

## Colour ledger

Every colour below stands for one role. The last column says where the colour must not go, so a colour keeps its meaning.

A theme may set the 25 keys of the palette table. They match the palette of `app/frontend/src/lib/accounts/themes/schema.json`.

| Token | Stands for | Never use it for |
| --- | --- | --- |
| `--bg` | The page background behind everything | Words or icons |
| `--surface-1` | Cards, sheets and panels on the page | The page background |
| `--surface-2` | Subtle fills such as pills and secondary buttons | Words |
| `--surface-3` | Stronger fills such as selected rows and hovers | Words |
| `--inverse` | The dark block behind tooltips and menus | The page background |
| `--line` | Hairline separators between rows | Words or fills |
| `--line-strong` | Stronger edges, rings and dividers | Quiet hairlines |
| `--text` | Primary words | Hints or disabled words |
| `--text-muted` | Secondary words such as table heads | Primary headings |
| `--text-faint` | Hints, dots and placeholder marks | Words that must be read |
| `--accent` | The brand red in marks, arcs and highlights | Words, use `--accent-text` |
| `--accent-text` | Accent coloured words that stay readable | Fills |
| `--on-accent` | Words on an accent fill | Other fills |
| `--ok` | Success states | Waiting or error states |
| `--wait` | Waiting states | Success or error states |
| `--fail` | Errors and actions that lose something | Neutral news or decoration |
| `--info` | Neutral news | Errors |
| `--scrim` | The dark layer behind sheets and dialogs | Words or borders |
| `--logo-red`, `--logo-grey`, `--logo-base`, `--logo-star`, `--logo-edge`, `--logo-ring`, `--logo-track` | The parts of the brand mark and its loading screen | App UI |

More colours serve artwork, status words and library marks. The export lists every one, including the hover and scrim variants of the rows below.

| Token | Stands for | Never use it for |
| --- | --- | --- |
| `--accent-fill`, `--accent-fill-hover` | The solid fill of a primary button and count badges | Words, use `--text-on-red` |
| `--text-on-red` | Words on a solid accent fill | Other fills |
| `--accent-soft` | An accent tint behind highlighted items | Words |
| `--ok-fill`, `--ok-fill-hover` | The green fill of an approve action | Status words |
| `--ok-text`, `--wait-text`, `--fail-text`, `--info-text` | Status words on light surfaces | Artwork |
| `--inverse-text` | Words on an inverse block | Light surfaces |
| `--on-art`, `--on-art-ink`, `--on-art-muted`, `--on-art-soft` | Words and controls over artwork | Plain surfaces |
| `--on-art-fill`, `--on-art-ring`, `--on-art-scrim` | Control fills, rings and scrims over artwork | Plain surfaces |
| `--ok-on-art`, `--wait-on-art`, `--fail-on-art`, `--info-on-art` | Status glyphs over artwork | Plain surfaces |
| `--mark-have`, `--mark-dl`, `--mark-ask`, `--mark-no`, `--mark-ink` | Library status circles and their glyphs on cards | Page words |

## Type scale

The type scale runs from `--t-large-title` down to `--t-caption`. Each step pairs with a tracking token, such as `--t-title1` with `--t-title1-track`.

Titles use `--font-display`, interface text uses `--font-ui` and code uses `--font-mono`. Small labels use `--pill-h`, `--tag-h` and `--count-h` with their pad, radius and font tokens.

The [sizes guide](guides/sizes-and-zoom.md) explains the scale, and the export holds every value.

## Shape and space

`--radius-scale` rounds every corner at once. `--r-sm`, `--r-btn`, `--r-card`, `--r-panel` and `--r-modal` scale from it, while `--r-pill` stays a full pill. `--border-w` sets the hairline width.

Space sits on one even grid from `--s-1` to `--s-16`. `--gutter` sets the page margin and `--shelf-gap` sets the gap between shelf items.

The [sizes guide](guides/sizes-and-zoom.md) explains both.

## Motion

One motion set serves the whole app. The duration tokens `--dur-instant`, `--dur-fast`, `--dur`, `--dur-slow`, `--dur-page`, `--dur-glide` and `--dur-hero` cover every moment.

`--ease-out` serves anything entering, `--ease-in` anything leaving and `--ease-spring` a press letting go. `--press`, `--press-round` and `--press-card` hold the press scales. Reduced motion shortens every duration, so things appear in place.

The [visual language guide](guides/visual-language.md) lists what each token serves.

## Layout

`--tap` holds the minimum touch target size. `--sidebar-expanded` and `--sidebar-collapsed` set the sidebar widths, and `--topbar` with `--topbar-ctl` sets the top bar.

`--poster-ratio` and `--wide-ratio` set the artwork shapes. The app treats a window under 768px wide as a phone.

Every size is in rem, except lines, corners and the widths in media queries. The [sizes guide](guides/sizes-and-zoom.md) explains the unit and the width rules.

## Theme rules

The check in `app/frontend/src/lib/accounts/theme-file.ts` rejects a file over 8192 bytes, a bad id or a missing name.

The contrast minimum is 4.5. The check nudges a faint colour up to it, so a theme never ships unreadable text.

A theme may set the 25 palette keys and the options the schema lists. This keeps every theme within what the engine can paint.

Flags switch looks through `data-*` attributes on the root element. State hooks such as `data-press` style one element while it happens and never change a token.

Modern controls set no flag. Square sets `data-controls` and classic sets `data-controls='classic'`.

The [visual language guide](guides/visual-language.md) lists every flag and theme field.

## Related

- [START.md](START.md) leads to the right page for a change.
- [The token guide](guides/tokens.md) explains tiers, aliases and overrides.
- [The visual language guide](guides/visual-language.md) explains modes, themes and flags.
- [The controls guide](guides/controls.md) explains the shared controls.
- [The sizes guide](guides/sizes-and-zoom.md) explains type, space and zoom.
- [The icon list](assets/icons.md) lists all 93 icon names.
- [The scripts index](scripts/README.md) lists every check command.
