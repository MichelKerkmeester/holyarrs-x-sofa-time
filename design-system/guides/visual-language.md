# Visual language guide

This guide explains how the look of the app is built. It covers the token tiers, the colour roles, the type and motion sets, theme files and the flags that switch looks.

## When to use it

Read this guide before a change touches colour, type, shape, motion or a theme. Every value comes from `app/frontend/src/lib/core/tokens.css`. The [token guide](tokens.md) explains the tiers and the overrides. This guide explains what the values mean.

## Modes and tiers

Tokens sit in tiers in `app/frontend/src/lib/core/tokens.css`. The base tier stands in the first `:root` block. It holds what does not change between light and dark, such as the font stacks, the space scale and the motion durations.

Light stands under `:root, [data-theme='light']` and is the default mode. System dark stands under a `prefers-color-scheme` media query that skips a picked light mode. Explicit dark stands under `:root[data-theme='dark'], [data-theme='dark']`.

The alias tier stands under `:root, [data-theme]`. An alias points at a themed value, so a nested wrapper with its own `data-theme` resolves it against its own colours.

`app/frontend/src/lib/accounts/theme.svelte.ts` follows the system until the person picks a mode. `app/frontend/src/lib/accounts/theme-apply.ts` then sets `data-theme` on the root element.

## Colour roles

The comment above the light block in `tokens.css` names the public palette of each mode. Every other colour points at one of these where the value is the same.

