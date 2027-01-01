---
title: "Generated files of HolyArrs 1.4.26"
description: "Each generated file of the HolyArrs fork, the command that writes it and the check that fails when it is stale. Regenerate after a release move, never hand-merge."
trigger_phrases:
  - "holyarrs generated files"
  - "holyarrs openapi.json update command"
  - "holyarrs snapshot update command"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Generated files of HolyArrs 1.4.26

Open this file when a command output looks old after a move or a route change. Run every command from the root of the repository unless the section says otherwise.

---

## 1. OVERVIEW

### Purpose

The file lists every generated file of the fork with the command that writes it and the check that fails when it is stale, so a stale output is made again instead of merged by hand. A generated file is written by a command, never by hand.

### When to Use

- A change touches a route, a permission, a message line or a migration.
- A test fails because a committed generated file and the code disagree.
- A release move just finished and snapshots must be made again.

---

## 2. AFTER A RELEASE MOVE

After a release move with `fork/repin.sh`, make every generated file again with its command. Never merge a generated file by hand. Each section below names the command that writes the file.

---

## 3. THE BUILT WEB APP: `app/frontend/dist`

`npm --prefix app/frontend run build` writes the web app into `app/frontend/dist` [SOURCE: app/frontend/package.json:9]. The make target `ui` runs the same build after `npm --prefix app/frontend ci` [SOURCE: Makefile:6-9]. The Go server embeds the folder with `//go:embed all:dist` [SOURCE: app/frontend/embed.go:16]. Go tests that serve the app need a fresh build first. Git ignores the build output but keeps `app/frontend/dist/.gitkeep` tracked [SOURCE: .gitignore:16-17].

The build script also runs `scripts/check-words.mjs` and `scripts/precompress.mjs` after `vite build` [SOURCE: app/frontend/package.json:9]. The phone audit command `test:e2e:phone-audit` runs the build first, so it always tests a fresh `dist` [SOURCE: app/frontend/package.json:16].

---

## 4. THE VENDORED PLAYER: `app/frontend/static/vendor/hls-<version>.min.js`

`node scripts/vendor-hls.mjs` copies the pinned hls.js into `static/vendor/` under the name `hls-<version>.min.js` [SOURCE: app/frontend/scripts/vendor-hls.mjs:9-12]. The web build runs this script first [SOURCE: app/frontend/package.json:9]. The version comes from the `hls.js` dependency. Git ignores `static/vendor/` [SOURCE: app/frontend/.gitignore:5].

---

## 5. THE LANGUAGE PACKS: `lang-out/*` AND `src/lib/core/i18n/packs/fit.json`

`node scripts/pack-lang.mjs` writes one file per language into `lang-out/` [SOURCE: app/frontend/scripts/pack-lang.mjs:3]. It also writes `fit.json` into `src/lib/core/i18n/packs/` [SOURCE: app/frontend/scripts/pack-lang.mjs:6]. Both the dev server and the build run the script [SOURCE: app/frontend/package.json:8-9]. Run it from `app/frontend`. Git ignores both output folders [SOURCE: app/frontend/.gitignore:7-9].

---

## 6. THE SERVER LINES: `src/lib/core/i18n/messages/en/server-lines.json`

`node scripts/server-words.mjs` writes the English lines the server sends into `server-lines.json` [SOURCE: app/frontend/scripts/server-words.mjs:1]. Run it from `app/frontend` and review the diff by hand [SOURCE: app/frontend/scripts/server-words.mjs:5]. `node scripts/server-words.mjs --check` writes nothing and fails when the server sends a line the file lacks [SOURCE: app/frontend/scripts/server-words.mjs:6-7]. The i18n tests run that check.

---

## 7. THE API CONTRACT: `app/backend/cmd/holyarrs/openapi.json`

