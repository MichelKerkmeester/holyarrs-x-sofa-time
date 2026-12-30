# HolyArrs design system research

Merged research for topic 002 from the `holyarrs-inventory` and `transcriber-model` lineages. Baseline is HolyArrs 1.4.22 in `fork/holyarrs`. Review notes in `specs/context/decisions/review-notes.md` win over earlier text. Commands run from the HolyArrs repo root (`fork/holyarrs` in this lab).

## Findings

### 1. Verified baseline, counts and review corrections

- `VERSION` is `1.4.22` [SOURCE: fork/holyarrs/VERSION:1]. `CHANGELOG.md` top section is `[1.4.22] - 2026-12-29` [SOURCE: fork/holyarrs/CHANGELOG.md:7-8]. Tags `1.4.21` and `1.4.22` exist.
- An earlier round 4 quote of `CHANGELOG.md:31` did not hold that text and is dropped. The verified release diff command `git diff --stat 1.4.21..1.4.22 -- app/frontend/src/lib/ui app/frontend/src/lib/core/tokens.css` reports 4 files changed, and `git log --oneline 1.4.21..1.4.22 -- app/frontend/src/lib/ui app/frontend/src/lib/core/tokens.css | wc -l` reports 3 commits. A patch release can still move tokens and shared UI.
- Count differences between lineages are resolved with these commands:

```sh
wc -l < app/frontend/src/lib/core/tokens.css -> 696
grep -oE -- '--[a-zA-Z0-9-]+:' app/frontend/src/lib/core/tokens.css | wc -l -> 363
grep -oE -- '--[a-zA-Z0-9-]+:' app/frontend/src/lib/core/tokens.css | sort -u | wc -l -> 186
find app/frontend/src/lib/ui -maxdepth 1 -type f | wc -l -> 170
find app/frontend/src/lib/ui -type f | wc -l -> 181
ls app/frontend/src/lib/ui/*.svelte | wc -l -> 81
ls app/frontend/src/lib/ui/sk/*.svelte | wc -l -> 10
find app/frontend/src/lib/ui -name '*.svelte' | wc -l -> 91
find app/frontend/src/lib/ui -maxdepth 1 -name '*.ts' ! -name '*.test.ts' | wc -l -> 42
find app/frontend/src/lib/ui -maxdepth 1 -name '*.test.ts' | wc -l -> 42
find app/frontend/src/lib/ui -name '*.ts' | wc -l -> 85
find app/frontend/src/lib/ui -name '*.css' | wc -l -> 5
cat app/frontend/src/lib/ui/*.svelte | wc -l -> 7728
cat app/frontend/src/lib/ui/sk/*.svelte | wc -l -> 274
node -e "const t=require('node:fs').readFileSync('app/frontend/src/lib/ui/Icon.svelte','utf8')\nconst m=t.match(/const paths = \{([\s\S]*?)\} as const/)\nconsole.log([...m[1].matchAll(/^\s{2}([A-Za-z0-9]+):/gm)].length)" -> 93
find app/frontend/src/routes -name '+page.svelte' | wc -l -> 89
find app/frontend/src/routes/settings -name '+page.svelte' | wc -l -> 42
find app/frontend/src/routes -name '*.svelte' | wc -l -> 116
find app/frontend/src/routes -name '+layout.svelte' | wc -l -> 4
find app/frontend/src/routes -name '+page.ts' | wc -l -> 8
find app/frontend/src -name '*.svelte' -not -path '*/lib/ui/*' -not -path '*/routes/*' | wc -l -> 352
grep -c "from '#lib/ui/" app/frontend/src/routes/dev/ui/+page.svelte -> 20
ls app/frontend/src/lib/accounts/test-themes | wc -l -> 5
node -e "const s=require('./app/frontend/src/lib/accounts/themes/schema.json')\nconsole.log(s.palette.length)" -> 25
```

- The counts mean: `lib/ui` has 170 top-level files plus `sk/` with 10 Svelte parts and `index.ts`, giving 181 recursive files and 91 Svelte parts. The 85 TS files are 42 root non-test helpers, 42 root tests and `sk/index.ts`. `tokens.css` has 363 custom-property declarations over 186 distinct custom properties. `Icon.svelte` has 93 icon paths, not 92. `/dev/ui` imports 20 `lib/ui` parts and omits 61 of 81 root parts plus all 10 `sk/` parts, 71 of 91 total [SOURCE: fork/holyarrs/app/frontend/src/routes/dev/ui/+page.svelte:3-26].
- Syntax scan over the 91 part files: 91 use `$props()`, 0 use `export let`, 86 have `<style>`, 40 use `$derived`, 35 use `Snippet` (`grep -l` counts for each pattern). Root part files total 7,728 lines and `sk/` 274 lines. `Button.svelte` shows the pattern: `Props` type at line 8, `$props()` at line 20, `use:press` at lines 27 and 31, disabled opacity at line 59, focus ring at line 60 [SOURCE: fork/holyarrs/app/frontend/src/lib/ui/Button.svelte:8-60].
- From `reference/transcriber/design-system`, these commands give `node -e "const j=require('./components.json')\nconsole.log(j.components.length,j.internals.length)"` -> `121 62`, `node -e "console.log(require('./pages/pages.json').pages.length)"` -> `19`, and `node -e "console.log(Object.keys(require('./tokens/tokens.json')).filter(k=>!k.startsWith('$')))"` -> `[ 'Primitives', 'Roles', 'Metrics', 'Motion' ]`. Tier split is 98 tier 1 and 23 tier 2. The example has 5 Python tools plus 3 `test_` files [SOURCE: reference/transcriber/design-system/components.json:2] [SOURCE: reference/transcriber/design-system/scripts/README.md:5-22].
- The reference slice is partial. `README.md` links `design-system.html` at line 30, but no HTML file exists, and 528 relative links point outside the slice because Swift sources and sibling recipe folders are absent [SOURCE: reference/transcriber/design-system/README.md:30-39]. Treat that as an incomplete copy, not a buildable app.

### 2. Tokens and themes

