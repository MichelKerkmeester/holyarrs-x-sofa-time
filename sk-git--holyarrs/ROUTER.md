---
title: "HolyArrs Git Router"
description: "Router for sk-git-holyarrs: the jobs, the modes and the resource each job loads."
trigger_phrases:
  - "sk-git-holyarrs router"
  - "holyarrs git routing"
importance_tier: normal
contextType: general
version: 0.6.2.0
router_state: active
skill_pointer: SKILL.md
---

# HolyArrs Git Router

The router for [`SKILL.md`](./SKILL.md). It maps each job to the resource that answers it. Every path stays inside this skill folder, except `fork/repin.sh`, which the repin recipe names.

---

## 1. OVERVIEW

The router answers one question: given a request, which skill-local resource loads, in what order, and what happens when nothing matches. Every path below stays inside this skill folder, and no resource loads before a job selects it.

### Purpose

The request signals are the Git jobs of this fork: picking the mode, the checks before work and before a push, the recipes of both modes, the playbook and the feature catalog. The resource families are the scripts in `scripts/`, the mode references and recipes in `references/`, the lists in `assets/`, the playbook in `manual-testing-playbook/` and the catalog in `references/feature-catalog/feature-catalog.md`.

### Usage

- Deciding which skill-local resource a Git job loads, and in what order.
- Checking what happens when no job matches: `UNKNOWN_FALLBACK` with the checklist, never a guess.

---

## 2. INTENT MODEL

One bullet per job family: the intent, the phrasing that fires it, and the exact files it loads. The jobs table in section 3 holds the same jobs in rank order, and the machine block in section 6 projects them. Keep the three in sync: when a row changes, change the matching bullet and the matching pseudocode entry.

- **Pick the mode**: "mode", "which mode", "fork or contribute", "unclear" run `scripts/mode.sh` with the goal from the request, then load the mode reference it answers: `references/mode-fork.md` or `references/mode-contribute.md`.
- **Read the owner stop file**: "stop file", "mode protect", "owner stop" read `local/MODE-PROTECT.md` when it exists, before both modes. The file is private and git-ignored. Its stop wins over every other rule.
- **Check before work**: "preflight", "before commit", "settings", "signing", "noreply" run `scripts/preflight.sh` with the mode from `mode.sh`.
- **Check a push**: "push", "before push", "push-check" run `scripts/push-check.sh` and load `references/recipes/push.md`. This job stands before the plain ignore check, so the word push routes to the gate that prints the push command.
- **Check the ignores**: "ignore", "ignored", "private place", "publication" run `scripts/check-ignored.sh` with `assets/ignore-probes.tsv`.
- **Check for private details**: "private", "secret", "check-private", "before post" run `scripts/check-private.sh` and load `references/recipes/check-private.md`.
- **Check the workflows**: "workflow", "workflows stay off" run `scripts/check-workflows.sh` with `assets/workflows.tsv`.
- **Read the repository settings**: "repository settings", "ruleset", "DIFF" run `scripts/check-repo-settings.sh` with `assets/repo-settings.md`.
- **Check their rules**: "upstream rules", "pinned files", "changed rules" run `scripts/check-upstream-rules.sh` with `assets/upstream-rules.lock`.
- **Check the branch**: "check contribution", "fork finding", "clean branch" run `scripts/check-contribution.sh` with `assets/fork-paths.txt`, `assets/fork-markers.txt` and `assets/trailers.txt`.
- **Check a text**: "check text", "seal", "verify", "CLA box" run `scripts/check-text.sh`.
- **Check the skill is complete**: "check-skill", "complete skill", "missing recipe" run `scripts/check-skill.sh`.
- **Fork mode recipes**: "start work", "commit", "signed commit", "repin", "new release" load `references/recipes/start-work.md`, `references/recipes/commit.md`, `references/recipes/push.md` and `references/recipes/repin.md` with `fork/repin.sh`.
- **Contribute mode recipes**: "start contribution", "take over", "prepare issue", "prepare pull request", "answer review" run `scripts/start-contribution.sh` and load `references/recipes/take-over-a-fix.md`, `references/recipes/prepare-issue.md`, `references/recipes/prepare-pull-request.md` and `references/recipes/answer-review.md`.
- **Read the mode rules**: "fork mode", "sofa-time", "contribute mode", "contribute rules" load `references/mode-fork.md` or `references/mode-contribute.md`.
- **Read the feature catalog**: "feature catalog", "catalog", "what the skill does" load `references/feature-catalog/feature-catalog.md`, the one list of what the skill does today.
- **Try a scenario**: "playbook", "scenario", "manual test" load `manual-testing-playbook/manual-testing-playbook.md`, the scenario index.
- **Run the tests**: "test", "run-all", "stand-in" run `tests/run-all.sh`.
- **Read the contract**: "start", "overview", "rules", "modes" load `SKILL.md`.

