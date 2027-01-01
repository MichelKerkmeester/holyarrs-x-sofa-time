---
name: sk-git-holyarrs
description: "Git work on the HolyArrs fork in two modes, with checks before work and before a push, and a playbook on stand-in repositories."
allowed-tools: [Read, Bash, Grep, Glob]
version: 0.8.2.0
metadata:
  family: sk-util
---

<!-- Keywords: HolyArrs, sk-git-holyarrs, fork mode, contribute mode, preflight, check-ignored, check-private, mode.sh -->

# HolyArrs Git - Two Modes, One Skill

Git work on this fork of HolyArrs runs in one of two modes. This skill picks the mode from the remote and the goal, asks when the answer is unclear, and checks the repository before work starts and before anything goes public.

---

## 1. WHEN TO USE

- A task commits, pushes or prepares Git work in this repository or in a clone of it.
- The work targets our fork or HolyArrs itself.
- A push is being prepared and the private places must stay private.

### When NOT to Use

- Worktrees, branch naming, conventional commits, finishing and push permission belong to the general git skill. This skill repeats none of them.
- The code change itself belongs to the code skill of the surface you change.

---

## 2. SMART ROUTING

Use this skill for Git work on this fork of HolyArrs: a commit, a push, a contribution, or a check before any of them.
The first signal is the goal and the remote, because `scripts/mode.sh` picks the fork or contribute mode before any file loads.
Load the mode reference first, `references/mode-fork.md` or `references/mode-contribute.md`, then the recipe the job names.
When this checkout has `local/MODE-PROTECT.md`, read it before both modes and follow it before each commit, push or post. Git ignores that folder. It holds the private checks of the owner, and its stop wins over every other rule here.
The jobs table in [`ROUTER.md`](./ROUTER.md) maps each job to the script or file that answers it; read it before selecting a resource.
Keep every path inside this skill folder, and load a file only when it exists.
When two jobs match about equally, follow both in the order the table lists them.
When nothing matches, report `UNKNOWN_FALLBACK` with the router checklist instead of guessing.
The machine router lives in [`ROUTER.md`](./ROUTER.md); its pseudocode stays there, not here.

---

## 3. HOW IT WORKS

1. The request names the goal: `fork`, `contribute` or `unknown`.
2. `scripts/mode.sh <repo-dir> <goal>` prints `MODE: fork` or `MODE: contribute` with exit 0, or `ASK: <reason>` with exit 2. It reads the remotes, the branch and the goal. It changes nothing. On `ASK` the agent says the line and waits for the owner.
3. `scripts/preflight.sh <repo-dir> <mode>` prints `OK: preflight <mode>` with exit 0, or one `STOP: <reason>` line with exit 1. It reads settings only and never sets them. On `STOP` the work does not start.
4. Before a first publication, `scripts/check-ignored.sh <repo-dir>` prints one `STOP:` line with exit 1 on a problem. Otherwise it lists ignored files with `IGNORED:` and prints `OK: check-ignored`.
5. Before every push and every posted text, `scripts/check-private.sh <repo-dir> <mode>` scans commits, a history, staged changes or a text for secrets and private details. It prints `OK: check-private <n> commits, <m> files` with exit 0, one `PRIVATE <rule> <commit>:<path>:<line>` per finding with exit 1, or `STOP: <reason>` with exit 2 when it cannot check. It never prints the found value. A false secret is freed only by an entry the owner said yes to in `assets/reviewed-secrets.tsv`. With `--fingerprints` it prints the fingerprint of each open secret, so the owner can review it. When findings were freed it prints `REVIEWED <n> secret findings`. It also reads names of the machine at each run and reports them as findings of the rule `machine-name`, with `SKIPPED machine-name <kind> <reason>` lines that hold no value. The git modes scan a mirror clone, so an ignore file of the scanned repository cannot hide a secret. See `references/recipes/check-private.md`.

### The two modes never mix