- `app/frontend/src/lib/core/tokens.css` is the single token source. It has 696 lines and 186 distinct custom properties. Light is the default in `:root, [data-theme='light']` at lines 161-196. System dark is `@media (prefers-color-scheme: dark)` for `:root:not([data-theme='light'])` at lines 199-233. Explicit dark is `:root[data-theme='dark'], [data-theme='dark']` at lines 235-263 [SOURCE: fork/holyarrs/app/frontend/src/lib/core/tokens.css:161-263].
- Base tokens stand in `:root` at lines 6-137. Font stacks are lines 7-10: display, UI and mono all use the Geist Variable stack and there is no monospace face. On-art tokens are lines 16-31, card mark tokens lines 34-40. Type scale is lines 43-56, small label tokens lines 62-64, older type aliases lines 67-71. Space is a 4px grid at lines 74-77. Shape is lines 82-86: `--radius-scale: 1`, radii 6, 10, 12, 16, 20 and 999px, `--border-w: 1px`, `--shadow-style: soft`. Layout is lines 96-105: tap 44px, sidebar 260px or 72px, topbar 65px, poster 2 / 3, wide 16 / 9. Motion is lines 124-136: durations 90 to 900ms, easing curves, stagger 30ms, lift -3px, press .97, .92 and .98, rise 8px. Language line-height overrides are lines 140-147 and the spring curve is lines 148-151 [SOURCE: fork/holyarrs/app/frontend/src/lib/core/tokens.css:6-151].
- The light palette is lines 161-196 and explicit dark is lines 235-263. Key light/dark pairs: `--bg` `#ffffff` / `#0b0b0c`, `--surface-1` `#ffffff` / `#161618`, `--surface-2` `#f2f2f4` / `#1e1e21`, `--surface-3` `#e9e9ec` / `#2a2a2e`, `--text` `#1d1d1f` / `#f5f5f7`, `--text-muted` `#6e6e73` / `#a1a1a6`, `--text-faint` `#8e8e93` / `#7c7c80`, `--accent` `#e5352b` / `#ff453a`, `--accent-fill` `#d42d24` in both, `--ok` `#248a3d` / `#2d8449`, `--wait` `#b25000` / `#ffb340`, `--fail` `#d70015` / `#ff6961`, `--info` `#0071e3` / `#409cff`, `--scrim` `rgb(0 0 0 / 40%)` / `rgb(0 0 0 / 60%)`. System dark repeats the explicit dark values. Older names stay as aliases so existing pages work [SOURCE: fork/holyarrs/app/frontend/src/lib/core/tokens.css:3] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/tokens.css:161-263].
- Alias and hook blocks start at `:root, [data-theme]` line 273. Effect hooks: `data-glow` line 293, `data-border` lines 295-307, `data-shadow='none'` line 297, `data-shadow='hard'` line 299, `data-glow` shadows line 300, `data-pattern` lines 315-317, `data-glass` lines 320-334, `data-particles` lines 350-352, `data-picked-style='tint'` lines 355-360, `data-shelf-halo` line 362, `data-icon-tiles='accent'` line 364, `data-display-fit` lines 366-367, `data-frosted` lines 372-414, theme motion `data-theme-motion` lines 431-432, pixel font `data-font-pixel` line 435. Silhouette `.sk` shimmer is lines 437-449. Reveal and press selectors are lines 472-482. Reduced motion is lines 484-518. Classic controls `data-controls` start line 524 and `data-controls='classic'` starts line 537, running to line 696. Final fallbacks are lines 690-691 and the frame rules are lines 693-696 [SOURCE: fork/holyarrs/app/frontend/src/lib/core/tokens.css:273-696].
- Theme packs sit above tokens and are not the token source. `ThemeFile` fields are `format`, `id`, `name`, `author`, `version`, `light`, `dark`, `type`, `shape`, `effects`, optional sections and overrides [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/theme-file.ts:9-40]. Only one built-in theme ships, `holyarrs` (`BUILT_IN_IDS = ['holyarrs']`) [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/theme-file.ts:63]. `checkTheme` starts line 71 [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/theme-file.ts:71]. Theme files are capped at 8192 bytes, palette has 25 colour keys, minimum contrast is 4.5, and type, shape, effects and section bounds are in the schema [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/themes/schema.json:3-37]. Five fixture themes sit in `lib/accounts/test-themes`: `christmas`, `glass`, `matrix`, `ocean`, `retro`.
- Theme options are exact schema choices: display font `geist`, `anton`, `chakra`, `vt323`, `serif`, `system`, UI font `geist`, `system`, weight 400 to 900 with default 700, tracking -0.05 to 0.2. Shape: radius 0 to 24 default 12, border 1 to 2, shadow `soft`, `none`, `hard`, controls `modern`, `square`, `classic`. Effects: pattern `none`, `grid`, `dots`, motion `normal`, `calm`, `lively`, particles `none`, `snow`, `rain`, `stars`, `fireflies`, `leaves`, `orbs`, `code`, `aquarium`, logo `none`, `santa-hat`. Sections are `displayFont`, `edge`, `surface`, `decor`, `particles`, `backdrop`, `sound` [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/themes/schema.json:12-37].
- The theme pick stores mode light, dark or system, accent and colour-blind flag in `ThemePick` [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/theme.svelte.ts:13-21]. First paint reads key `holyarrs-theme-v2` [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/theme.svelte.ts:61]. `theme-apply.ts` writes CSS variables and `data-*` switches on `<html>`, and `FLAGS` at line 28 lists the switches a theme may set: `glass`, `glow`, `pattern`, `themeMotion`, `colourBlind`, `shadow`, `border`, `titleCase`, `particles`, `particlesAmount`, `frosted`, `logo`, `controls`, `iconTiles`, `pickedStyle`, `shelfHalo`, `displayFit`, `glassLit`, `floatingBars` [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/theme-apply.ts:28] [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/theme-apply.ts:77-104].
- Theme axes are not runtime state selectors. `data-press`, `data-pressed`, `data-reveal`, `data-input`, `data-tint`, `data-tip`, `data-vt-root`, `data-testid`, `data-discreet-signin` and `data-signin-panel` are state hooks, not user theme choices. The guide must keep them apart. Examples in `tokens.css` are `data-reveal` near line 472 and `data-press` near line 477 [SOURCE: fork/holyarrs/app/frontend/src/lib/core/tokens.css:472-482].

### 3. Shared parts, icons and routes

