---
title: "Goal: Private details check"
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
    packet_pointer: "004-holyarrs-git-skill/003-private-details-check"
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
# Goal: Private details check

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can check commits, a history or a text for secrets and private details before anything goes public, without the found value being shown.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Exit 0 is clean, 1 is a finding, 2 is `STOP:` when it cannot check. No `gitleaks`, no word list or a bad range never passes. |
| D2 | A finding names the rule and the place, never the value. `gitleaks` runs with `--redact`. |
| D3 | The word list stands outside every repository and the owner writes it. No real name goes into a repository, also not in tests. |
| D4 | An allow entry frees one rule, path and exact text. It never frees `secret` or `private-word`. |
| D6 | A false `secret` is freed only by a reviewed fingerprint in `assets/reviewed-secrets.tsv`: a SHA-256 over the `gitleaks` rule, the path and the full text of the line. It holds no value and no commit, so it outlives a rebase, and any change of rule, path or text brings the finding back. The owner says yes to each entry. Nothing frees `private-word`. |
| D5 | The check only reports. It adds no hook, repairs nothing and rewrites no history. A line removed by a later commit still counts. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; bash sk-git--holyarrs/tests/test-check-private.sh | rg -q PASS` exits 0: each rule is found, clean sets pass and no output holds a planted value.
- [ ] `d=$(mktemp -d) && printf 'zzqword\n' > "$d/words" && printf 'see /%s/nobody/x at %s.168.7.9 zzqword\n' Users 192 > "$d/text" || exit 1; out="$(HOLYARRS_PRIVATE_WORDS="$d/words" bash sk-git--holyarrs/scripts/check-private.sh . --text "$d/text" 2>&1)"; test $? = 1 || exit 1; for r in home-path private-address private-word; do printf '%s\n' "$out" | rg -q "^PRIVATE $r " || exit 1; done; ! printf '%s\n' "$out" | rg -q 'nobody|168\.7|zzqword'` exits 0: a made-up path, address and word are each reported and none is printed.
- [ ] `d=$(mktemp -d) || exit 1; out="$(HOLYARRS_PRIVATE_WORDS="$d/none" bash sk-git--holyarrs/scripts/check-private.sh . --staged 2>&1)"; test $? = 2 && printf '%s\n' "$out" | rg -q '^STOP:'` exits 0: a missing word list stops the check.
- [ ] `d=$(mktemp -d) && printf 'zzqword\n' > "$d/words" || exit 1; HOLYARRS_PRIVATE_WORDS="$d/words" bash sk-git--holyarrs/scripts/check-private.sh . --all >/dev/null 2>&1; test $? -le 1` exits 0: the check finishes on every commit of ours.
- [ ] `rg -q 'private-words.txt' sk-git--holyarrs/references/recipes/check-private.md && rg -q check-private sk-git--holyarrs/ROUTER.md && rg -q check-private sk-git--holyarrs/SKILL.md` exits 0: the recipe, the route and the contract name the check.
- [ ] `bash sk-git--holyarrs/tests/run-all.sh` exits 0: all tests of the skill pass.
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
| Private details check | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The check also reads the names of the computer, the login, the wifi networks and the ssh hosts by itself, on the word of the owner ("Cant we prevent that without literal name lists", "do as rec"). It never prints a value, and a name that is an everyday word is skipped. A `.gitleaksignore` can no longer hide a secret. |
| D6 added, 2026-12-30 | The owner agreed to a list of reviewed fingerprints. Five findings are no secrets, and without a way to free them the push check could never pass. The list starts empty. |
| Word list in use, 2026-12-30 | An AI drafted the word list outside every repository and the owner approved it. It holds devices, network and other projects. The owner left out library titles, names of people and accounts. |
<!-- /ANCHOR:log -->
