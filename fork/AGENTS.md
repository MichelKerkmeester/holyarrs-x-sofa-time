# HolyArrs fork rules

## Purpose

This file holds the rules of this fork of HolyArrs. The rules of HolyArrs stand in `AGENTS.md`. Read both before you change code. These rules win where they differ.

## Where things are

Every path and every command in this file is written from the root of the repository.

`app/`, `docs/`, `deploy/` and `AGENTS.md` come from HolyArrs. `fork/`, `design-system/`, `approved-designs/` and `specs/` are ours. These rules win where they differ from `AGENTS.md`.

There is one repository and one branch: the public fork `skilled_app_holyarrs-x-sofatime` on `sofa-time`. Code, tools, specs and mockups stand together in it. Somebody whose own git settings ignore `/specs` adds `!/specs/` to `.git/info/exclude`. A contribution to HolyArrs starts from `upstream` in a work folder of its own and holds nothing of `fork/`, `specs/` or `design-system/`.

Write this file with full paths in backticks, like `fork/AGENTS.md`. Use no relative Markdown links, because copies of this text stand in the root. Write no `@` outside backticks, because Claude Code reads a bare `@` as an import.

### Spec folders

The plan stands outside the code of HolyArrs, in `specs/`. Each topic has a folder `specs/NNN-<slug>`, like `specs/003-fork-agents-file`. Its first child holds the research, like `001-research-<slug>`. The other children are build phases. A phase folder takes its slug from the prompt that starts it, so it is prompt-named, like `004-add-fork-rules`. It holds `goal.md`, `spec.md`, `plan.md`, `tasks.md` and, once built, `implementation-summary.md`.

The next free number of a topic is the highest folder number in `specs/` plus one, so no number is written down here. Check the folder list before you create a topic.

`specs/context/decisions/shared-decisions.md` holds the decisions that hold for every spec. Its section 8 wins over section 7, and section 7 wins over section 6. A spec that finds one of them wrong says so with file and line, and does not work around it.

### How each tool loads these rules

Claude Code reads `CLAUDE.md` in the start folder and in its parents. The generated `CLAUDE.md` in the root holds this file and the full text of `AGENTS.md`, so both texts load from any folder.

Codex reads one rule file per folder, from the git root down. `AGENTS.override.md` wins over `AGENTS.md` in the same folder. The generated `AGENTS.override.md` in the root holds both texts.

OpenCode reads `AGENTS.md` from the start folder up. It also reads the files that `instructions` in `opencode.json` names, and it searches a relative path upwards. The generated `opencode.json` in the root names `fork/AGENTS.md`.

Pi reads the context files of the start folder and of its parents. `AGENTS.override.md` replaces `AGENTS.md` in the same folder, so Pi reads the generated `AGENTS.override.md` in the root.

Vibe reads `AGENTS.md` from the start folder up to the trust root. In a trusted folder it also runs the `session_start` hook from `.vibe/hooks.toml`. The generated hook runs `node fork/write-tool-rules.cjs --hook`, and the script answers with the text of this file. Vibe gets these rules only when it starts in the root. From a subfolder, start Vibe with `--add-dir` and the path of `fork/`.

`fork/write-tool-rules.cjs` writes the four root files. Run it after every change of a rule file and after every repin.

## Privacy

The repository is public. It is our own fork `skilled_app_holyarrs-x-sofatime`, branch `sofa-time`, with the history and the AGPL-3.0 license of HolyArrs. Code, tools, specs and mockups stand in it. `origin` is our fork. `upstream` is the public repository of HolyArrs, only for fetching.

Never push to `upstream`. Open no pull request or issue there, post on no forum, and publish no release, language pack or plugin without a yes of the owner for that exact text. The builder commits on the machine. A push needs the word of the owner, and it first runs the check on private details.

Never publish keys, addresses of a home network, personal history, or real names of people. Never publish `local/`, `specs/z_personal/`, the pictures of the Mobbin library in `specs/context/library/mobbin-phone/`, `specs/context/inspiration/`, pictures of other apps in `specs/context/holyarrs/` and `specs/context/library/other-apps/` (the notes about them may go), or logs of the research tooling. Git ignores them.

