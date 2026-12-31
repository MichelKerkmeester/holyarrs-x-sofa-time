---
title: "Goal: HolyArrs CLI and its skill"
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
    packet_pointer: "005-holyarrs-cli"
    last_updated_at: "2026-12-30T07:00:00Z"
    last_updated_by: "claude"
    recent_action: "Authored the durable directive"
    next_safe_action: "Execute against the completion criteria"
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
# Goal: HolyArrs CLI and its skill

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** An AI can do in HolyArrs what its person and key may do, with the program `holyarrs-cli` and the skill `sk-cli-holyarrs`, and a yes comes before anything risky.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The program talks only to the HTTP API with a key, never to the database or files. It works on a released HolyArrs and learns the routes of its server (shared decision 116). |
| D2 | The group of a route decides the care of a write. Every plain read runs at once (shared decisions 116 and 129). |
| D3 | The key stands in the keychain or a private file. It never appears in output, logs, a cache or a command line. |
| D4 | The work stands in `fork/holyarrs-cli` and `sk-cli--holyarrs`. No phase changes a file of HolyArrs. It is its own Go module. |
| D5 | Server, container and VPN work stay with the NAS skill. |
| D6 | No phase waits for a feature. Each feature later brings its own commands (shared decisions 117 and 122). |
| D7 | The builder commits on the machine. A push needs the word of the owner, and no private detail is ever public (shared decision 120). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:binding -->
## 2. BINDING

**Read the child goal before working a phase.** Each is authoritative for its
phase and binds as if written here.

| Phase | Goal document |
|-------|---------------|
| 001-research-holyarrs-cli | `001-research-holyarrs-cli/goal.md` |
| 002-connect-and-read | `002-connect-and-read/goal.md` |
| 003-care-and-writes | `003-care-and-writes/goal.md` |
| 004-route-places-check | `004-route-places-check/goal.md` |
| 005-everyday-library | `005-everyday-library/goal.md` |
| 006-everyday-activity | `006-everyday-activity/goal.md` |
| 007-skill-and-commands | `007-skill-and-commands/goal.md` |
| 008-catalog-and-playbook | `008-catalog-and-playbook/goal.md` |
| 009-fork-feature-commands | `009-fork-feature-commands/goal.md` |

**Precedence.** Decisions above outrank child detail. Child detail outranks any
summary of it. Name a conflict rather than resolving it silently.

**Stop.** Only the criteria below decide done. An evaluator sees the objective
string, not these files.
<!-- /ANCHOR:binding -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(cd fork/holyarrs-cli && go vet ./... && go test ./... -count=1)` exits 0: the whole program builds, vets and passes its tests
- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestGroupsMatchRouteGroups|TestPlanSendsNoChange|TestNoRedirect|TestNoSecretsShown' -count=1 -v)" && rg -q '^--- PASS: TestGroupsMatchRouteGroups' <<<"$out" && rg -q '^--- PASS: TestPlanSendsNoChange' <<<"$out" && rg -q '^--- PASS: TestNoRedirect' <<<"$out" && rg -q '^--- PASS: TestNoSecretsShown' <<<"$out"` exits 0: risky writes wait for a yes and the key does not leak
- [ ] `bash fork/holyarrs-cli/check-release.sh` exits 0: every route has one place and every command names real routes
- [ ] `bash fork/holyarrs-cli/build.sh && test "$(ls fork/holyarrs-cli/dist | wc -l | tr -d ' ')" = "4" && git check-ignore -q fork/holyarrs-cli/dist` exits 0: four built files come out and Git ignores them
- [ ] `(cd fork/holyarrs-cli && go build -o dist/holyarrs-cli .) && node sk-cli--holyarrs/scripts/link.cjs --check && bash sk-cli--holyarrs/scripts/check-names.sh && bash fork/check-skills.sh sk-cli--holyarrs` exits 0: the skill is linked, true and meets the standards
- [ ] `python3 specs/016-build-loop/001-graph/scripts/verify-phase.py 005/009` exits 0: the last phase has a green receipt for its criteria
- [ ] `go test ./app/backend/tools/structurecheck -run 'TestCommentHygiene' -count=1` exits 0: our code passes the comment check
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
| Topic | Pending | Not built yet |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-31 | The criterion with the name check builds the program for this computer first. The check needs it, and the criterion before it empties the folder. |
| Amendment, 2026-12-30 | The name check is called `check-names.sh`. The standard for a skill allows no underscore in a file name, and the agreed name existed only as a link on one machine. |
| Amendment, 2026-12-30 | The owner wants every skill we make to meet the standards for a skill, a feature catalog and a manual testing playbook (shared decision 143). |
<!-- /ANCHOR:log -->
