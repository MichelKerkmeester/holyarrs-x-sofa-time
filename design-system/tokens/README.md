# Tokens

This folder holds the exported design token files.

## When to use it

Read this folder when a change touches a token value, or when a doc or a part page needs to show one. The guide `design-system/guides/tokens.md` explains how tokens, aliases and theme overrides work.

## What it holds

`tokens.json` is the generated export of `app/frontend/src/lib/core/tokens.css`. It holds 186 tokens and 362 declarations at release 1.4.26.

### Top level fields

- `$description` says the file is generated and never edited by hand.
- `source` names the token source.
- `holyarrsVersion` comes from the `VERSION` file.
- `counts` holds `lines`, `declarations` and `tokens`, computed at run time.
- `contexts` maps each context id to its selectors and its kind. Kinds are `mode`, `alias`, `override` and `look`.
- `tokens` maps each custom property name to its entry, sorted by name.

### Token entry fields

- `$type`, one of `color`, `dimension`, `duration`, `cubicBezier`, `fontFamily`, `font`, `shadow`, `number` or `string`.
- `base`, `light`, `systemDark` and `dark`, the effective value per mode. A mode falls back to the alias value and then to the base value.
- `alias`, the value declared in the alias block, else null.
- `overrides`, the override and look contexts that declare the token, with their last value.
- `declaredIn`, the contexts that declare the token, in source order.
- `references`, the token names its values point at, sorted.

## Rules

- `app/frontend/src/lib/core/tokens.css` is the only token source.
- do not edit `tokens.json` by hand. Regenerate it with the command below.
- Comments are stripped before counting, so a name inside a comment is not counted.
- A trailing `!important` sets priority, not value, so the export leaves it out.
- An unknown selector block fails the export with exit 1 and is named. No token is left out silently.

## Change it safely

Run these from the root of the repository.

1. Change `app/frontend/src/lib/core/tokens.css`.
2. Run `node design-system/scripts/tokens-export.mjs --apply` to rewrite `tokens.json`.
3. Run `node design-system/scripts/tokens-export.mjs --check`. It writes nothing and exits 1 when the export is stale.
4. Run `node design-system/scripts/tokens-export.mjs --diff`. It writes nothing and prints one line per changed token.
5. Run `node --test design-system/scripts/test_tokens_export.mjs`.