- `fork` mode works on our public fork `skilled_app_holyarrs-x-sofatime`, on the branch `sofa-time`. Our tools and specs stay in it.
- `contribute` mode carries one fix to HolyArrs, on a branch `contrib/*` that starts from `upstream`. Nothing of our fork goes into it.
- A commit made in one mode never lands in a push of the other mode. When the goal and the branch disagree, the skill asks instead of choosing.

### The name and the folder differ on purpose

The `name` in this file is `sk-git-holyarrs` and the folder is `sk-git--holyarrs`. They differ on purpose, like the code skill does. `fork/check-skills.sh` checks a copy that carries the name, so the two never have to match on disk.

---

## 4. RULES

### ALWAYS

- Run `mode.sh` before any Git work and `preflight.sh` before the first commit.
- Run `check-private.sh` before every push and every posted text.
- Read the line a script prints and stop on `ASK` or `STOP`. Never answer for the owner.
- Keep private details out of tracked files: no real names of people, no home network addresses, no paths of one machine, no keys.
- Run the tests in `tests/` after a change to a script. They use stand-in repositories and never reach a network.

### NEVER

- Never push, and never offer to run the push. The owner runs every push and every remote change.
- Never open the private word list and never repeat a found word or name in the chat. Name the rule and the place that the check prints. The owner opens the file.
- Never edit an ignore file of HolyArrs. Our rules stand in `specs/.gitignore`, `fork/.gitignore` and `.git/info/exclude`.
- Never set a setting in a script of this skill. The scripts read settings only.
- Never name an AI tool in a script. `TestCommentHygiene` of HolyArrs reads every tracked `.sh` file.

### ESCALATE IF

- `mode.sh` answers `ASK`. Say the line and wait.
- `preflight.sh` answers `STOP`. Say the line and wait. Only the owner adds a remote, a signing key or a push.
- `fork/.git` exists. `fork/` is no repository of its own. Stop and ask the owner.

---

## 5. SUCCESS CRITERIA

- The mode is known before any work starts.
- Every stop of the preflight table fires in the tests.
- `bash sk-git--holyarrs/tests/run-all.sh` exits 0.
- `bash sk-git--holyarrs/scripts/check-skill.sh` prints `OK: check-skill`, so no recipe, route, test or link is missing.
- Every scenario of `manual-testing-playbook/` runs on stand-in repositories and meets its pass rule.
- No file of HolyArrs changes.

---

## 6. INTEGRATION POINTS

- General git skill: `.skilled/skills/sk-git/SKILL.md` owns worktrees, conventional commits, finishing and push permission.
- Repository rules: `AGENTS.md` at the root and `fork/AGENTS.md`.
- Local link: `.skilled/skills/local-sk-git--holyarrs` points at `sk-git--holyarrs` and is never committed.

---

## 7. REFERENCES AND RELATED RESOURCES

- Entry: `README.md`.
- Machine router: `ROUTER.md`.
- Detection and graph identity: `graph-metadata.json`.
- Scripts: `scripts/lib.sh`, `scripts/mode.sh`, `scripts/preflight.sh`, `scripts/check-ignored.sh`, `scripts/check-private.sh`, `scripts/push-check.sh`, `scripts/check-workflows.sh`, `scripts/check-repo-settings.sh`, `scripts/check-upstream-rules.sh`, `scripts/start-contribution.sh`, `scripts/check-contribution.sh`, `scripts/check-text.sh` and `scripts/check-skill.sh`.
- Recipes: `references/recipes/start-work.md`, `references/recipes/commit.md`, `references/recipes/push.md`, `references/recipes/repin.md`, `references/recipes/check-private.md`, `references/recipes/take-over-a-fix.md`, `references/recipes/prepare-issue.md`, `references/recipes/prepare-pull-request.md` and `references/recipes/answer-review.md`.
- Mode rules: `references/mode-fork.md` and `references/mode-contribute.md`.
- Playbook: `manual-testing-playbook/manual-testing-playbook.md` with its scenario files.
- Feature catalog: `references/feature-catalog/feature-catalog.md`, one entry per feature with its source files and tests.
- Benchmark: `manual-testing-playbook/z_benchmark/README.md` and `manual-testing-playbook/z_benchmark/reports/README.md`, where a playbook run saves its verdicts.
- Root metadata: `leaf-manifest.config.json`, authored, with `leaf-manifest.json` and `leaf-aliases.json`, generated by `fork/check-skills.sh --write`.
- Probes and lists: `assets/ignore-probes.tsv`, `assets/private-patterns.tsv`, `assets/forbidden-paths.txt`, `assets/private-allow.tsv`, `assets/allowed-pictures.txt`, `assets/reviewed-secrets.tsv`, `assets/workflows.tsv`, `assets/repo-settings.md`, `assets/ruleset-main-protection.json`, `assets/upstream-rules.lock`, `assets/fork-paths.txt`, `assets/fork-markers.txt` and `assets/trailers.txt`.
- Tests: `tests/run-all.sh` runs every `tests/test-*.sh`, with stand-in repositories from `tests/lib.sh`. `tests/stand-in-session.sh` builds the stand-in world of a playbook scenario for a fresh session, with a recording `gh` and a recording `git push` on the path.
- Changelog: `changelog/`, one file per release, the newest is `changelog/v0.8.0.0.md`.