HolyArrs is AGPL-3.0, and so is this fork. Running a changed version for others means offering them its source code. Use synthetic fixtures in examples and tests, never real personal data.

## Repin

A move to a newer HolyArrs release is made only when the owner asks. The branch is `sofa-time`.

1. Commit your work first. The script refuses to move with uncommitted work.
2. Run `bash fork/repin.sh status`. It prints the current base, our commits and the newest release.
3. Move with `bash fork/repin.sh <tag>`, or with `bash fork/repin.sh` for the newest release.
4. Use `bash fork/repin.sh undo` only before new commits. It refuses when new commits exist, because undo would drop them.
5. On a conflict the script puts everything back and prints the hand rebase command, like `git rebase --onto <new> <old> sofa-time`. Resolve that by hand, then rerun the checks.
6. Run `node fork/write-tool-rules.cjs` and the checks after every repin or undo.
7. Run `bash fork/check-agents-paths.sh`. It fails when a path, command or link in this file no longer resolves.

A move replays all our commits, the specs included. Our files stand in folders that HolyArrs does not have, so they do not collide.

The fork has the public repository of HolyArrs as `upstream`, only for fetching, with pushing switched off. A work copy without that remote prints `STOP: could not reach GitHub`. The worker says so and stops. Only the owner adds a remote.

After a move, once `fork/holyarrs-cli` exists, `bash fork/holyarrs-cli/check-release.sh` runs too.

## Modules and app rules

Every screen works in light and dark, on desktop and phone, and right to left.

Use `docs/dev/architecture.md` and `docs/dev/modules.md` to find where a change belongs. Use a module's Go service or its frontend `index.ts` across module boundaries. Keep SQL in the owning module's store files. Route calls to outside services through `app/backend/internal/core/outbound`.

Keep user-facing wording as it is, unless wording is the task. Update the relevant user docs when behavior changes.

Put new app text in the English message files under `app/frontend/src/lib/core/i18n/messages/en/`, not in the page itself.

Settings pages share one look from `app/frontend/src/routes/(frame)/settings-content.css`. Each section is a card, and its headings, labels, fields, help and buttons line up on the card's start edge. Change that file rather than adding a page override. Use logical properties such as `margin-inline-start` and `text-align: start`, so right-to-left languages mirror. Check that Settings > Folders still looks the same.

Keep stored and sent names as they are: tables, columns, settings keys, JSON fields, job names and API paths. Add new ones. Never rename old ones.

Comments say why the code does something. `TestCommentHygiene` in `app/backend/tools/structurecheck/comments_test.go` reads every tracked `.go`, `.ts`, `.js`, `.mjs`, `.svelte`, `.py`, `.ps1`, `.sh` and `.yml` file. A comment holds no `#` number, no date, no person's name and no em dash. Outside the AI feature, no line names an AI tool, and no line holds `co-authored-by` or `generated with`.

A code file has at most 800 lines. The check stands in `app/backend/tools/structurecheck/structure_test.go`. `app/backend/internal/accounts/scopes.go` and `app/backend/internal/core/parts/table.go` already hold 800 lines each. So the scopes of a new route go into a new `scopes_*.go` file under `app/backend/internal/accounts/`, with its own `init()`. A new file is better than an edit in an upstream file, because an edited upstream file can conflict on a move to a newer release.

A new server line that a person reads needs `node app/frontend/scripts/server-words.mjs`. It adds the line to `app/frontend/src/lib/core/i18n/messages/en/server-lines.json`. Review the diff by hand.

A new feature that ships switched off registers a held-back switch. See the section "Turn on a held-back feature" in `docs/dev/setup.md`. The switch is named in `HOLYARRS_FLAGS`.

## Database

A database change of ours is a new numbered SQL file in `app/backend/internal/core/database/migrations/fork/`. No file of ours goes into `app/backend/internal/core/database/migrations/main/` or `app/backend/internal/core/database/migrations/events/`. Never edit a released file.

Our files are named `<next>_<name>.sql`. `<next>` is the first free number in `migrations/fork/` at the time the phase is built. `0001` is only for the first file. Feature 1 builds this series first, in `specs/006-f01-watched-history`. Later features add their files to the same series. Our files never renumber because of an upstream release, so an upstream release cannot skip them or run them twice.

