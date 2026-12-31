# Start here

Use this page when you change one thing in the design system. Run every command from the root of the repository. The pinned release is 1.4.26.

## Change a thing

| I want to change | Open | Look with |
| --- | --- | --- |
| A shared part | [components.json](components.json) | [components/](components/) |
| A page | [pages/pages.json](pages/pages.json) | [pages/](pages/) |
| A token | [tokens/tokens.json](tokens/tokens.json) | [the token guide](guides/tokens.md) |
| A planned part | [planned.json](planned.json) | [planned.md](planned.md) |
| A guide | [guides/README.md](guides/README.md) | [guides/](guides/) |
| Keep the folder true | [guides/keeping-it-true.md](guides/keeping-it-true.md) | [guides/](guides/) |
| Move to a newer release | [guides/releases.md](guides/releases.md) | [version.json](version.json) |
| Show that a page or block is loading | [page-loader](components/organisms/page-loader/README.md) | [skeleton](components/atoms/skeleton/README.md) and [the skeleton pages](components/skeletons/README.md) |
| Show that there is nothing yet | [empty-state](components/molecules/empty-state/README.md) | [EmptyState.svelte](../app/frontend/src/lib/ui/EmptyState.svelte) |
| Show that loading failed | [load-error](components/molecules/load-error/README.md) | [LoadError.svelte](../app/frontend/src/lib/ui/LoadError.svelte) |
| Ask yes or no | [ask.svelte.ts](../app/frontend/src/lib/ui/ask.svelte.ts) | [the controls guide](guides/controls.md) |
| Ask for the password again | [confirm](components/organisms/confirm/README.md) | [Confirm.svelte](../app/frontend/src/lib/ui/Confirm.svelte) |
| Say what happened and offer Undo | [toasts.svelte.ts](../app/frontend/src/lib/core/toasts.svelte.ts) | [the controls guide](guides/controls.md) |

## Commands

- `node design-system/scripts/check-icons.mjs` checks icon names against the code and the list.
- `node --test design-system/scripts/test_check_icons.mjs` runs the icon checker tests.
- `node design-system/scripts/tokens-export.mjs --check` checks the token export against its source.
- `node design-system/scripts/build-manifest.mjs --check` checks the part manifest against a fresh scan.
- `node design-system/scripts/component-pages.mjs --check` checks the generated blocks of the part pages.
- `node design-system/scripts/check-readme-shape.mjs` checks doc shape, links and banned words.
- `node design-system/scripts/check.mjs` runs every design check in one fixed order.
- `node design-system/scripts/check-version.mjs` checks the release pin, and the Refresh step of [guides/keeping-it-true.md](guides/keeping-it-true.md) rewrites the manifest, pages, links and pictures.

## Limits

- If a change alters a screen or a rule, update `design-system/` and `sk-code--holyarrs/` in the same change. Put both in one commit, so the docs and the skill never disagree.
- Never edit a file of HolyArrs itself. `app/`, `docs/` and `deploy/` stay at the pinned release, so a move to a newer release has no upstream edit to conflict.
- The icon check never writes. Add a missing icon row in the same commit as the icon, so the list and the code agree.
