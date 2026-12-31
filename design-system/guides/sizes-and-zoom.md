# Sizes and zoom guide

This guide explains the size tokens and the width rules. It covers type, space, shape, layout, the phone width and the zoom of the login and invite panels.

## When to use it

Read this guide before a change touches a size, a spacing or a width rule. Name a token instead of a value. The [token export](../tokens/tokens.json) holds every value, so this guide names tokens and links the export.

## Unit

Every size is in rem, and 1rem is 16px. Sizes then follow the text size a person set in the browser. The owner chose this on 2026-12-31.

These stay in px:

- Lines: borders, outlines, rings, strokes and anything of 1px or less
- Corners of any box
- The widths in media and container queries, because the scripts compare them with the window

| Place | How it gets to rem |
| --- | --- |
| Our own files, mockups and `tokens.css` | Written in rem |
| Files of HolyArrs itself | They keep px in the source. The build rewrites them (`app/frontend/px-to-rem.ts`), so an update of HolyArrs still merges |
| A size that a script measures | Stays in px, as it comes from the screen |

`node design-system/scripts/px-to-rem.mjs <file or folder>` rewrites our own files, and `--check` names each size that is still in px. Run it on `tokens.css` after each update of HolyArrs.

A script reads a size token with `cssPx` from `app/frontend/src/lib/core/motion.ts`. A plain number from a rem value would be 16 times too small.

## Type

The type scale runs from `--t-large-title` down to `--t-caption`. Each step is a font shorthand and pairs with a tracking token, such as `--t-title1` with `--t-title1-track`.

Titles use the display stack and body text uses the UI stack. Older names stay as aliases, so existing pages keep working.

They run from `--text-xs` to `--text-3xl`, with `--leading` beside them and the weight tokens `--weight-regular`, `--weight-medium`, `--weight-semibold` and `--weight-bold`.

Small labels keep one size per kind, so labels side by side always line up. `--pill-h` serves a state or a short fact with a dot or an icon. `--tag-h` serves a fact about a file or a title.

`--count-h` serves a number on a button, a tab or a heading. Each kind also has pad, radius and font tokens, such as `--pill-pad` and `--pill-font`.

## Space

The space scale sits on one even grid. Every step is a whole multiple of `--s-1`, and the export lists the steps that exist, from `--s-1` to `--s-16`.

`--gutter` sets the inline margin of the page. `--shelf-gap` sets the gap between shelf items, so item widths can subtract it.

## Shape

`--radius-scale` rounds every corner at once. `--r-sm`, `--r-btn`, `--r-card`, `--r-panel` and `--r-modal` scale from it, and `--tag-r` scales too. `--r-pill` stays a full pill, so a pill keeps its shape at any scale.

`--border-w` sets the hairline width for edges and rings.

## Layout

`--tap` holds the minimum touch target size. `app.css` gives controls that minimum height, so a finger always lands on a target.

`--sidebar-expanded` and `--sidebar-collapsed` set the two sidebar widths. `--rail` and `--sidebar` alias them, so older code keeps working.

`--topbar` sets the top bar height. `--topbar-ctl` sets the control size inside it, and `--topbar-in` derives from `--topbar-ctl`.

`--poster-ratio` and `--wide-ratio` set the shapes of poster and wide artwork.

## Phone width

The app treats a window under 768px wide as a phone. `app/frontend/src/app.css` writes phone rules in max-width queries and wider rules in min-width queries.

Both sides of the line stay in one file.

`app/frontend/src/lib/core/motion.ts` answers the same question in code. Its `phone` helper reads the window width, so script and style agree.

On a phone, fields keep text at 16px or more. The comment in `app.css` says iOS zooms in on a focused text field under 16px and stays zoomed. The rule prevents a stuck zoom.

## Zoom on large screens

The login and invite panels zoom on very large screens. `app/frontend/src/routes/login/+page.svelte` and `app/frontend/src/routes/invite/[token]/+page.svelte` each set a page local step and apply the CSS `zoom` property.

The panel width divides by the step, so the visual width stays clamped while type and inputs scale on big screens.

The step is page local, not a design token. It stays out of `tokens.css` and the export, so change it in the page file.

Each step names its multiplier and the minimum window as width by height.

| Page | Steps |
| --- | --- |
| `routes/login/+page.svelte` | 1.08 at 1600x760, 1.2 at 2200x1000, 1.32 at 3000x1300 |
| `routes/invite/[token]/+page.svelte` | 1.08 at 1600x760, 1.2 at 2200x1000 |

## Rules

- Write a new size in rem. Only lines and corners are in px.
- Name a token instead of a value, so a theme or mode change reaches your code.
- Check a layout at phone width, because the app switches rules under 768px.
- Keep a page local step in its page file, because it is not a token.

## Related

- [The visual language guide](visual-language.md) explains tokens, themes and flags.
- [The controls guide](controls.md) explains the shared controls.
- [The token guide](tokens.md) explains tiers, aliases and overrides.
- [The token export](../tokens/tokens.json) holds every value per mode.