- Folder roles: routes in `app/frontend/src/routes/<page>/` combine module parts. Module code sits in `app/frontend/src/lib/<module>/` with `index.ts`. Shared parts used by two or more modules live only in `app/frontend/src/lib/ui/`. Svelte parts are PascalCase, and TS, docs and tests are kebab-case [SOURCE: fork/holyarrs/docs/dev/architecture.md:30-34] [SOURCE: fork/holyarrs/docs/dev/architecture.md:88] [SOURCE: fork/holyarrs/docs/dev/modules.md:13] [SOURCE: fork/holyarrs/docs/dev/modules.md:96].
- `lib/ui` holds 81 root `.svelte` parts. Names: ActionButton, ActionMenu, AddChoices, AdminLinkButton, ArtPill, ArtPlaceholder, Avatar, Badge, Billboard, BrandMark, Button, CardBadges, Chip, ChoiceBar, Confirm, ConnectHelp, EmptyState, Field, FilterChips, FolderBrowse, FolderField, FolderPopup, FolderSeen, FollowButton, FormActions, GrowCard, HeroMotion, HoverPreview, Icon, IconButton, Isolated, KeepTick, LibraryRow, LibrarySection, LoadError, Menu, MoreOptions, OrbitMark, PageHeader, PageLoader, PersonCircle, PersonText, PillButton, PluginCards, Popover, Poster, PosterCard, ProgressBar, RatingsStrip, RowIcon, SaveBar, SegmentedControl, SettingGroup, SettingPick, SettingRow, SettingsCard, SettingsGroup, SettingsLinks, SettingsTile, Sheet, Shelf, Skeleton, StatusCard, StatusDot, StatusIcon, StatusLabel, StatusPill, TagInput, TestTag, TitleCast, TitleHero, TitleInfoMenu, TitleReviews, TitleRows, TitleSection, TitleTabs, TrailerPlayer, VersionRoutingFields, VersionRows, WideCard, Words (81 names) [SOURCE: fork/holyarrs/app/frontend/src/lib/ui/Button.svelte:2] [SOURCE: fork/holyarrs/app/frontend/src/lib/ui/WideCard.svelte:88].
- `lib/ui/sk/` holds 10 silhouette parts: `SkCard`, `SkGrid`, `SkPerson`, `SkRail`, `SkRowTitle`, `SkSettings`, `SkTrackRow`, `SkWide`, `Silhouette`, `Orbit`, re-exported by `sk/index.ts`. They use the shared `.sk` shimmer styles in `tokens.css` lines 437-449 and are not shown by `/dev/ui` [SOURCE: fork/holyarrs/app/frontend/src/lib/ui/sk/SkCard.svelte:2-3] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/tokens.css:437-449].
- Shared parts outside `lib/ui` that matter to docs: `lib/accounts/Table.svelte` (columns, rows, caption, rowKey, cell, empty), `lib/alerts/AlertSymbol.svelte`, `lib/alerts/DotList.svelte`, `lib/plugins/RefreshButton.svelte`, the accounts sign-in parts (`SigninBackdrop`, `SigninBrand`, `SigninCode`, `SigninFace`, `SigninForgot`, `SigninHelp`, `SigninLoginForm`, `SigninPerson`, `SigninPortals`, `SigninRecent`, `SigninServerForm`, `SigninTheme`, `SigninTiles`, `SigninWait`), and route frame parts in `routes/(frame)`: `AppShell`, `Sidebar`, `SidebarItem`, `TabBar`, `TopBar`, `Toast`, `ToastList`, `Theater`, `PosterWall`, `MiniShell`, `ReconnectPill`, `AskHost` [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/Table.svelte:5-6] [SOURCE: fork/holyarrs/app/frontend/src/lib/alerts/AlertSymbol.svelte:2] [SOURCE: fork/holyarrs/app/frontend/src/lib/alerts/DotList.svelte:2] [SOURCE: fork/holyarrs/app/frontend/src/lib/plugins/RefreshButton.svelte:2] [SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/AppShell.svelte:7] [SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/SidebarItem.svelte:8] [SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/Toast.svelte:7].
- `lib/ui/Icon.svelte` stores 93 named stroke paths on a 24 by 24 grid in lines 3-99 and derives `IconName = keyof typeof paths` at line 100. Props are `name`, `size = 20`, `label`, `stroke = 1.75` at line 105. Direction icons flip in right-to-left text at lines 110 and 132-135. `contrast` draws a filled half path at line 124. No icon font or icon package is used [SOURCE: fork/holyarrs/app/frontend/src/lib/ui/Icon.svelte:3-135].
- `/dev/ui` is signed-in only and not in navigation [SOURCE: fork/holyarrs/app/frontend/src/routes/dev/ui/+page.svelte:2]. It renders light and dark panes side by side at lines 263-272 and width choices Fit, 1024, 834 and 390 at lines 30-35 [SOURCE: fork/holyarrs/app/frontend/src/routes/dev/ui/+page.svelte:30-35] [SOURCE: fork/holyarrs/app/frontend/src/routes/dev/ui/+page.svelte:263-272]. It imports 20 `lib/ui` parts at lines 3-22 plus `Table` from accounts and `Toast`, `SidebarItem`, `TabBar` from the frame at lines 23-26 [SOURCE: fork/holyarrs/app/frontend/src/routes/dev/ui/+page.svelte:3-26].
- Routes total 89 `+page.svelte` files and 42 under settings. The route tree has 116 Svelte files, 4 `+layout.svelte` files and 8 `+page.ts` files. Module folders hold 352 Svelte files outside `lib/ui` and `routes`. `app/tests/whole-app/phone-audit.spec.ts:60-76` derives route addresses from `+page.svelte` or `+page.ts` and fails when a route is missing or stale, a precedent for `check-pages.mjs` [SOURCE: fork/holyarrs/docs/dev/testing.md:86] [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:60-76].
- Route groups: settings (42): `/settings`, `/settings/[group]`, `/settings/account`, `/settings/ai`, `/settings/alerts`, `/settings/api`, `/settings/appearance`, `/settings/backups`, `/settings/cleanup`, `/settings/danger`, `/settings/download-apps`, `/settings/download-handling`, `/settings/downloaders`, `/settings/email`, `/settings/health`, `/settings/home-explore`, `/settings/library-folders`, `/settings/logs`, `/settings/media-servers`, `/settings/move`, `/settings/music`, `/settings/my-alerts`, `/settings/naming`, `/settings/outside-lists`, `/settings/parts`, `/settings/pick-rules`, `/settings/pick-rules/[id]`, `/settings/remote-access`, `/settings/request-apps`, `/settings/requests`, `/settings/schedules`, `/settings/search`, `/settings/security`, `/settings/sign-in`, `/settings/sources`, `/settings/sources/[id]`, `/settings/storage`, `/settings/subtitles`, `/settings/this-app`, `/settings/title-defaults`, `/settings/tmdb`, `/settings/users`. Library (14): `/library`, `/library/[id]`, `/library/[id]/albums/[album]`, `/library/collections/[id]`, `/library/copies`, `/library/deleted`, `/library/held`, `/library/import`, `/library/import-files`, `/library/leaving-soon`, `/library/missing-subtitles`, `/library/rename`, `/library/stats`, `/library/turned-down`. Downloads (5): `/downloads`, `/downloads/decide`, `/downloads/groups`, `/downloads/history`, `/downloads/turned-down`. Add-ons (5): `/add-ons`, `/add-ons/[plugin]/[page]`, `/add-ons/indexers`, `/add-ons/languages`, `/add-ons/themes`. Music (4): `/music/[kind=musicpage]/[slug]`, `/music/album/[mbid]`, `/music/artist/[mbid]`, `/music/genre/[slug]`. Requests (2): `/requests`, `/requests/reports`. AI (2): `/ai`, `/ai/approve`. Single routes (15): `/`, `/account`, `/activity/playback`, `/calendar`, `/dev/ui`, `/explore`, `/health`, `/invite/[token]`, `/login`, `/people/[id]`, `/plex-done`, `/popular`, `/search`, `/title/[kind]/[tmdb]`, `/welcome` [SOURCE: fork/holyarrs/app/frontend/src/routes/+layout.svelte:1] [SOURCE: fork/holyarrs/docs/dev/testing.md:86].

