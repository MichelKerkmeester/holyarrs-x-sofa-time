# Keeping it true

How to keep this folder true after a code change. Run every command from the root of the repository. See [releases.md](releases.md) for a release move.

## The same commit rule

A code change and its docs land in the same commit. Code, README, tokens or manifest and picture change together.

When a shared rule changes, update `sk-code--holyarrs/` in the same change too. Put both in one commit, so the docs and the skill never disagree.

## Change types

Name the type of your change before you start.

- A token change moves a value in `app/frontend/src/lib/core/tokens.css`.
- A part change moves a file in `app/frontend/src/lib/ui`.
- A page change moves a route folder under `app/frontend/src/routes`.
- A route change adds or removes an address.
- An icon change moves the path data in `Icon.svelte`.
- A theme change moves the look flags or their token blocks.
- A word change moves a line in the English message files.

## Commands

- `node design-system/scripts/check.mjs` runs every design check in one fixed order.
- `node design-system/scripts/component-links.mjs --older` lists pictures whose code changed after their bytes.
- `git diff <old-tag>..<new-tag> -- app/frontend/src/lib/core/tokens.css app/frontend/src/lib/ui app/frontend/src/routes app/frontend/src/lib/core` scopes a release diff to the design surface.

## Generated files

Generated writes stay inside `design-system/`. Never hand-edit a generated marker block. The marker names the script that owns the block, so regenerate with that script.

## Stale pictures

A picture goes stale when its source code changes after its bytes were captured. `node design-system/scripts/component-links.mjs --older` lists the stale pictures. Recapture them with `node design-system/scripts/capture-screenshots.mjs --apply`. Commit the new pictures with the code change.

## Refresh step

This is the one refresh step for interface changes. Run it from the repository root, from a path without spaces. Once per machine first: `npx --prefix app/frontend playwright install chromium`.

```sh
npm --prefix app/frontend ci
npm --prefix app/frontend run build
node design-system/scripts/build-manifest.mjs --apply
node design-system/scripts/component-pages.mjs --apply
node design-system/scripts/component-links.mjs --apply
node design-system/scripts/capture-screenshots.mjs --apply
node design-system/scripts/check-icons.mjs
node design-system/scripts/check.mjs
```

The manifest, the part pages, the links and the pictures are written with `--apply`.

`capture-screenshots.mjs --apply` starts the throwaway demo install of `app/tests/setups/design-system.mjs` by itself. No app has to run and `HA_URL` stays unset.

Icons have no `--apply`. A new name is added by hand inside the index markers of `assets/icons.md`. `check-icons.mjs` proves it.

The changed `components.json`, part READMEs, `pictures.json` and `screenshots/` folders are committed with the change.
