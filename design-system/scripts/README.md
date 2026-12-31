# Scripts

This folder holds the helper scripts. Run every command from the root of the repository.

## Manifest and part pages

Two scripts generate the part manifest and the part pages.

### build-manifest.mjs

`node design-system/scripts/build-manifest.mjs --apply` writes `design-system/components.json` from a scan of `app/frontend/src/lib/ui`. `--check` compares the file with a fresh scan and writes nothing. With no flag the script behaves like `--check`.

The script loads `typescript` and `svelte/compiler` from `app/frontend/node_modules`. Run `npm --prefix app/frontend ci` first when they are missing. The script exits 2 and names that command.

The layer of each part comes from a frozen table inside the script. The table covers the layers `atoms`, `molecules`, `organisms` and `skeletons`.

A new part fails with `unknown part <Name>` until one line adds it to that table. The scripts hold no expected total. They print the numbers they count.

### component-pages.mjs

`node design-system/scripts/component-pages.mjs --apply` fills the generated blocks of the part pages, the layer pages and the root page. `--check` compares every page and writes nothing. `--dry-run DIR` writes skeleton pages only under `DIR`. With no flag the script behaves like `--check`.

The script reads `design-system/components.json` and `design-system/tokens/tokens.json`. The phase 003 script `tokens-export.mjs` writes the token file with its own `--apply`, `--check` and `--diff` flags. Run `node design-system/scripts/build-manifest.mjs --apply` and `node design-system/scripts/tokens-export.mjs --apply` when a file is missing. The script exits 2 and names the command.

### Marker kinds

A generated block sits between the exact marker lines `<!-- component-pages:<kind>:start -->` and `<!-- component-pages:<kind>:end -->`. The kinds are `properties`, `tokens` and `where-used` in each part page, `folder-list` in each layer page and `manifest-list` in the root page.

Write hand prose outside the markers only. The next `--apply` removes any edit made inside a marker.

A token name that `tokens.json` no longer holds moves from the token table to the local line of the block.

`--check` exits 1 and names the part file and the token. `--apply` prints `dropped token <name> in <file>` and exits 0, so the writer can inspect the name.

Both scripts read `design-system/planned.json`. They exit 1 with `planned id leaked <id>` when a planned id appears as a whole value in a generated list. Substrings never count.

## Shape and word check

`check-readme-shape.mjs` checks the shape, the links and the banned words of the design system Markdown. It writes nothing.

```sh
node design-system/scripts/check-readme-shape.mjs [--root <dir>] [paths...]
```

With no paths it checks every `.md` file under `design-system`. A path checks one file or one folder. The paths resolve against the root. `--root` sets that root. Without it the root is the repository root.

Each fault prints as `<path>:<line>: <message>`. The last line is the summary. The exit code is 0 when no issue exists, 1 on any fault, and 2 on a bad argument. A walk that finds no document fails.

```text
documents <n> with faults <f> issues <i>
```

Run the tests of the checker with the command below.

```sh
node --test design-system/scripts/test_check_readme_shape.mjs
```

### Document forms

The form of a document comes from its path under `design-system`.

| Form | Path under `design-system` | Extra rules |
| --- | --- | --- |
| Part | `components/<layer>/<part>/README.md` | Sections and a picture |
| Page | `pages/.../README.md` | Sections, a picture and front matter |
| Token | `tokens/README.md` | Sections |
| Text | every other Markdown file | None |
| Root | `README.md` | Links and banned words only |

The part layers are `atoms`, `molecules`, `organisms` and `skeletons`. A page path excludes `pages/README.md` and any `code` or `screenshots` README. The token form also covers `components/tokens/<part>/README.md`.

### Shape limits

The limits apply to the hand text of every document but the root README. Front matter, fenced code and generated blocks skip them.

- A sentence holds at most 22 words.
- A paragraph holds 2 to 40 words.
- A bullet holds 2 to 35 words.
- A table cell holds at most 25 words.
- One heading holds at most 8 bullets below it.
- A heading is at most 3 levels deep.
- Hand text holds no semicolon and no em dash.

### Counting

A word is a run without spaces that holds a letter or a digit. A code span counts as one word. A link counts as the words of its text. An image counts as none.

A sentence ends at `.`, `!`, `?` or `:` followed by a space or the end of its block. So `Button.svelte` and `1.4.26` do not end a sentence. A table cell and a bullet are each their own block.