### 4. Reference design-system model, formats and Svelte scripts

- Reference folder roles: one folder per part, page and guide opens the design system beside its code and picture. Components are sorted by layer Tokens, Atoms, Molecules and Organisms. README and pictures are real files so GitHub shows them. Code files are relative links so they stand once. Only source code is linked. You may add your own Markdown file and scripts preserve it and repair its links [SOURCE: reference/transcriber/design-system/README.md:16-40] [SOURCE: reference/transcriber/design-system/components/README.md:3-10] [SOURCE: reference/transcriber/design-system/pages/README.md:27-32] [SOURCE: reference/transcriber/design-system/scripts/component-links.py:13-35].
- Target folder layout for HolyArrs, with `design-system/` at repo root [SOURCE: reference/transcriber/design-system/README.md:32-40] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/structure_test.go:147-164]:

```text
design-system/
  START.md                 change-a-thing table, code and look commands
  DESIGN.md                token tables, colour ledger, type, shape, motion, theme rules
  README.md                front page, page list, guide list, commands
  components.json          manifest: tiers, parts, axes, states, page, gallery, internals
  planned.json, planned.md concept parts only, never in components.json or pages.json
  version.json             baseline {"holyarrsVersion":"1.4.22"}
  tokens/
    tokens.json            generated token export
    README.md              token rules
  components/
    atoms/<part>/          README.md, <part>.png real file, code link to .svelte
    molecules/<part>/      same
    organisms/<part>/      same
    tokens/                token group READMEs
  pages/<route>/           README.md, code/ links, screenshots/ real pictures and README.md
  guides/                  tokens.md, themes.md, visual-language.md, controls.md, icons.md, sizes-and-zoom.md, routes.md, pictures.md, keeping-it-true.md, releases.md
  assets/                  icons.md and screenshot staging
  scripts/                 Node ESM .mjs scripts, node --test files and README.md
```

