# Baseline of HolyArrs 1.4.22, before any change of ours

Measured on 2026-12-29 on a Mac. Known failures are written down here, not fixed.

| Check | In the fork folder (path with spaces) | On a path without spaces |
|---|---|---|
| `npm ci` | passes | passes |
| Frontend build | fails in `precompress.mjs` | passes |
| Type check, lint | pass | not repeated |
| Frontend tests | 1 of 4,136 fails (`server-words`) | all 4,136 pass |
| `go vet`, structure check | pass | not repeated |
| Go tests | 54 packages pass, 2 fail, 6 stop at the 10 minute limit of Go | those 8 repeated with 25 minutes: 7 pass, 1 fails |

## What this means

- **Spaces in the path** break the build: the scripts read a folder name with `%20` in it. `TestNoBannedWords` in `core/webserver` failed for the same reason, because the build stopped before it packed the files.
- **`TestDoctorFoldersLookOnlyReadOnly`** in `internal/health` fails in both places on this Mac. The cause was not looked into.
- **Time limit:** use `make test`. The slowest package took 17 minutes while other work ran.

Build and test from a clone on a path without spaces.