---

## 8. FORK MODE

Fork mode is the Git work on our own repository. The rules stand in `references/mode-fork.md`.

- Recipes: `references/recipes/start-work.md`, `references/recipes/commit.md`, `references/recipes/push.md` and `references/recipes/repin.md`.
- `scripts/push-check.sh <repo-dir> <branch>` is the gate before a push. It runs the preflight, the ignore check, the private check on every commit of ours, a signature check on each of them and the workflow check. It prints the command and never runs it. `PUSH (needs the word of the owner):` names a fast-forward push. `FORCED PUSH, only the owner runs this:` names a rewritten branch and carries `--force-with-lease` with the old id.
- `scripts/check-workflows.sh <repo-dir>` stops on a workflow file without a row in `assets/workflows.tsv`. With `--live <owner/repo>` it prints `ON: <file>` for each workflow under `.github/workflows/` that is not `disabled_manually`. The workflows GitHub itself runs under `dynamic/` are meant to be on and are not listed.
- `scripts/check-repo-settings.sh <owner/repo>` reads the settings with GET calls only and prints `DIFF: <setting>` for each difference.
- `fork/repin.sh` moves `sofa-time` to a new release and replays all our commits. It pushes nothing.

---

## 9. CONTRIBUTE MODE

Contribute mode carries one fix to HolyArrs on a branch `contrib/<issue>-<slug>` that starts at `upstream/main`, in a work folder outside the repository. Nothing of `fork/`, `specs/` or `design-system/` goes into that branch. The rules stand in `references/mode-contribute.md`.

- `scripts/check-upstream-rules.sh <repo-dir> [--pin]` reads their pinned rule files fresh from `upstream/main` and compares them with `assets/upstream-rules.lock`. A changed file prints `CHANGED: <path>` and stops the work. `--pin` runs only after the owner read the change.
- `scripts/start-contribution.sh <repo-dir> <issue> <slug> <dir>` runs that check and then makes the clean work folder.
- `scripts/check-contribution.sh <work-dir> <issue> [--text <file>]` prints `FORK <rule> <place>` for each finding with exit 1, or `OK: check-contribution` with exit 0.
- `scripts/check-text.sh <issue|pr|reply> <file>` checks a text. `seal <file>` prints `SEAL <sha256>`. `verify <file> <sha256>` prints `OK: same text` or `STOP: the text changed, ask again`.
- The recipes are `references/recipes/take-over-a-fix.md`, `references/recipes/prepare-issue.md`, `references/recipes/prepare-pull-request.md` and `references/recipes/answer-review.md`.
- The lists of fork paths, marker words and refused trailers stand in `assets/fork-paths.txt`, `assets/fork-markers.txt` and `assets/trailers.txt`, not in the scripts.
- No script posts, pushes or signs anything. The owner gives the word for every step that leaves the machine. The CLA box stays empty in every prepared text.