- `components.json` schema: `description`, `tiers`, `components`, `internals`. A component keeps `name`, `tier`, `axes`, `slots`, `parts`, `model`, `page`, `gallery`, plus a Svelte `component` name and `file` path under `app/frontend/src/lib/ui`. `internals` entries hold `component`, `file` and `reason`. Drop `swiftType` and omit an HTML catalogue link unless an HTML file ships [SOURCE: reference/transcriber/design-system/components.json:2-40] [SOURCE: reference/transcriber/design-system/README.md:30].
- Generated README blocks use exact markers `<!-- component-pages:<kind>:start -->` and `:end` for five kinds: `properties`, `tokens`, `where-used`, `folder-list`, `manifest-list` [SOURCE: reference/transcriber/design-system/scripts/component-pages.py:15-19] [SOURCE: reference/transcriber/design-system/scripts/component-pages.py:98] [SOURCE: reference/transcriber/design-system/scripts/component-pages.py:902-904]. Splice replaces bodies inside markers, appends missing blocks, raises on an unclosed marker and preserves hand prose outside markers [SOURCE: reference/transcriber/design-system/scripts/component-pages.py:2337-2365]. Expected behavior: `--check` writes nothing and exits 1 on stale or missing blocks, `--apply` rewrites existing pages, `--dry-run` writes skeleton pages under a chosen folder [SOURCE: reference/transcriber/design-system/scripts/component-pages.py:35-58].
- README shape limits are exact: sentence at most 22 words, paragraph 2 to 40 words, bullet 2 to 35 words, table cell at most 25 words, at most 8 bullets under one heading. No semicolons and no em dashes. Heading depth at most 3. A part or page needs a picture before its first section. Generated blocks, code and front matter are excluded. All links must resolve [SOURCE: reference/transcriber/design-system/scripts/check-readme-shape.py:31-44] [SOURCE: reference/transcriber/design-system/scripts/check-readme-shape.py:100-173].
- Section orders: part page: `When to use it`, `Anatomy`, `Variants`, `Sizes`, `States`, `Behaviour`, `Keyboard and VoiceOver`, `Properties`, `Tokens`, `Where it is used`, `Notes for engineers`, with `Variants`, `Sizes`, `Behaviour` and `Notes for engineers` optional. Page doc: `What you can do`, `Layout`, `Window width`, `States`, `Rules`, `Keyboard and VoiceOver`, `Change this page`, `More about this page`, with the last four optional. Token doc: `When to use it`, `What it holds`, `Rules`, `Change it safely`, with the last two optional [SOURCE: reference/transcriber/design-system/scripts/check-readme-shape.py:37-44]. HolyArrs may use `Keyboard and screen reader` and `Props` in prose, but the checker lists must match whatever the templates use. Pick one list and write it in `scripts/README.md`.
- Part README shape: front matter, title, one-line description, picture, facts table with layer, kind, Svelte component, code link and follows, then the fixed sections. Page README shape: front matter, title, description, picture, facts table, then the fixed sections. Token README shape: title and fixed sections [SOURCE: reference/transcriber/design-system/components/atoms/button/README.md:1-51] [SOURCE: reference/transcriber/design-system/pages/settings/README.md:1-45] [SOURCE: reference/transcriber/design-system/README.md:32-40].
- Folder and link rules: `pages.json` names code and screenshot glob patterns for each page. The check reports duplicate READMEs, missing sources, real files where links belong, stale links, bare folders, missing page READMEs, pages without pictures, orphan screenshots and orphan word files. `--older` reads git history: a picture counts from the commit that first held its present bytes, and code changed without a picture change is an inspection list, not a failure [SOURCE: reference/transcriber/design-system/scripts/component-links.py:275-355].
- Same-commit rule: a change to the app is done when the design system shows it too, in the same commit. Planned parts promote to existing only when code, README, picture and gallery exist. Planned parts stay in `planned.json` and `planned.md`, never in `components.json`, `pages.json` or generated lists, and checks fail if a planned id leaks into an existing manifest. For HolyArrs, planned parts list is early because the feature topics name parts before code exists [SOURCE: reference/transcriber/design-system/README.md:42-46].
- Svelte scripts are Node ESM `.mjs` under `design-system/scripts/` with `node --test` tests beside them. They resolve `typescript` and `svelte/compiler` from `app/frontend/node_modules` via `createRequire` from `app/frontend/package.json`. The frontend already uses Node scripts and has no Python dependency [SOURCE: fork/holyarrs/app/frontend/package.json:7-16]. A single `check.mjs` driver can be wired as `package.json` script `design:check`.
- Script mapping: `tokens-export.mjs` (or `export-tokens.mjs`, pick one name and use it everywhere) reads `tokens.css` into `tokens.json` and fails on moved or missing tokens, with `--check`, `--apply` and `--diff`. `build-manifest.mjs` scans Svelte `$props()`, rune state, snippets and shared helpers into `components.json`, with `--check` and a release/source-commit field. `component-pages.mjs` fills the five marker blocks with props from `$props()`, tokens from `var(--...)`, callers from imports across `app/frontend/src` and `app/tests`, folder lists and manifest lists. `component-links.mjs` keeps folder layout and links, files pictures, reports orphans and supports `--check`, `--apply`, `--older`. `check-pages.mjs` derives routes and compares with `pages.json`. `check-readme-shape.mjs` enforces shape limits, links and banned words. `check-icons.mjs` verifies literal icon names resolve to `Icon.svelte` keys and the icon doc lists every icon. `capture-screenshots.mjs` is the picture pipeline. `check-version.mjs` compares `version.json` with `VERSION`. `release-diff.mjs` reports added, removed, renamed or changed parts, tokens, icons and routes between releases. `generate_icons.py` and `generate_brand.py` have no direct copy because HolyArrs keeps icons inline and has its own brand art [SOURCE: reference/transcriber/design-system/scripts/README.md:5-22] [SOURCE: reference/transcriber/design-system/scripts/component-pages.py:6-27] [SOURCE: fork/holyarrs/app/frontend/src/lib/ui/Icon.svelte:3-105].
- Banned words: `TestNoBannedWords` walks `app/frontend/src`, `docs/*.md` and `README.md` only, so a root `design-system/` is outside that walk [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:69-77]. `app/frontend/scripts/check-words.mjs` bans 12 upstream words: Monitored, Wanted, Cutoff, Quality Profile, Root Folder, Download Client, Interactive Search, Manual Import, Grabbed, Connections, Discover, Series [SOURCE: fork/holyarrs/app/frontend/scripts/check-words.mjs:6-9]. Copy the banned-word check into the design-system shape check and use our own words on new screens.

### 5. Screenshots, sample data and environment rules

- Build: `npm --prefix app/frontend ci`, `npm --prefix app/frontend run build`, `go build -o bin/holyarrs ./app/backend/cmd/holyarrs`, run `./bin/holyarrs -config ./config` and open `http://localhost:6262` [SOURCE: fork/holyarrs/docs/dev/setup.md:20-48]. Dev server: `npm --prefix app/frontend run dev`.
- Demo sample data: with the program stopped, mark the folder once with `go run ./app/backend/tools/demo seed -config ./config -init-lab`, then `go run ./app/backend/tools/demo seed -config ./config`. The media folder must be `/data/media` unless `-force`. `-reset-demo` removes only seeded data [SOURCE: fork/holyarrs/docs/dev/setup.md:85-100].
- Pictures use Playwright: install browser once with `npx --prefix app/frontend playwright install chromium` [SOURCE: fork/holyarrs/docs/dev/testing.md:13-17]. End-to-end runs start a built HolyArrs on a fresh config at port 18741 with Desktop Chrome and Pixel 7 projects [SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:4-31]. Existing specs use `page.screenshot` with `fullPage`, some gated by `SHOT_DIR` [SOURCE: fork/holyarrs/app/tests/mediaservers/plex-playback.spec.ts:199] [SOURCE: fork/holyarrs/app/tests/discover/title-metadata-down.spec.ts:51]. `/dev/ui` renders light and dark panes at Fit/1024/834/390 without a backend [SOURCE: fork/holyarrs/app/frontend/src/routes/dev/ui/+page.svelte:30-35] [SOURCE: fork/holyarrs/app/frontend/src/routes/dev/ui/+page.svelte:263-272]. `app/frontend/scripts/theme-card-shots.mjs` shows the signed-in flow: login, theme and mode switch, clear localStorage, wait for fonts, settle wait, clipped shot and WebP shrink [SOURCE: fork/holyarrs/app/frontend/scripts/theme-card-shots.mjs:1-56]. Reuse that pattern for `capture-screenshots.mjs` against a throwaway install and never a real library.
- Part pictures need a capture page because `/dev/ui` shows only 20 of 81 root parts and no `sk/` part. Whether to use `/dev/ui`, extend a throwaway fixture in `app/tests/setups/design-system.mjs`, or use a purpose-built harness is an open implementation choice. Store source hashes and picture metadata in `pictures.json` so staleness compares hashes, not only mtimes.
- Environment rules from review: structure check runs with its build tag, `go test -tags structure ./app/backend/tools/structurecheck` [SOURCE: fork/holyarrs/docs/dev/testing.md:45]. Full Go tests use `make test` with a 25 minute limit, because Go stops at 10 minutes by default [SOURCE: fork/holyarrs/docs/dev/testing.md:51]. The web build fails when the folder path has a space because `app/frontend/scripts/precompress.mjs` and the `server-words` check read an encoded path. Build and test from a clone on a path without spaces until that is repaired [SOURCE: specs/context/decisions/review-notes.md:9].