`go generate ./app/backend/cmd/holyarrs` rewrites `openapi.json` from the code [SOURCE: app/backend/cmd/holyarrs/openapi.go:15]. The generate directive runs `go test -run TestOpenAPIGenerated -update .` inside the package [SOURCE: app/backend/cmd/holyarrs/openapi.go:15]. `TestOpenAPIGenerated` fails when the committed file and the code disagree [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:124-135]. The file is generated from the code, including the routes, permissions, scopes and parts [SOURCE: app/backend/cmd/holyarrs/openapi.go:11-13]. Every operation needs a summary and answers [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:120-123]. A new route's summary and answers are written by hand in the route code, and the generator reads them from there. The server embeds the file with `//go:embed openapi.json` [SOURCE: app/backend/cmd/holyarrs/openapi.go:16].

---

## 8. THE ROUTE GROUPS: `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`

`go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup -update` rewrites `route-groups.txt` [SOURCE: app/backend/internal/ai/mcpkeys/groups_test.go:14]. `TestEveryRouteHasAGroup` keeps new routes from slipping past the group tick boxes [SOURCE: app/backend/internal/ai/mcpkeys/groups_test.go:56-57]. The snapshot pins every route's group, so a new or regrouped route is a reviewed change [SOURCE: app/backend/internal/ai/mcpkeys/groups_test.go:83-87].

---

## 9. THE API ROUTES DOC: `docs/dev/api-routes.md`

`go run ./app/backend/tools/apidoc` writes `docs/dev/api-routes.md` [SOURCE: app/backend/tools/apidoc/main.go:1-4]. The tool reads the route table snapshot `app/backend/tools/structurecheck/testdata/route-table.txt` and writes `docs/dev/api-routes.md` [SOURCE: app/backend/tools/apidoc/main.go:18-20]. Run it after the route table snapshot is updated.

---

## 10. THE STRUCTURE SNAPSHOTS: `app/backend/tools/structurecheck/testdata/*`

`go test -tags structure ./app/backend/tools/structurecheck -update -run <TestName>` rewrites one snapshot. The `-update` flag rewrites the testdata snapshots [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:21]. Limit the run with `-run` so only the snapshot you changed is rewritten. The snapshots and their tests are:

- `baseline-migrations.txt` is compared by `TestMigrationsUnchanged` [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:104]. The test walks both migration databases [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:69-71] and pins only the `main` and `events` folders [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:85].
- `route-table.txt` is compared by `TestRouteTableUnchanged` [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:183]. The test pins every route's method, path, permission, scope and part [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:150-152].
- `header-literals.txt` and `json-keys.txt` from `TestHeaderAndJSONLiteralsUnchanged` [SOURCE: app/backend/tools/structurecheck/literals_test.go:106-112].
- `sql-outside-store.txt` from `TestSeedSQLAllowlist` with the `-seed` flag [SOURCE: app/backend/tools/structurecheck/modules_test.go:18]. The test names its own run command [SOURCE: app/backend/tools/structurecheck/modules_test.go:187-188].

---

## 11. THE SVELTEKIT TYPES: `app/frontend/.svelte-kit`

`npm --prefix app/frontend run check` runs `svelte-kit sync` first, which writes `.svelte-kit` [SOURCE: app/frontend/package.json:12]. Git ignores the folder [SOURCE: app/frontend/.gitignore:2]. Never commit it.

---

## 12. THE DESIGN SYSTEM PAGE MANIFEST: `design-system/pages/pages.json`

`node design-system/scripts/check-pages.mjs --write` fills the manifest from every `+page.svelte` under `app/frontend/src/routes` [SOURCE: design-system/scripts/check-pages.mjs:1]. The plain run compares the manifest with the walk and fails on a missing route, a stale entry, a duplicate folder or route, or a pattern that matches no file. An existing entry keeps its hand-set name and patterns.

---

## 13. THE DESIGN SYSTEM FOLDER LINKS: `design-system/pages` AND `design-system/components`

`node design-system/scripts/component-links.mjs --apply` writes the missing page READMEs, the generated `code/README.md` and `screenshots/README.md` lists, the page list in `design-system/pages/README.md` and the relative code symlinks [SOURCE: design-system/scripts/component-links.mjs:1]. `--check` fails on a missing or linked README, a missing picture, a wrong or broken link, a stale generated list or an orphan picture. `--older` lists the pictures whose sources changed after their bytes were committed.

After a release move, run `--write` and `--apply` again, then recapture the pictures with `capture-screenshots.mjs`. Never merge these files by hand.
