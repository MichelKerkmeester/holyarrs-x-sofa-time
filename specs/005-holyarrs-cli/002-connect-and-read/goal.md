---
title: "Goal: Connect and read"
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
    packet_pointer: "005-holyarrs-cli/002-connect-and-read"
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
# Goal: Connect and read

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person or an AI can add a server with a hidden key, see who the key is, list the routes of that server and call every read route on a released HolyArrs.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | This phase sends only `GET` and `HEAD` with scope `read`, `health_read` or `calendar_read`. Every other method or scope ends with exit 2. |
| D2 | The keychain is written through standard input of `security`. A key file has mode 0600 and is refused when group or others can read it. A failed keychain call never falls back to a file. |
| D3 | An argument that starts with `hak_` ends with exit 2 and sends nothing. No variable names a key file for one call. |
| D4 | The client follows no redirect. |
| D5 | The module needs only the Go standard library. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestKeyStore|TestKeyOnCommandLine|TestNoRedirect|TestNoSecretsShown' -count=1 -v)" && rg -q '^--- PASS: TestKeyStore' <<<"$out" && rg -q '^--- PASS: TestKeyOnCommandLine' <<<"$out" && rg -q '^--- PASS: TestNoRedirect' <<<"$out" && rg -q '^--- PASS: TestNoSecretsShown' <<<"$out"` exits 0: the key stays out of command lines, other hosts and output
- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestServerAdd|TestApiGet' -count=1 -v)" && rg -q '^--- PASS: TestServerAdd' <<<"$out" && rg -q '^--- PASS: TestApiGet' <<<"$out"` exits 0: a bad key saves nothing and only read routes are called
- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestRoutes|TestStatus' -count=1 -v)" && rg -q '^--- PASS: TestRoutes' <<<"$out" && rg -q '^--- PASS: TestStatus' <<<"$out"` exits 0: routes and status show what the key and server hold
- [ ] `test -f fork/holyarrs-cli/go.mod && ! rg -q '^require' fork/holyarrs-cli/go.mod` exits 0: the module has no outside requirement
- [ ] `bash fork/holyarrs-cli/build.sh && test "$(ls fork/holyarrs-cli/dist | wc -l | tr -d ' ')" = "4" && git check-ignore -q fork/holyarrs-cli/dist` exits 0: four built files come out and Git ignores them
- [ ] `(cd fork/holyarrs-cli && go vet ./... && go test ./... -count=1)` exits 0: the program builds, vets and passes its tests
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
| Phase | Pending | Not built yet |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