### 6. Keeping true after changes and newer releases

- CI does not run the frontend checks: `docs/dev/testing.md` says CI builds and scans the image and compiles for arm64 and arm/v7 only [SOURCE: fork/holyarrs/docs/dev/testing.md:48]. A design check must be wired into local npm commands and named in the contributor checklist [SOURCE: fork/holyarrs/docs/dev/contributing.md:23-28].
- Everyday checks already list `npm --prefix app/frontend run check`, `lint`, `test`, Go build, vet, tests and the structure check [SOURCE: fork/holyarrs/docs/dev/testing.md:35-45]. Add `npm --prefix app/frontend run design:check` there and to step 4 of `contributing.md`.
- Before a release, every check in Testing must pass [SOURCE: fork/holyarrs/docs/dev/releasing.md:16]. Add a design step: bump `version.json`, recapture stale pictures, run `design:check`, `component-links.mjs --older`, and inspect the scoped diff over `tokens.css`, `lib/ui`, `routes` and `lib/core`.
- Same-commit rule and release move: on a code change, update the code, README, tokens, manifest and picture in one commit. On a newer release, bump the documented version and source commit, rerun exporters, read the diff report, regenerate marker blocks, update hand prose, recapture changed pictures and archive removed page folders. Scripts read app sources and the running app and never edit app code. All generated writes stay inside `design-system/`.
- New files are better than edits in upstream files. This topic must edit `app/frontend/package.json`, `docs/dev/testing.md`, `docs/dev/contributing.md` and `docs/dev/releasing.md` for local commands and the release loop. Each edit is small and listed per phase.

## Eliminated Alternatives

- Treating `reference/transcriber/design-system` as a self-contained buildable app is out. Its code targets and recipes live outside the folder. Only structure, docs and script behavior transfer.
- Copying Swift parsing internals of `component-pages.py` verbatim is out. HolyArrs parts are Svelte 5 components using `$props()`, not Swift structs and modifiers.
- Keeping manifest keys named `swiftType` or linking a missing `design-system.html` is out. Use Svelte part names and file paths, and omit the HTML link unless a catalogue is built.
- Relying on HolyArrs CI or recording counts by hand is out. CI does not run frontend checks, and scripts must derive inventories at run time.
- Copying `/native/...` code links or symlinking README or picture files is out. Links stay inside the checkout, README and pictures are real files, and only source code is linked.
- Copying the Swift icon and brand generators is out. HolyArrs keeps 93 icons inline in `Icon.svelte` and has its own brand assets. Use `check-icons.mjs` and screenshot capture instead.
- Treating all module barrel exports as shared parts is out. Only cross-module shared parts qualify. Keep `lib/ui` as the part manifest and document the named shared parts outside it in guides or pages.
- Using `/tmp` or ad-hoc shell loops for pictures is out. Use Playwright against a real built app with a fresh config and demo seed.
- Putting the design system inside `app/` or another source folder is out. `design-system/` at repo root is allowed by the structure check and stands outside app code [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/structure_test.go:147-164].

## Supported Claims

| Claim | Evidence | Checked |
|---|---|---|
| Baseline 1.4.22 and release diff 4 files, 3 commits | `VERSION:1`, `CHANGELOG.md:7-8`, git diff and log commands | commands run |
| Token source layout and counts | `tokens.css:6-263, 273-696`, wc and grep commands | commands run |
| Theme packs override tokens and use schema limits | `theme-file.ts:9-71`, `theme.svelte.ts:13-61`, `schema.json:3-37`, `theme-apply.ts:28,77-104` | files opened |
| lib/ui counts, syntax and `/dev/ui` coverage | `lib/ui` scan commands, `Button.svelte:8-60`, `Icon.svelte:3-135`, `dev/ui/+page.svelte:2-35,263-272` | commands run |
| Route counts and phone-audit precedent | route scan commands, `phone-audit.spec.ts:60-76` | commands run |
| Reference formats, marker rules and shape limits | `README.md:14-60`, `component-pages.py:15-19,98,902-904,2337-2365`, `check-readme-shape.py:31-44,100-173`, `component-links.py:13-35,275-355` | files opened |
| Reference counts 121 components, 62 internals, 19 pages, four token groups | `components.json`, `pages/pages.json`, `tokens/tokens.json` via node commands | commands run |
| Screenshot and sample-data path | `setup.md:20-48,85-100`, `testing.md:13-17`, `playwright.config.ts:4-31`, `theme-card-shots.mjs:1-56` | files opened |
| CI, release and environment rules | `testing.md:45-51`, `contributing.md:23-28`, `releasing.md:16`, `review-notes.md:7-9` | files opened |
| Root `design-system/` is allowed | `structure_test.go:147-164` | file opened |

## Non-Claims

- This research did not build or run the proposed Svelte scripts. It specifies them from the reference behavior and the 1.4.22 source.
- It did not create `design-system/` in HolyArrs, nor any manifest, script, README or picture.
- It did not take new screenshots. It records the existing Playwright, demo seed and `/dev/ui` paths.
- It did not test an actual upgrade to a newer release. The release-move steps are an inferred workflow from the reference `--older` and `--check` tools.
- It did not evaluate the planned feature parts or screens in `specs/context/holyarrs/concept/`. Those belong to the feature topics.
- It did not re-verify the reference tree file counts beyond the component, internal, page and token-group counts listed above.
- It did not check the exact layer placement of each of the 91 `lib/ui` parts. The inventory gives part names and props, not a layer per part.

## Open Questions