The [colour ledger](../DESIGN.md#colour-ledger) gives each colour a meaning and says where it must not be used.

| Group | Tokens | Stands for |
| --- | --- | --- |
| Page | `--bg` | The background behind everything |
| Surfaces | `--surface-1`, `--surface-2`, `--surface-3` | Raised areas such as cards and nested fills |
| Lines | `--line`, `--line-strong` | Hairline separators and stronger edges |
| Text | `--text`, `--text-muted`, `--text-faint` | Primary, secondary and hint text |
| Accent | `--accent`, `--accent-text` | The brand red for marks and accent text |
| Status | `--ok`, `--wait`, `--fail`, `--info` | Success, waiting, error and neutral news |
| Overlay | `--scrim` | The dark layer behind sheets and dialogs |

Never use a status colour for decoration. `--fail` stands for loss, so it belongs on destructive actions and error text only.

## Type

Three font stacks exist. `--font-display` serves titles, `--font-ui` serves interface text and `--font-mono` serves code.

All three use the Geist face, so one family serves the whole app. No monospace face ships, so code and paths use the app font.

The type scale runs from `--t-large-title` down to `--t-caption`. Each step pairs with a tracking token such as `--t-title1-track`.

Small labels have their own tokens. `--pill-h` serves a state pill, `--tag-h` a file fact and `--count-h` a number on a button.

## Shape and motion

`--radius-scale` rounds every corner at once. `--r-sm`, `--r-btn`, `--r-card`, `--r-panel` and `--r-modal` scale from it, while `--r-pill` stays a full pill. `--border-w` sets the hairline width.

One motion set serves the whole app. Each duration token names the moment it serves.

| Token | Serves |
| --- | --- |
| `--dur-instant` | A press going down |
| `--dur-fast` | Hover and focus colour, tooltips, every exit |
| `--dur` | Menus, sheets and toasts entering |
| `--dur-slow` | Fades, reveals, card lifts and hover zoom |
| `--dur-page` | Page to page |
| `--dur-glide` | Bars that follow the scroll |
| `--dur-hero` | Hero moments such as art crossfades |

`--ease-out` serves anything entering or changing state. `--ease-in` serves anything leaving. `--ease-in-out` serves crossfades of big art. `--ease-spring` serves a press letting go.

`--stagger` steps a reveal, `--lift` raises a card and `--rise` carries the reveal travel. `--press`, `--press-round` and `--press-card` hold the press scales.

Reduced motion shortens every duration, so things appear in place and nothing travels. The device setting answers a `prefers-reduced-motion` media query.

The in-app switch sets `data-motion='reduce'` on the root element through `app/frontend/src/lib/accounts/motion-pref.svelte.ts`.

## Theme files

A theme pack is a JSON file. `app/frontend/src/lib/accounts/theme-file.ts` checks it against `app/frontend/src/lib/accounts/themes/schema.json`, the same schema the server uses in `app/backend/internal/accounts/theme_file.go`. The check fails with `too big`, `not a theme file`, `bad id` or `no name`.

| Block | Fields |
| --- | --- |
| Top | `format`, `id`, `name`, `author`, `version` |
| Optional top | `from`, `description`, `contact`, `github`, `light`, `dark` |
| `type` | `display`, `ui`, `weight`, `uppercase`, `tracking` |
| `shape` | `radius`, `border`, `shadow`, `controls` |
| `effects` | `glass`, `glow`, `pattern`, `motion`, `particles`, `amount`, `logo`, `size`, `speed`, `tint`, `tintColour` |
| Sections | `displayFont`, `edge`, `surface`, `decor`, `particles`, `backdrop`, `sound` |
| Extra | `custom`, `overrides` |

A theme file may hold at most 8192 bytes. The id matches a lowercase pattern.

Names and authors cap at 40 characters, the version at 16 and the About text at 300. The palette holds 25 keys a theme may set.

The schema names three text keys that must stay readable on two background keys. The contrast minimum is 4.5. The check nudges a faint colour up to that minimum and reports each nudge, so a theme never ships unreadable text.

The schema lists the allowed options for every choice. Display fonts are `geist`, `anton`, `chakra`, `vt323`, `serif` and `system`. UI fonts are `geist` and `system`.

Shadows are `soft`, `none` and `hard`. Controls are `modern`, `square` and `classic`. Patterns are `none`, `grid` and `dots`. Motion is `normal`, `calm` or `lively`.

Particles run from `none` through `snow`, `rain`, `stars`, `fireflies`, `leaves`, `orbs`, `code` and `aquarium`. A number range holds a minimum, a maximum and a default.

## Flags and state hooks

`app/frontend/src/lib/accounts/theme-apply.ts` keeps a `FLAGS` list of 19 switches. Applying a theme sets `data-theme` on the root element and clears every flag.

It then sets the flags the theme asks for. A camelCase name becomes a kebab attribute, so `themeMotion` lands as `data-theme-motion`.

The list holds `glass`, `glow`, `pattern`, `themeMotion`, `colourBlind`, `shadow`, `border`, `titleCase`, `particles` and `particlesAmount`. It also holds `frosted`, `logo`, `controls`, `iconTiles`, `pickedStyle`, `shelfHalo`, `displayFit`, `glassLit` and `floatingBars`.

A theme switch and a state hook differ. A switch such as `data-theme` or `data-glow` stands on the root element and changes token values everywhere.

A state hook styles one element while it happens and never changes a token. The `press` action in `app/frontend/src/lib/core/motion.ts` sets `data-press` and `data-pressed` on the element being pressed.

The `reveal` action in the same file sets `data-reveal` to `wait` and then to `in`.

Some hooks stand on the root element too. `app/frontend/src/routes/(frame)/focus.ts` sets `data-input` to `keyboard` or `pointer`, so focus rings follow the keyboard. Test ids such as `data-testid` mark elements for tests and change no look.

## Rules

- Name a token, never a hardcoded value. The export holds every value.
- Give every colour a meaning and say where it must not be used.
- Say why a rule exists, so a reader can judge a new case.
- Link to a part page instead of repeating its props.

## Related

- [The token guide](tokens.md) explains tiers, aliases and overrides.
- [DESIGN.md](../DESIGN.md) holds the colour ledger and the token groups.
- [The controls guide](controls.md) explains the shared controls.
- [The sizes guide](sizes-and-zoom.md) explains type, space and zoom.

## Planned direction

This section describes a choice the owner approved on 2026-12-31. It is not in the app yet. The rest of this guide describes the released look.

The shared parts are redrawn on two bases, [Untitled UI](https://www.untitledui.com/react/components) and [HeroUI](https://heroui.com/en/docs/react/components/button).

Untitled UI gives the spacing, the fine borders and the order between buttons. HeroUI gives the deep black surfaces, the soft round shapes and the pill switch.

- Improve the shared part first, then draw the page from it. A page never recolours a part.
- Give each colour one meaning, with a solid and a soft form in light and dark.
- Use red for getting something and soft green for watching now.
- Write the form in Svelte with our tokens. No React code comes into the app.

The [parts guide](../../approved-designs/parts-guide.md) maps each part to its source and gives the steps for the next one.

When a new part lands, its page and picture change in the same commit. Its line then leaves this section.