The reason is the loader. HolyArrs applies only migrations whose number is higher than the highest one already in the database. See function `plan` in `app/backend/internal/core/database/migrate.go`. A number that is free in `migrations/main` today can collide with a later upstream release. Release 1.4.26 ends at `0338` in `migrations/main`.

## API and docs

Routes live in each module's `routes.go`, each with the permission it needs. Some modules split their routes over more files, like `app/backend/internal/movies/routes_collections.go`.

`openapi.json` sits at `app/backend/cmd/holyarrs/openapi.json`. `TestOpenAPIGenerated` in `app/backend/cmd/holyarrs/openapi_test.go` builds it from the routes and fails when the committed file and the code drift.

After a route change, run three commands from the repository root, in this order. First `go generate ./app/backend/cmd/holyarrs`, which rewrites `openapi.json`. Then `go test -tags structure ./app/backend/tools/structurecheck -update`, which rewrites the route snapshot in `app/backend/tools/structurecheck/testdata/route-table.txt`. Read that diff. Then `go run ./app/backend/tools/apidoc`, which rewrites `docs/dev/api-routes.md`.

Every new route names its permission, its scope, its part owner and its Kid account rule. The permission stands with the route in the module. The scope stands in a `scopes_*.go` file under `app/backend/internal/accounts/`. The part owner stands in `app/backend/internal/core/parts/table_fork.go`. The Kid account rule is a refusal or a filter by `accounts.KidMax` in `app/backend/internal/accounts/kid_max.go`. A route without a permission is for the owner only.

Feature 1 creates `app/backend/internal/core/parts/table_fork.go` in its first phase. It holds the part owners of all fork routes, with one `init()` per topic. When it nears 800 lines, a second file `table_fork_2.go` follows. Never add another new `table_*.go` file in `app/backend/internal/core/parts/`, because that folder may hold only 25 files that are no tests.

The phase that adds a route also decides whether a plugin may call it. It lists the route in `app/backend/internal/accounts/plugin_scopes.json`, in the scope map or in the closed list. `TestEveryRouteMappedOrClosedForPlugins` in `app/backend/internal/accounts/plugin_scopes_test.go` fails until it does.

Every new route also adds its line to `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` and says which group it belongs to and why. Reading is `see`. Taking away is `delete`. Marking, rating and list work never falls into the group for settings. The groups stand in `app/backend/internal/ai/mcpkeys/groups.go`. The route also carries its summary and its answer schemas in `app/backend/cmd/holyarrs/openapi.json`.

A new page gets a row in `app/backend/internal/core/parts/table_screens.go`. A new job kind gets a pool. A new upload path gets a row in `ownLimit` in `app/backend/cmd/holyarrs/httpguard.go`.

User docs live in `docs/<section>/` and build into the docs site. Use the words the app shows on screen. `TestNoBannedWords` in `app/backend/cmd/holyarrs/words_test.go` checks the web app source, the user docs, the README and the names in `openapi.json` for words HolyArrs does not use. It does not scan `AGENTS.md` or the files of this fork. Keep our own text clear of those words too.

Every feature phase that adds or changes a route brings the CLI and its skill up to date in the same piece of work. It adds the place of the route in `fork/holyarrs-cli/route-places.txt`, a short command when the route is used often, the reference and a test. A check fails when a route has no place. A phase that only adds fields to an answer has one small task: the CLI shows the field where it helps, and its test knows it.

## Plugins

Plugins are not in this repo. A plugin is one Linux program with a `holyarrs-plugin.json` file. It runs in a sandbox. It reaches only the websites, folders and events the owner approved. The manifest, events, hooks and sandbox are documented in `docs/dev/plugins.md`.

Change this repo only when the plugin system itself must change, such as a new hook, event or permission.

## Code skill and design system

The code skill is owned by topic `specs/001-holyarrs-code-skill`. The git-ignored link `.skilled/skills/local-sk-code--holyarrs` points at the real folder `sk-code--holyarrs/`.