A paragraph is a run of text lines between blank lines. It is no heading, list, table, image or fence.

A bullet is a `-`, `*` or `+` item or a numbered item. A bullet belongs to the nearest heading above it.

### Section lists

Part, page and token docs hold their `##` sections in a fixed order. A required section must be present. An optional section may be absent. Every present section follows the order below. Any other `##` heading fails.

The part list holds 11 sections. Seven are required. `Variants`, `Sizes`, `Behaviour` and `Notes for engineers` are optional.

```text
When to use it
Anatomy
Variants
Sizes
States
Behaviour
Keyboard and screen reader
Properties
Tokens
Where it is used
Notes for engineers
```

The page list holds 8 sections. The first four are required. The last four are optional.

```text
What you can do
Layout
Window width
States
Rules
Keyboard and screen reader
Change this page
More about this page
```

The token list holds 4 sections. The first two are required. `Rules` and `Change it safely` are optional.

```text
When to use it
What it holds
Rules
Change it safely
```

### Picture and front matter

A part or page doc holds a picture before its first section. The picture target must exist.

A page doc holds the front matter keys below with a non-empty value. Part and token docs need no key.

```text
title
description
route
```

### Links

Every relative link and image target must exist. The target resolves from the document folder. A `#fragment` or `?query` suffix is stripped first. A target outside the repository root fails.

External URLs are skipped, and so are `mailto:`, `tel:`, `data:` and pure `#anchor` targets. Links inside fenced code and inline code are skipped. Links in generated blocks and front matter are checked.

### Banned words

The banned words are the 14 words of `app/backend/cmd/holyarrs/words_test.go`. The match uses word boundaries and is case sensitive. Hand text is checked.

Front matter, fenced code, inline code and generated blocks are skipped. The test file parses the Go source and fails when the lists differ.

## Folder links and route coverage

Two scripts keep the page folders and the code links in step with the app. Both take `--root <dir>` for tests, and both run from the root of the repository.

### check-pages.mjs

`node design-system/scripts/check-pages.mjs` walks every `+page.svelte` under `app/frontend/src/routes` and compares the routes with `design-system/pages/pages.json`. It refuses two pages with one name and a code file that no pattern names.

Group folders in parentheses stay out of the URL. The root route maps to the folder `home`. Dynamic segments keep their brackets.

It prints `routes <R> pages <P> ok` and exits 0 on a match. Otherwise it prints one line per issue and `routes <R> pages <P> issues <I>`, and exits 1. A bad flag exits 2.

`--write` fills the manifest from the walk. An existing entry keeps its hand-set name and patterns. A new entry takes the last fixed segment of its route in sentence case.

A pattern joins the default list only when it matches a real file. The check fails on a pattern that matches nothing. A name with a banned word is reported for a person to replace.

### component-links.mjs

`node design-system/scripts/component-links.mjs --check` checks the folders that the two manifests name. READMEs and pictures must be real files. Code stands as a relative symlink to its source.

The generated lists sit between `component-pages:folder-list` markers, and hand prose outside the markers stays. It prints one line per fault and exits 1, or `links ok` and exits 0.

`--apply` creates what is missing and repairs links and generated lists. It never deletes a real file and never overwrites a hand-written README.

A real file where a link belongs is replaced only when its text equals the link target. That is how git writes a link without symlink support. It prints `applied <N> changes`.

`--older` reads git history and lists the pictures whose sources changed after the picture bytes were committed. It prints `no older pictures` when none is older, and exits 0. It exits 2 when git is missing.

A git clone on a system without symlink support checks links out as text files. Run `git config core.symlinks true` and `--apply` to repair them.

## One driver check

`check.mjs` runs every design system check in one fixed order. It stops at the first failure and names that step. A step whose script is missing fails, it is never skipped.

```sh
node design-system/scripts/check.mjs
```

On success the last line is below and the exit code is 0.

```text
design check: ok
```

On a failure the last line names the step and the exit code is the step code.

```text
design check: failed at <name>
```

The steps run in this order. Later phases add their steps inside the one list of `check.mjs`.