- HTML catalogue: omit it unless later wanted. Do not link a file that does not exist.
- Picture capture for the 71 parts not shown in `/dev/ui`: use `/dev/ui` where it works and choose a harness in `app/tests/setups/design-system.mjs` or a design-system capture page during the capture phase. Keep the choice recorded in `scripts/README.md`.
- Layer placement for the 91 parts: assign layers during the manifest phase and store them in `components.json`. No source assigns them today.
- Shared parts outside `lib/ui`: document them on page docs or guides unless a later phase adds them to `components.json`.
- Initial planned part list: feature topics add concept part ids. The schema fields are `id`, `name`, `status: "planned"`, `conceptRef`, `notes`. The file and the rule exist from phase 1 so features can name parts early.
- `lib/ui` root part README count is 81, plus 10 `sk/` parts. Whether `sk/` parts get full part pages or one group page is a build choice in the docs phase. Keep all 10 listed in the icon or component docs.

## References

- `fork/holyarrs/VERSION`, `CHANGELOG.md`
- `fork/holyarrs/docs/dev/architecture.md`, `modules.md`, `testing.md`, `contributing.md`, `releasing.md`, `setup.md`
- `fork/holyarrs/app/frontend/package.json`
- `fork/holyarrs/app/frontend/src/lib/core/tokens.css`, `lib/core/motion.ts`
- `fork/holyarrs/app/frontend/src/lib/accounts/theme-file.ts`, `theme.svelte.ts`, `theme-apply.ts`, `themes/schema.json`, `themes/holyarrs.json`, `test-themes/*`
- `fork/holyarrs/app/frontend/src/lib/ui/` (81 root parts, `sk/` 10 parts, `Icon.svelte`, `Button.svelte`, `WideCard.svelte`, helpers and CSS)
- `fork/holyarrs/app/frontend/src/lib/accounts/Table.svelte`, `lib/alerts/AlertSymbol.svelte`, `lib/alerts/DotList.svelte`, `lib/plugins/RefreshButton.svelte`, sign-in parts
- `fork/holyarrs/app/frontend/src/routes/(frame)/` frame parts and `routes/dev/ui/+page.svelte`
- `fork/holyarrs/app/frontend/src/routes/` 89 `+page.svelte` files, 4 layouts, 8 `+page.ts`
- `fork/holyarrs/app/frontend/scripts/theme-card-shots.mjs`, `check-words.mjs`
- `fork/holyarrs/app/backend/cmd/holyarrs/words_test.go`, `app/backend/tools/structurecheck/structure_test.go`
- `fork/holyarrs/app/frontend/playwright.config.ts`, `app/tests/whole-app/phone-audit.spec.ts`
- `reference/transcriber/design-system/README.md`, `START.md`, `DESIGN.md`
- `reference/transcriber/design-system/components.json`, `pages/pages.json`, `tokens/tokens.json`
- `reference/transcriber/design-system/scripts/component-pages.py`, `component-links.py`, `check-readme-shape.py`, `generate_icons.py`, `generate_brand.py`, `scripts/README.md`
- `reference/transcriber/design-system/components/README.md`, `pages/README.md`, `components/atoms/button/README.md`, `pages/settings/README.md`
- `reference/transcriber/design-system/components/tokens/README.md`, `tokens/README.md`
- `specs/context/decisions/review-notes.md`, `specs/context/decisions/shared-decisions.md`

## Proposed build phases

One merged phase list. Each phase builds, tests and commits alone. Commands run from the HolyArrs repo root. Work on a clone path without spaces. Do not add a phase for code skill updates because topic 001 owns the skill. Planned concept parts are in phase 1 so features can name them early.

### Phase 1: Scaffold folder and planned list

- Slug: `scaffold-planned-list`.
- Goal: create `design-system/` with baseline version pin, empty manifests, folder READMEs and the separate planned concept-parts list.
- Files: `design-system/README.md`, `START.md`, `DESIGN.md`, `version.json`, `components.json`, `pages/pages.json`, `planned.json`, `planned.md`, `components/README.md`, `components/tokens/README.md`, `components/atoms/README.md`, `components/molecules/README.md`, `components/organisms/README.md`, `tokens/README.md`, `guides/README.md`, `pages/README.md`, `scripts/README.md`, `assets/screenshots/.gitkeep`.
- Tests: JSON parse all four files and assert planned ids do not appear in `components.json` or `pages/pages.json`. Run `go test -tags structure ./app/backend/tools/structurecheck`.
- Depends on: nothing. Size: small.

### Phase 2: Token export and token guide

- Slug: `token-export-and-guide`.
- Goal: generate `tokens.json` from `tokens.css` for light, dark, system-dark and look selectors, and document token rules, aliases and theme overrides.
- Files: `design-system/scripts/tokens-export.mjs`, `design-system/scripts/test_tokens_export.mjs`, `design-system/tokens/tokens.json`, `design-system/tokens/README.md`, `design-system/guides/tokens.md`.
- Tests: `node --test design-system/scripts/test_tokens_export.mjs`, `node design-system/scripts/tokens-export.mjs --check`, `node design-system/scripts/tokens-export.mjs --diff`.
- Depends on: `002/scaffold-planned-list`. Size: medium.

### Phase 3: Manifest and generated part pages

- Slug: `manifest-and-part-pages`.
- Goal: generate `components.json` from the 91 `lib/ui` Svelte parts and 42 root helper modules, and fill generated Props, Tokens, Where-used, folder-list and manifest-list blocks in part READMEs.
- Files: `design-system/scripts/build-manifest.mjs`, `design-system/scripts/test_build_manifest.mjs`, `design-system/scripts/component-pages.mjs`, `design-system/scripts/test_component_pages.mjs`, `design-system/components.json`, `design-system/components/<layer>/<part>/README.md` for each real part, `design-system/components/<layer>/README.md`, `design-system/README.md`, `design-system/scripts/README.md`.
- Tests: `node --test design-system/scripts/test_build_manifest.mjs design-system/scripts/test_component_pages.mjs`, `node design-system/scripts/build-manifest.mjs --check`, `node design-system/scripts/component-pages.mjs --check`.
- Depends on: `002/token-export-and-guide`. Size: medium.

### Phase 4: Screenshot capture with sample data

