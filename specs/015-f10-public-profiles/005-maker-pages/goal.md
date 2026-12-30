---
title: "Goal: Maker pages"
description: "The durable directive this packet executes against and the criteria that decide when it is done."
trigger_phrases:
  - "packet goal"
  - "durable directive"
  - "completion criteria"
  - "goal binding"
importance_tier: "important"
contextType: "planning"
_memory:
  continuity:
    packet_pointer: "015-f10-public-profiles/005-maker-pages"
    last_updated_at: "2026-12-30T07:00:00Z"
    last_updated_by: "claude"
    recent_action: "Authored the durable directive"
    next_safe_action: "Wait for the review of the owner"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "goals-2026-12-30"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
# Goal: Maker pages

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A signed-in person opens a maker page at /add-ons/makers/[login] with the plugins and themes of that maker from the existing signed lists, and maker names link there.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The answer holds only public catalog fields: no account, library, server or sign-in field, and no comment, reaction or like. |
| D2 | A theme matches a maker by its `github` field only, a plugin by `developers` or else its author login, and under `HolyArrs` only signed rows appear. No verified mark. |
| D3 | A Kid may open the page. The owner switch for public profiles also hides it. |
| D4 | A person who is not the owner sees no link to an owner-only page. |
| D5 | The approved mockup is the picture that counts (shared decision 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/plugins -run '^TestMakerMatch$|^TestMakerNeverSendsPrivateFields$|^TestMakerHasNoSocialFields$|^TestMakerKidMayOpen$|^TestMakerHiddenWhenFeatureOff$' -count=1 -v)" && for t in 'TestMakerMatch ' 'TestMakerNeverSendsPrivateFields ' 'TestMakerHasNoSocialFields ' 'TestMakerKidMayOpen ' 'TestMakerHiddenWhenFeatureOff '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: matching is right and nothing private is sent.
- [ ] `for s in 'made by card' 'member sees no add-on links'; do rg -qF -- "$s" app/tests/plugins/makers.spec.ts || exit 1; done && (npm --prefix app/frontend run test:e2e:plugins -- makers.spec.ts)` exits 0: the maker page and the card work, without owner links for members.
- [ ] `for s in api/v1/makers; do rg -qF -- "$s" app/backend/internal/accounts/plugin_scopes.json || exit 1; done && (go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup -count=1) && for s in '/add-ons/makers/[login]'; do rg -qF -- "$s" app/backend/internal/core/parts/table_screens.go || exit 1; done && (go test ./app/backend/internal/core/parts -count=1)` exits 0: the route and page have their owner and are closed to plugins.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the route table and snapshots match.
- [ ] `for s in '/add-ons/makers/[login]'; do rg -qF -- "$s" app/tests/whole-app/phone-audit.spec.ts || exit 1; done && (npm --prefix app/frontend run test:e2e:phone-audit) && (node design-system/scripts/check.mjs)` exits 0: the page fits a phone and the design system pages are current.
- [ ] `bash fork/holyarrs-cli/check-release.sh && for s in api/v1/makers; do rg -qF -- "$s" fork/sk-cli--holyarrs/references/commands.md || exit 1; done` exits 0: the CLI and its skill know the new route.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:log -->
## 4. LOG

Everything below is VOLATILE. It is not part of the directive, it is not copied
into the objective, and it is expected to grow. Progress, evidence, deviations
and findings belong here.

### Progress

| Item | State | Evidence |
|------|-------|----------|
| Maker pages | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