A request that matches no job returns `UNKNOWN_FALLBACK`: name the jobs in section 3 and ask which one the request means. Never guess a mode. The contribute jobs answer inside contribute mode only. They post nothing. The owner runs every posting step after reading the text.

---

## 3. JOBS

One table holds every job. The first matching job wins. A request that matches no job returns `UNKNOWN_FALLBACK`: name the jobs below and ask which one the request means. Never guess a mode.

| Job | Intent signals | Loads |
|-----|----------------|-------|
| Pick the mode | mode, which mode, fork or contribute, unclear | `scripts/mode.sh` with the goal from the request |
| Read the owner stop file | stop file, mode protect, owner stop | `local/MODE-PROTECT.md` when it exists, before both modes |
| Check a push | push, before push, push-check | `scripts/push-check.sh` and `references/recipes/push.md` |
| Check before work | preflight, before commit, settings, signing, noreply | `scripts/preflight.sh` with the mode from `mode.sh` |
| Check the ignores | ignore, ignored, private place, before push, publication | `scripts/check-ignored.sh` and `assets/ignore-probes.tsv` |
| Check for private details | private, secret, check-private, before push, before post | `scripts/check-private.sh` and `references/recipes/check-private.md` |
| Check the workflows | workflow, workflows stay off | `scripts/check-workflows.sh` and `assets/workflows.tsv` |
| Read the repository settings | repository settings, ruleset, DIFF | `scripts/check-repo-settings.sh` and `assets/repo-settings.md` |
| Check their rules | upstream rules, pinned files, changed rules | `scripts/check-upstream-rules.sh` with `assets/upstream-rules.lock` |
| Check the branch | check contribution, fork finding, clean branch | `scripts/check-contribution.sh` with `assets/fork-paths.txt`, `assets/fork-markers.txt` and `assets/trailers.txt` |
| Check a text | check text, seal, verify, CLA box | `scripts/check-text.sh` |
| Check the skill is complete | check-skill, complete skill, missing recipe | `scripts/check-skill.sh` |
| Start work in fork mode | start work, first commit, workspace | `references/recipes/start-work.md` |
| Commit in fork mode | commit, signed commit, commit title | `references/recipes/commit.md` |
| Repin to a new release | repin, new release, forced push | `references/recipes/repin.md` and `fork/repin.sh` |
| Start a contribution | start contribution, clean work folder, contrib branch | `scripts/start-contribution.sh` |
| Take over a fix | take over, carry a fix, clean branch | `references/recipes/take-over-a-fix.md` |
| Prepare an issue | prepare issue, issue text, search issues | `references/recipes/prepare-issue.md` |
| Prepare a pull request | prepare pull request, pr text, template | `references/recipes/prepare-pull-request.md` |
| Answer a review | answer review, review comment, reply | `references/recipes/answer-review.md` |
| Read the fork mode rules | fork mode, sofa-time, rules of our repository | `references/mode-fork.md` |
| Read the contribute rules | contribute mode, contribute rules | `references/mode-contribute.md` |
| Read the feature catalog | feature catalog, catalog, what the skill does | `references/feature-catalog/feature-catalog.md` |
| Run the tests | test, run-all, stand-in | `tests/run-all.sh` |
| Try a scenario | playbook, scenario, manual test | `manual-testing-playbook/manual-testing-playbook.md` |
| Read the contract | start, overview, rules, modes | `SKILL.md` |

The push check stands before the ignore check, so the word push routes to the gate that prints the push command and not to the plain ignore check. The contribute jobs answer inside contribute mode only. They post nothing. The owner runs every posting step after reading the text.

---

## 4. MODES

