# Themes

How a theme file changes the look, where the tokens come from, and how a pick is stored.

## What a theme changes

A theme is a data file. It changes colours, type, shape and effects, nothing else.

- The palette holds 25 colour keys for each mode, light and dark. A theme may bring one mode or both.
- Type picks the display font, the UI font, the title weight, uppercase titles and title tracking.
- Shape sets the corner radius, the border width, the shadow style and how controls are drawn.
- Effects set glass, glow, a background pattern, the motion kind, particles and a logo decoration.
- Optional engine blocks go further: displayFont, edge, surface, decor, particles, backdrop and sound.
- The base mode still sets `data-theme`, so fixed light and dark colours stay right. A theme swaps values inside that mode.

## Token source and overrides

`app/frontend/src/lib/core/tokens.css` is the single token source. Every colour, size and motion value starts there.

- The built-in theme sets no palette values. The plain look already is tokens.css, so paint writes nothing for it.
- Any other theme paints CSS custom properties on the root element, per mode.
- `applyPainted` in `theme-apply.ts` clears the old custom properties first, then sets the new ones.
- Six keys follow a parent colour unless the theme sets them: accent-text, on-accent, line-strong, surface-3, scrim and inverse.
- A theme never edits tokens.css. It overrides the values the file defines.

## Theme file fields and limits

`theme-file.ts` defines the fields. `themes/schema.json` holds the limits and the fixed choices.

- The file is at most 8192 bytes. The id matches `^[a-z0-9][a-z0-9-]{0,39}$`.
- Name, author and version hold at most 40, 40 and 16 characters. The About text holds 300.
- Contact is an https link or an email address. GitHub is a plain user name.
- Colours read as hex, rgb() or hsl(). Numbers clamp to their range. Unknown keys are dropped.
- Text, text-muted and accent-text must reach a contrast of 4.5 on the page and surface-1 colours. Faint text is nudged lighter or darker until it passes.
- Fonts, shadows, controls, patterns, motion and particles come from fixed lists in the schema.
- `checkTheme` cleans a file the same way the server does, so a wrong file fails before it paints.

## Built-in and test themes

One built-in theme ships with the app. Five fixture files exist for tests.

- `BUILT_IN_IDS` in `theme-file.ts` holds only `holyarrs`. Its file is `lib/accounts/themes/holyarrs.json`.
- A pick of an id that is no longer built in falls back to the server default.
- Five fixtures stand in `lib/accounts/test-themes/`: christmas, glass, matrix, ocean and retro.
- The server keeps the same built-in list, and `app.html` keeps it for the first paint.

## Picked theme and stored keys

The pick is a small record. It lives in the browser and, when wanted, on the account.

- `ThemePick` in `theme.svelte.ts` holds the id, an own theme number, a plugin name, the mode, an accent and the colour-blind flag.
- The localStorage key `holyarrs-theme-v2` holds the pick plus the painted CSS values, so the first paint never flashes wrong colours.
- The older key `holyarrs-theme` holds the plain mode, so a rollback build still reads it.
- The key `holyarrs-theme-recent` holds up to three recent theme ids for the menu.
- A pick saves to the account with `PUT /my/theme`, unless it is device only.
- `pickKey` keeps own themes and plugin themes apart from built-ins that share an id.

## Theme switches and state hooks

A theme sets switches on the root element. Other `data-` hooks are state, not theme axes.

- `FLAGS` in `theme-apply.ts` lists the 19 switches a theme may set: glass, glow, pattern, themeMotion, colourBlind, shadow, border, titleCase, particles, particlesAmount, frosted, logo, controls, iconTiles, pickedStyle, shelfHalo, displayFit, glassLit and floatingBars.
- `app.html` allows only these names on the root element at first paint.
- State hooks are not theme axes. `data-press` and `data-pressed` give press feedback. `data-reveal` waits or shows.
- `data-input` names pointer or keyboard, set by `focus.ts`. `data-tint` paints an album colour. `data-tip` holds tooltip text.
- `data-vt-root` marks view transitions. `data-testid` marks test targets.
- `data-discreet-signin` and `data-signin-panel` belong to the sign-in screens. `data-motion`, `data-look` and `data-topbar` come from other stored keys.
- Keep the two groups apart when you read the root element. A state hook never comes from a theme file.

## Change a theme safely

A theme change reaches every page. Check it the way the app does.

- Run the file through `checkTheme` before you trust it. It drops unknown keys and clamps numbers.
- Watch the nudged list. It names every colour that was too faint to read.
- Asset paths stay relative, one folder deep, with an allowed extension. `assetOK` checks them.
- After a change to tokens.css or a theme, capture the pictures again. The source hash covers tokens.css.
- Run `node design-system/scripts/check.mjs` when you are done. It checks tokens, pages, pictures, links, routes and shape.