- Before you change code, open `.skilled/skills/local-sk-code--holyarrs/SKILL.md`.
- The link target stands outside `.skilled/skills/`, so a tool that lists skills needs `SPECKIT_PRIVATE_SKILL_ROOTS` set to the fork folder, the root of the repository.
- Check: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .`
- Change the skill in the same commit as the app.

The design system is owned by topic `specs/002-holyarrs-design-system`.

- Before you change anything a person can see, open `design-system/START.md`.
- Read the `Limits` section of `design-system/START.md`.
- Change the design system in the same commit as the app.
- Check: `node design-system/scripts/check.mjs`.

## Skills

Every new or changed skill follows three standards by name. They stand under `.skilled/skills/sk-doc/`: `sk-create-skill` for the skill and its router, `sk-create-feature-catalog` for the feature catalog, and `sk-create-manual-testing-playbook` for the manual testing playbook. The catalog and the playbook change in the same commit as the skill.

Run `bash fork/check-skills.sh` from the root before a skill is committed. It must pass. Run `bash fork/test-check-skills.sh` after a change of the checker itself. It must pass too.

## Paths and quoting

The rule is to quote every path that holds brackets or parentheses, like `app/frontend/src/routes/(frame)/settings-content.css` and the files under `app/frontend/src/routes/(home)/`. A shell command with an unquoted path fails there.

Run checks from the root of the clone, with paths relative to it. Write a citation as a whole `path:line`, like `app/backend/cmd/holyarrs/words_test.go:12`.

The checkout folder can hold spaces. The web build fails on a path with a space, because `app/frontend/scripts/precompress.mjs` and `app/frontend/scripts/server-words.mjs` read an encoded path. Build and test from a clone on a path without spaces until that is repaired.

## Commits

There is one repository and one branch: the public fork `skilled_app_holyarrs-x-sofatime` on `sofa-time`. The app and the other files of HolyArrs stand at the root, ours in `fork/`, the skill folders `sk-*/`, `design-system/` and `specs/`. No file of HolyArrs is edited for our rules, tools or ignore lists. Those stand in `fork/.gitignore` and `specs/.gitignore`.

Git work follows `sk-git--holyarrs/SKILL.md`. Its two modes, `fork` and `contribute`, are never mixed.

Each phase has small commits with a cryptographic signature, not a `Signed-off-by` line, so the ban on trailers stands.

Title a commit as `Area: what changes`. Keep the body to plain sentences, and list the checks you actually ran. Call out anything you could not verify. Commits carry no footers or trailers, also not the `Co-Authored-By` or `Generated with` lines that a tool adds by itself.

## Checks

Follow `docs/dev/setup.md` and `docs/dev/testing.md`. Rebuild the embedded web app with `npm --prefix app/frontend run build` before running Go checks that serve it.

Run the relevant regression tests. Run the browser project for any page you changed: `npm --prefix app/frontend run e2e -- --project=<area>`. The browser tests need `npx --prefix app/frontend playwright install chromium` once.

For a visual change, keep before and after screenshots at desktop and phone width. They are the four PNG files per page that the design system names.

Use stand-ins for outside services, with a separate test config and library. Never call a real outside service.

Use `make test` for the full Go suite. It sets a 25 minute timeout. The default of Go is 10 minutes, which is too short.

Run the structure check as `go test -tags structure ./app/backend/tools/structurecheck`.

Keep our own text clear of the words that `TestNoBannedWords` in `app/backend/cmd/holyarrs/words_test.go` bans. That test does not scan the rule files of this fork.

### Final checks

Run these from the repository root, with no `cd` in front. One command per line, so `fork/check-agents-paths.sh` can read each line.

```sh
npm --prefix app/frontend ci
npm --prefix app/frontend run build
go vet ./...
make test
go test -tags structure ./app/backend/tools/structurecheck
npm --prefix app/frontend run check
npm --prefix app/frontend run lint
npm --prefix app/frontend run test
npm --prefix app/frontend run e2e -- --project=<area>
```

`make test` sets a 25 minute limit. Go stops at 10 minutes by itself, which is too short. Run the banned words test as `go test ./app/backend/cmd/holyarrs -run TestNoBannedWords`. Build and test from a clone on a path without spaces, until the path handling in `app/frontend/scripts/precompress.mjs` and `app/frontend/scripts/server-words.mjs` is repaired. For a visual change, keep the before and after pictures: the four PNG files per page that the design system names, at desktop and phone width. For `<area>`, use one of the project names in `app/frontend/playwright.config.ts`, like `desktop` or `phone`.