| Mode | When `mode.sh` answers it | Branch | Remote |
|------|---------------------------|--------|--------|
| `fork` | The goal is `fork` and the branch is not `contrib/*`, or the goal is `unknown` and the branch is `sofa-time` | `sofa-time` | `origin` is our public fork |
| `contribute` | The goal is `contribute` with an `upstream` of HolyArrs and a branch `contrib/*` or a clean tree, or the goal is `unknown` and the branch is `contrib/*` | `contrib/*` | `upstream` points at HolyArrs |

The modes never mix. When the goal and the branch disagree, or a remote is unknown, `mode.sh` answers `ASK` and the agent waits for the owner.

---

## 5. RESOURCE MAP

| Resource | Kind | Answers |
|----------|------|---------|
| `SKILL.md` | contract | The two modes, the rules, the integration points |
| `ROUTER.md` | router | This map |
| `README.md` | reference | What the skill is and how to run the checks |
| `graph-metadata.json` | identity | Family, trigger words and edges for the advisor |
| `leaf-manifest.config.json` | identity | The workflow mode and the leaf roots the manifest generator walks |
| `leaf-manifest.json` | generated | The typed leaf pairs the router contract reads |
| `leaf-aliases.json` | generated | The identity projection of the manifest |
| `references/feature-catalog/feature-catalog.md` | catalog | The one list of what the skill does today |
| `manual-testing-playbook/manual-testing-playbook.md` | playbook | The scenario index |
| `manual-testing-playbook/` | playbook | The scenario files behind the index |
| `manual-testing-playbook/z_benchmark/README.md` | benchmark | The layout of the run reports and how to run them |
| `manual-testing-playbook/z_benchmark/reports/README.md` | benchmark | The index of saved playbook runs |
| `scripts/lib.sh` | script | Shared functions: remote and branch reading, url matching |
| `scripts/mode.sh` | script | The mode table |
| `scripts/preflight.sh` | script | The stop table |
| `scripts/check-ignored.sh` | script | The probe and tracked file checks |
| `scripts/check-private.sh` | script | The private details check |
| `scripts/push-check.sh` | script | The gate before a push |
| `scripts/check-workflows.sh` | script | The workflow table check |
| `scripts/check-repo-settings.sh` | script | The repository settings check, GET calls only |
| `scripts/check-upstream-rules.sh` | script | The check on changed rules of HolyArrs |
| `scripts/start-contribution.sh` | script | The clean work folder |
| `scripts/check-contribution.sh` | script | The check on a contribution branch |
| `scripts/check-text.sh` | script | The check and the seal of a text |
| `scripts/check-skill.sh` | script | The completeness check of the skill |
| `assets/ignore-probes.tsv` | data | Paths that must be kept or ignored |
| `assets/private-patterns.tsv` | data | Content patterns for the private check |
| `assets/forbidden-paths.txt` | data | Path patterns that never go public |
| `assets/private-allow.tsv` | data | Allow entries for the private check |
| `assets/allowed-pictures.txt` | data | Picture paths that are allowed under a forbidden folder |
| `assets/reviewed-secrets.tsv` | data | Reviewed false secrets for the private check |
| `assets/workflows.tsv` | data | Every workflow file with its wanted state |
| `assets/repo-settings.md` | reference | The wanted repository settings |
| `assets/ruleset-main-protection.json` | data | The wanted ruleset |
| `assets/upstream-rules.lock` | data | The pinned rule files of HolyArrs |
| `assets/fork-paths.txt` | data | Paths of ours that never go to HolyArrs |
| `assets/fork-markers.txt` | data | Words of ours that never go to HolyArrs |
| `assets/trailers.txt` | data | Refused commit trailers |
| `references/mode-fork.md` | reference | The rules of fork mode |
| `references/mode-contribute.md` | reference | The rules of contribute mode |
| `references/recipes/start-work.md` | recipe | How work starts in fork mode |
| `references/recipes/commit.md` | recipe | How a commit is made in fork mode |
| `references/recipes/push.md` | recipe | How a push is checked and who runs it |
| `references/recipes/repin.md` | recipe | How the fork moves to a new release |
| `references/recipes/check-private.md` | recipe | How to run the private check and repair findings |
| `references/recipes/take-over-a-fix.md` | recipe | How one fix moves to a clean branch |
| `references/recipes/prepare-issue.md` | recipe | How an issue text is prepared |
| `references/recipes/prepare-pull-request.md` | recipe | How a pull request text is prepared |
| `references/recipes/answer-review.md` | recipe | How a review comment is answered |
| `tests/lib.sh` | test | Stand-in repositories with their own settings |
| `tests/run-all.sh` | test | Runs every `test-*.sh` |
| `tests/test-check-skill.sh` | test | The completeness check fails on a missing piece |
| `changelog/v0.1.0.0.md` | notes | The first release |
| `changelog/v0.2.0.0.md` | notes | The private details check |
| `changelog/v0.3.0.0.md` | notes | Fork mode |
| `changelog/v0.4.0.0.md` | notes | Contribute mode |
| `changelog/v0.5.0.0.md` | notes | Playbook and final pass |
| `changelog/v0.6.0.0.md` | notes | Reviewed secrets for false findings |
| `changelog/v0.7.0.0.md` | notes | Machine names and ignore files of the scanned repository |
| `changelog/v0.8.0.0.md` | notes | The skill standard form, the catalog route and the playbook form |

