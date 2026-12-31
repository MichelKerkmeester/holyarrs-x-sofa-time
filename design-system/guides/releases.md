# Releases

How to move this folder to a newer HolyArrs release. Run every command from the root of the repository.

## Release baseline step

The release baseline step is the short loop after a release move. Set `design-system/version.json` to `VERSION` and the release commit. Run `node design-system/scripts/check.mjs`. Recapture stale pictures with `node design-system/scripts/capture-screenshots.mjs`. Inspect the release diff with `node design-system/scripts/release-diff.mjs <old-tag>..<new-tag>`.

```sh
git diff <old-tag>..<new-tag> -- app/frontend/src/lib/core/tokens.css app/frontend/src/lib/ui app/frontend/src/routes
```

## Baseline bump steps

1. Set `holyarrsVersion` and `sourceCommit` in `design-system/version.json`.
2. Run `node design-system/scripts/check-version.mjs`.
3. Run `node design-system/scripts/release-diff.mjs <old-tag>..<new-tag>`.
4. Run `node design-system/scripts/component-links.mjs --older`.
5. Recapture the stale pictures with `node design-system/scripts/capture-screenshots.mjs --apply`.
6. Update the hand prose that the release moved.
7. Archive the page folders of removed routes.
8. Run `node design-system/scripts/check.mjs`.

## Conflict rule

`fork/repin.sh` aborts the move and restores the tree on a conflict. Fix the conflict by hand on a branch. Re-read the changed files before you edit them. Never overwrite upstream text with old docs.