- Slug: `capture-screenshots`.
- Goal: capture real light, dark, desktop and phone pictures for parts and routes from a throwaway demo install and record source hashes.
- Files: `design-system/scripts/capture-screenshots.mjs`, `design-system/scripts/test_capture_screenshots.mjs`, `design-system/pictures.json`, `app/tests/setups/design-system.mjs`, `design-system/components/<layer>/<part>/<gallery>.png`, `design-system/pages/<route>/screenshots/*.png`, `design-system/scripts/README.md`.
- Tests: `node --test design-system/scripts/test_capture_screenshots.mjs`, `HA_URL=http://127.0.0.1:<port> HA_USER=... HA_PASS=... node design-system/scripts/capture-screenshots.mjs --only Button --check`, `node design-system/scripts/capture-screenshots.mjs --check`.
- Depends on: `002/manifest-and-part-pages`. Size: medium.

### Phase 5: Folder links and route coverage

- Slug: `links-and-pages`.
- Goal: keep part and page folders true with real READMEs and pictures, code symlinks, complete `pages.json` and route coverage checks for all 89 routes.
- Files: `design-system/scripts/component-links.mjs`, `design-system/scripts/test_component_links.mjs`, `design-system/scripts/check-pages.mjs`, `design-system/scripts/test_check_pages.mjs`, `design-system/pages/pages.json`, `design-system/pages/README.md`, `design-system/pages/<route>/README.md`, `design-system/pages/<route>/screenshots/README.md`, `design-system/pages/<route>/code/README.md`, `design-system/pages/<route>/code/<file>` symlinks, `design-system/components/<layer>/<part>/<part>.svelte` symlinks, `design-system/scripts/README.md`.
- Tests: `node --test design-system/scripts/test_component_links.mjs design-system/scripts/test_check_pages.mjs`, `node design-system/scripts/component-links.mjs --check`, `node design-system/scripts/check-pages.mjs`, `node design-system/scripts/component-links.mjs --older`.
- Depends on: `002/capture-screenshots`. Size: medium.

### Phase 6: Shape, words and one driver check

- Slug: `shape-words-and-driver`.
- Goal: enforce README shape, links and banned words, and expose one local `design:check` command that runs all checks in order.
- Files: `design-system/scripts/check-readme-shape.mjs`, `design-system/scripts/test_check_readme_shape.mjs`, `design-system/scripts/check.mjs`, `app/frontend/package.json`, `docs/dev/testing.md`, `docs/dev/contributing.md`, `design-system/scripts/README.md`.
- Tests: `node --test design-system/scripts/test_check_readme_shape.mjs`, `node design-system/scripts/check-readme-shape.mjs`, `npm --prefix app/frontend run design:check`.
- Depends on: `002/links-and-pages`. Size: medium.

### Phase 7: Part docs, icons and guides

- Slug: `part-docs-icons-and-guides`.
- Goal: complete hand-written part documentation for all 91 `lib/ui` parts, check the icon list against `Icon.svelte`, and write the guides, `DESIGN.md` and `START.md`.
- Files: `design-system/scripts/check-icons.mjs`, `design-system/scripts/test_check_icons.mjs`, `design-system/assets/icons.md`, `design-system/components/<layer>/<part>/README.md` for all real parts, `design-system/components/atoms/icon/README.md`, `design-system/guides/visual-language.md`, `design-system/guides/controls.md`, `design-system/guides/icons.md`, `design-system/guides/sizes-and-zoom.md`, `design-system/guides/brand.md`, `design-system/guides/constraints.md`, `design-system/guides/README.md`, `design-system/DESIGN.md`, `design-system/START.md`.
- Tests: `node --test design-system/scripts/test_check_icons.mjs`, `node design-system/scripts/check-icons.mjs`, `node design-system/scripts/component-pages.mjs --check`, `node design-system/scripts/check-readme-shape.mjs`, `npm --prefix app/frontend run design:check`.
- Depends on: `002/shape-words-and-driver`. Size: medium.

### Phase 8: Page docs and remaining guides

- Slug: `page-docs-and-guides`.
- Goal: give every one of the 89 routes a full README with real sample-data pictures, and add theme, route and picture guides plus final front page links.
- Files: `design-system/pages/<route>/README.md` for all 89 routes, `design-system/pages/<route>/screenshots/README.md`, `design-system/guides/themes.md`, `design-system/guides/routes.md`, `design-system/guides/pictures.md`, `design-system/guides/README.md`, `design-system/pages/README.md`, `design-system/README.md`.
- Tests: `node design-system/scripts/check-readme-shape.mjs`, `node design-system/scripts/component-links.mjs --check`, `node design-system/scripts/check-pages.mjs`, `npm --prefix app/frontend run design:check`.
- Depends on: `002/part-docs-icons-and-guides`. Size: medium.

### Phase 9: Maintenance loop, release gate and planned gate

- Slug: `maintenance-release-gate`.
- Goal: keep the folder true across code changes and newer releases with version checks, a release diff report, the planned-list gate and written maintenance guides.
- Files: `design-system/guides/keeping-it-true.md`, `design-system/guides/releases.md`, `design-system/scripts/check-version.mjs`, `design-system/scripts/test_check_version.mjs`, `design-system/scripts/release-diff.mjs`, `design-system/scripts/test_release_diff.mjs`, `design-system/scripts/check.mjs`, `design-system/scripts/build-manifest.mjs`, `design-system/scripts/check-pages.mjs`, `design-system/version.json`, `design-system/planned.json`, `design-system/planned.md`, `design-system/README.md`, `design-system/START.md`, `docs/dev/testing.md`, `docs/dev/releasing.md`.
- Tests: `node --test design-system/scripts/test_check_version.mjs design-system/scripts/test_release_diff.mjs`, `node design-system/scripts/check-version.mjs`, `node design-system/scripts/check.mjs`, `npm --prefix app/frontend run design:check`. Fixture test proves `release-diff.mjs` reports a renamed token, prop and route, and the planned gate rejects a planned id in `components.json` or `pages/pages.json`.
- Depends on: `002/page-docs-and-guides`. Size: medium.

## Corrections after review

- System dark does not repeat every explicit dark value (`--on-accent` resolves to `#fff`, not `#000000`, from `tokens.css` line 691), and the parser finds 362 declarations, because one of the 363 text matches stands in a comment at line 303.
- The specs stand on HolyArrs 1.4.26 (shared decision 130), and no HolyArrs file is edited for this topic, also not `package.json` or `docs/dev` (shared decision 14).