```text
1 tokens: design-system/scripts/tokens-export.mjs --check
2 manifest: design-system/scripts/build-manifest.mjs --check
3 pages: design-system/scripts/component-pages.mjs --check
4 pictures: design-system/scripts/capture-screenshots.mjs --check
5 links: design-system/scripts/component-links.mjs --check
6 routes: design-system/scripts/check-pages.mjs
7 shape: design-system/scripts/check-readme-shape.mjs
```

Review note 002 forbids an edit to `app/frontend/package.json` and `docs/dev`. No npm script is added. The one command is the driver above.

## Icon check

One script checks the icon set against the code. `node design-system/scripts/check-icons.mjs` reads the names from `app/frontend/src/lib/ui/Icon.svelte`, scans `app/frontend/src` for literal icon names and reads the rows of [the icon list](../assets/icons.md).

It prints `icons 93 ok` and exits 0 when the code, the uses and the list agree. Otherwise it prints one fault line per problem, then `issues <N>`, and exits 1. A usage error exits 2.

The script never writes. Tests point it at a fixture root, and `test_check_icons.mjs` beside this file runs those fixtures with `node --test`.

Later phases fill this folder.

## Capture the page pictures

`capture-screenshots.mjs` photographs every route of the app. It records hashes in `../pictures.json`, so a later check can prove whether a picture is current.

- `node design-system/scripts/capture-screenshots.mjs --apply` captures the pictures. It starts the throwaway app of `app/tests/setups/design-system.mjs` itself.
- Set `HA_URL`, `HA_USER` and `HA_PASS` to use a running app instead. An address that is not loopback is refused with exit 2.
- `node design-system/scripts/capture-screenshots.mjs --check` compares the hashes of the sources and pictures. It starts nothing and writes nothing.
- `--only <page folder>` limits both commands to one route, such as `--only home`.

### Four pictures per route

The pictures stand under `pages/<route>/screenshots/`.

| Files | Window |
| --- | --- |
| `desktop-light.png`, `desktop-dark.png` | 1440x900 |
| `phone-light.png`, `phone-dark.png` | 390x844 |

- A picture over 2 MB fails the capture.
- A page that does not settle within 20 seconds fails with its route name. The ready rule also asks for `#main`, because the app mounts after the load event.
- The script then waits up to eight seconds until the main text stops changing.
- It waits up to five seconds until a visible video shows its first frame.
- Those two last waits never fail the shot.
- Right before the picture the ready rule is checked again. A loading mark that came back during the waits fails the shot after two re-settles.
- A plain coloured field in place of a poster, wide or square picture fails the shot after four re-checks. So does an artist photo field. Circle fields for people and `/dev/ui` stay exempt.
- The whole notices container `.toasts` goes away before the picture, with its "+n more" button. This happens again after every wait, so no toast is captured.

### Routes with a special address

`/login` and `/invite/[token]` are captured signed out. Five routes answer with another address and are captured there.

| Route | Captured at |
| --- | --- |
| `/account` | `/settings/account` |
| `/settings/logs` | `/health?tab=logs` |
| `/downloads/decide` | `/downloads?show=problems.decide` |
| `/downloads/groups` | `/downloads/history?tab=groups` |
| `/downloads/turned-down` | `/library/turned-down` |

### The throwaway app

The install lives in `app/tests/.tmp-design-system`, which git ignores. It holds real, well-known titles under the made-up ids of the fakes, one owner and one invite.

It talks only to the fake services of `app/tests/fakes` through the proxy of `app/tests/setups/design-system-fakes.mjs`, and to the plugin test server.

The proxy answers with the real facts of `app/tests/setups/design-system-titles.json` and serves pictures from the ignored `app/tests/.tmp-art` folder. `run.json` in the install folder holds the address, the account and one sample address per route with a parameter.

The app picks the rows of a genre page by the UTC day. Under 12 rows the page stays empty.

The setup prints a warning on such a day. Keep the old pictures of `music/genre/[slug]` then, and take the page with `--only` later.

Before each picture the script replaces the paths, the host name and the addresses of the machine with made-up text.

### The hash rule

- `sourceHash` covers the files of the route and every local file they import. It also covers `app/frontend/src/lib/core/tokens.css`.
- `imageHash` covers the bytes of the picture.
- Layout files are not followed. After a layout or shell change, capture again with `--apply`.

The field `sources` of an entry names a set in the top-level object `sourceSets`, so each path stands there once. A set can include other sets, such as `shared`.

