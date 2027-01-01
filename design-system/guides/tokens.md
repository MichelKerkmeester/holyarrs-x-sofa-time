# Token guide

This guide explains how the design tokens of HolyArrs work. It covers token use, aliases, look overrides, theme overrides and state hooks.

## When to use it

Read this guide when a change touches a colour, a size, a duration or a shape. Every value comes from `app/frontend/src/lib/core/tokens.css`. Do not hardcode a value in a page. Use the token that already holds it.

The generated export `design-system/tokens/tokens.json` lists every token with its values per mode and per look. `design-system/tokens/README.md` describes the export format and the commands that regenerate it.

## What it holds

### Tiers

Tokens sit in tiers. The base tier stands in the first `:root` block. It holds values that stay the same in both modes, like the font stacks, the space scale and the motion durations.

The mode tiers hold the palette. Light stands under `:root, [data-theme='light']` and is the default. System dark stands under `@media (prefers-color-scheme: dark)` with `:root:not([data-theme='light'])`. Explicit dark stands under `:root[data-theme='dark'], [data-theme='dark']`.

`app/frontend/src/lib/accounts/theme.svelte.ts` follows the system until the person picks a mode. `app/frontend/src/lib/accounts/theme-apply.ts` then sets `data-theme` on the root element.

One token shows why the modes differ. `--on-accent` is the text colour on an accent fill. Light sets it to `#ffffff`. Explicit dark sets it to `#000000`.

System dark declares no own value, so it falls back to the base value `#fff` from the last `:root` block. System dark `--on-accent` is `#fff` and explicit dark `--on-accent` is `#000000`.

### Aliases

The alias tier stands under `:root, [data-theme]`. An alias points at a themed value, such as `--ha-red` pointing at `var(--accent)`. The block also matches any element with `data-theme`, so a nested wrapper resolves the alias against its own colours.

### Look overrides

A look override flips token values when a flag stands on the root element. `app/frontend/src/lib/accounts/theme-apply.ts` sets flags such as `data-glow`, `data-border`, `data-shadow`, `data-glass`, `data-frosted`, `data-particles`, `data-controls` and `data-theme-motion`.

With no flag set, no override applies and the look is exactly `tokens.css`. For example `:root[data-glow]` sets `--glow` to `1`.

The flag `data-look` works differently. `app/frontend/src/lib/core/look.svelte.ts` sets `data-look='minimal'` for the minimal look. The glass and frosted blocks exclude `[data-look='minimal']`, so those effects step off in the minimal look.

### Theme overrides

A theme pack sits above `tokens.css`. `app/frontend/src/lib/accounts/theme-file.ts` cleans a theme file against `app/frontend/src/lib/accounts/themes/schema.json`, the same schema the server uses. The schema lists the palette keys a theme may set, among them `bg`, `surface-1`, `text`, `accent` and `on-accent`.

`theme-apply.ts` turns a checked theme into CSS values per mode. It paints them as inline custom properties on the root element, next to the flags above.

The base mode still sets `data-theme`, so a theme only swaps the palette inside that mode.

### State hooks

State hooks are not theme axes. A theme axis such as `data-theme` or `data-glow` stands on the root element and changes token values everywhere. A state hook styles one element while it happens.

The `press` action in `app/frontend/src/lib/core/motion.ts` sets `data-press` and `data-pressed` on the element being pressed. The `reveal` action in the same file sets `data-reveal='wait'` and then `data-reveal='in'`.

These hooks read tokens such as `--press` and `--rise` but never change them.

Reduced motion works in two places with the same effect. The device setting answers `@media (prefers-reduced-motion: reduce)`. The in-app switch sets `data-motion='reduce'` on the root element through `app/frontend/src/lib/accounts/motion-pref.svelte.ts`. Both zero the durations.

## Rules

- `tokens.css` is the only token source. Theme packs sit above it.
- Do not edit `design-system/tokens/tokens.json` by hand. Regenerate it.
- A trailing `!important` sets priority, not value, so the export leaves it out.
- Comments are stripped before counting. A plain text search counts one name more than the export does.
- An unknown selector block fails the export and is named. No token is left out silently.

## Change it safely

1. Change `app/frontend/src/lib/core/tokens.css`.
2. Run `node design-system/scripts/tokens-export.mjs --apply` to rewrite the export.
3. Run `node design-system/scripts/tokens-export.mjs --check` and `node design-system/scripts/tokens-export.mjs --diff`. Both write nothing.
4. Run `node --test design-system/scripts/test_tokens_export.mjs`.
5. Update this guide when a token rule changes, and update the code skill pointer in `sk-code--holyarrs/sk-code-app/references/frontend/ui-tokens-rtl-a11y.md` in the same change.

The theme guide stands in [`themes.md`](./themes.md). This guide covers the token side of theme overrides.
