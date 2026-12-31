# Pictures

Where the page pictures live, how they are captured, and how the ledger tracks them.

## Where pictures live

Each route keeps its pictures next to its page document.

- Page pictures stand in `design-system/pages/<route>/screenshots/`.
- Part pictures stand in the part's own folder under `design-system/components/`.
- The ledger file `design-system/pictures.json` lists every picture with its hashes.
- Never edit a PNG by hand. Capture it again with the script.

## The four-picture set

Every route has four pictures. Two window sizes times two colour modes.

- `desktop-light.png` and `desktop-dark.png` are 1440 by 900 pixels.
- `phone-light.png` and `phone-dark.png` are 390 by 844 pixels.
- The 89 routes make 356 pictures in the ledger.
- A picture over 2 MB fails the check.
- The capture waits 20 seconds for the page to settle. It fails with the route name when the page never settles.
- Then it waits up to 8 seconds until the main text stops changing.
- It waits up to 5 seconds for the first frame of a visible video. These last two waits never fail.

## Throwaway demo install

`capture-screenshots.mjs --apply` starts a throwaway app itself, or uses one you point it at.

- The throwaway install lives in `app/tests/.tmp-design-system`, which git ignores.
- `app/tests/setups/design-system.mjs` builds it from this repo with fake services from `app/tests/fakes` and a plugin test server.
- It listens on 127.0.0.1 only. The made-up owner is `demo.owner` with a fresh random password.
- Demo data goes in through the app's own API.
- Before each picture the script replaces machine paths, the host name and addresses with made-up text.
- Set `HA_URL`, `HA_USER` and `HA_PASS` to use a running app instead. A non-loopback address is refused with exit 2.
- `--check` only compares hashes. It starts nothing.

## Source hashes

`pictures.json` is the ledger. It holds a schema version, named source sets and the picture list.

- Each entry names the kind, the route, the file, the mode and the viewport.
- It also names the source set, both hashes, the width and the height.
- `sourceHash` covers the route's files, every local file they import, and `lib/core/tokens.css`.
- `imageHash` covers the picture bytes.
- Layout files are not followed. Recapture with `--apply` after a layout or shell change.
- The `sources` field names a set in the top-level `sourceSets` list.

## Recapture one page

The `--only` flag limits both `--apply` and `--check` to one page folder, such as `--only home`.

Some routes are captured at a different address than their folder suggests.

| Folder | Captured at |
| --- | --- |
| `login` and `invite/[token]` | signed out, at their own address |
| `account` | `/settings/account` |
| `settings/logs` | `/health?tab=logs` |
| `downloads/decide` | `/downloads?show=problems.decide` |
| `downloads/groups` | `/downloads/history?tab=groups` |
| `downloads/turned-down` | `/library/turned-down` |

## Staleness and the older report

Two checks tell you when a picture no longer matches its sources.

- `capture-screenshots.mjs --check` compares the stored hashes with fresh ones. It is step 4 of `check.mjs`.
- `component-links.mjs --older` reads git history. It lists pictures whose sources changed after the picture bytes were committed.
- It prints `no older pictures` and exits 0 when nothing is stale. It exits 2 when git is missing.