Read the full list with `sourcesOf(sourceSets, name)` from `capture-screenshots.mjs`.

Run the tests with `node --test design-system/scripts/test_capture_screenshots.mjs`.

## Capture the part pictures

`part-preview.mjs` serves one lib/ui part at a time with sample content. It needs no HolyArrs server. The `$app` modules resolve to stubs under `../preview/stubs`, and fetch answers from the fixtures under `../preview/fixtures`.

- `node design-system/scripts/part-preview.mjs --list` compares `../components.json` with the fixtures. It prints `parts <n> fixtures <n>`, or one line per missing or extra name and exits 1.
- `--layer <name>` limits the list to one layer.
- With no flag the script starts the preview on 127.0.0.1 at `HOLYARRS_DS_PARTS_PORT`, default 18931.

### The fixture rule

Each layer file under `../preview/fixtures` exports one object keyed by component name. Every part in `../components.json` needs one entry. A missing or extra name fails `--list`.

A fixture holds these fields.

| Field | Meaning |
| --- | --- |
| `props` | The prop values of the part |
| `snippets` | Map of snippet name to plain text, `{ html }` or a function that returns markup. Raw markup has one root element, later ones are dropped |
| `frame` | `content` crops to the part. `viewport` keeps the window |
| `api` | Map of `METHOD /path` to the answer fetch returns |
| `backdrop` | Draws the part on a made-up gradient picture, for parts that belong on art |
| `box` | `{ width, height }` gives the part a box to fill, for parts whose roots are absolute. `art: true` paints the made-up gradient on the box itself |
| `wide` | Gives the part the width a page gives it |
| `variants` | List of `{ name, props, snippets, width }`, mounted side by side, each under its name |
| `press` | A selector the capture clicks before the shot, for parts that open on a press |
| `crop` | A selector the shot crops to, instead of the drawn box |
| `allow` | Excuses one per-view check, with the reason as the value. A view kind (`phone`, `desktop`, `light`, `dark`) may hold its own map |
| `empty` | A reason the part draws nothing on its own. The gallery shows the reason as a line of text |

All names, titles and pictures are invented. Pictures are `data:` gradients.

A fetch call the `api` map does not name fails the capture with the part name and the address. A part that throws, logs a console error or draws nothing also fails.

The `empty` field is the only exception, and it needs a reason.

### One gallery per part

`capture-screenshots.mjs --apply --parts` captures one gallery PNG per part. `--only <Part>` captures one part, such as `--only Button`. Neither needs `HA_URL`.

The gallery stands at `components/<layer>/<gallery>/<gallery>.png`. It joins four shots into one sheet: light above dark, desktop left of phone. Each view has a small label above it.

A `content` frame crops each shot to the drawn box with 24px around it. Shadows and focus rings stay inside. A part taller than the window grows the window first, so no shot cuts the part.

Both views of a row get the same height. The space around a shorter shot takes the page colour of its mode. A `viewport` frame keeps the whole window.

Each view must pass three checks against the page colour of its mode.

With `faint`, enough pixels must differ from the page. With `edge`, no drawn pixel may touch the edge of the view.

With `small`, the part must fill at least a tenth of the view's width or height.

A fixture may excuse a check through `allow`. The value is the reason.

The ledger entry has `kind` `part`, `route` null, `mode` `both` and `viewport` `both`. Its sources are the part file, every local file it imports, `tokens.css`, `app.css` and the layer fixture file.

`--check` names a part without an entry as `missing <Part>` and an entry without a part as `unknown <file>`.

Run the tests with `node --test design-system/scripts/test_part_preview.mjs design-system/scripts/test_capture_screenshots.mjs`.

### One states table per part

A fixture field `states` names a second picture, captured right after the gallery. The form is described in `../preview/README.md` with a worked example.

The table stands at `states/<layer>/<gallery>-states.png` with a `.json` sidecar. Its ledger entry has `kind` `part-states`. Its sources add the sidecar, the preview harness files and the art files the fixture names.

- `--check` fails when a state or value in the code is neither listed nor excused.
- It fails on a missing or stale picture, and on a state cell equal to its rest cell.

A part with states in its code but no table yet is listed as `still to do <Part>`. The list does not fail the check. `--strict` fails on it, so one layer can land before the next.