---

## 6. MACHINE ROUTER

The one machine-readable projection of the intent model above, written as `## MACHINE ROUTER` so every reader finds it. This section is the last in the file, and it holds the only pseudocode. The jobs table in section 3 is the full job list. The pseudocode shows the shape for the markdown corpus, and a script runs instead of loading. A request that matches no job returns `UNKNOWN_FALLBACK` with that checklist, never a silent default and never an empty result.

```python
from pathlib import Path

SKILL_ROOT = Path(__file__).resolve().parent
RESOURCE_BASES = (SKILL_ROOT / "references", SKILL_ROOT / "assets")

# The mode reference a run loads once scripts/mode.sh has answered.
mode_resource = {
    "fork": "references/mode-fork.md",
    "contribute": "references/mode-contribute.md",
}

# Job signals in rank order. The first matching job wins, like the table in section 3.
job_signals = [
    ("pick-the-mode", ("mode", "which mode", "fork or contribute", "unclear")),
    ("check-a-push", ("push", "before push", "push-check")),
    ("check-before-work", ("preflight", "before commit", "settings", "signing")),
    ("check-the-ignores", ("ignore", "ignored", "private place", "publication")),
    ("check-for-private-details", ("private", "secret", "check-private", "before post")),
    ("read-the-feature-catalog", ("feature catalog", "catalog", "what the skill does")),
    ("try-a-scenario", ("playbook", "scenario", "manual test")),
]

# The markdown each job loads. Scripts run instead of loading, so they stay out of this map.
job_resources = {
    "pick-the-mode": [],
    "check-a-push": ["references/recipes/push.md"],
    "check-before-work": [],
    "check-the-ignores": [],
    "check-for-private-details": ["references/recipes/check-private.md"],
    "read-the-feature-catalog": ["references/feature-catalog/feature-catalog.md"],
    "try-a-scenario": ["manual-testing-playbook/manual-testing-playbook.md"],
}

unknown_fallback_checklist = [
    "Name the job from the table in section 3",
    "Give the goal: fork, contribute or unknown",
    "Say which check should run",
]

def discover_markdown_resources() -> set[str]:
    docs = []
    for base in RESOURCE_BASES:
        if base.exists():
            docs.extend(p for p in base.rglob("*.md") if p.is_file())
    return {p.relative_to(SKILL_ROOT).as_posix() for p in docs}

def _guard_in_skill(relative_path: str) -> str:
    resolved = (SKILL_ROOT / relative_path).resolve()
    resolved.relative_to(SKILL_ROOT)
    if resolved.suffix.lower() != ".md":
        raise ValueError(f"Only skill-local markdown resources are routable: {relative_path}")
    return resolved.relative_to(SKILL_ROOT).as_posix()

def route_resources(request, mode=None):
    inventory = discover_markdown_resources()
    text = request.lower()
    job = next((name for name, words in job_signals if any(w in text for w in words)), None)
    if job is None:
        return {"load_level": "UNKNOWN_FALLBACK", "needs_disambiguation": True, "checklist": unknown_fallback_checklist}
    loaded = []
    paths = ([mode_resource[mode]] if mode in mode_resource else []) + job_resources.get(job, [])
    for relative_path in paths:
        guarded = _guard_in_skill(relative_path)
        if guarded in inventory and guarded not in loaded:
            loaded.append(guarded)
    return {"job": job, "resources": loaded}
```

The guard is what keeps a path inside this skill folder. A path that is not in the discovered inventory does not load, so a job that names a file that is not there yet fails quiet instead of guessing.
