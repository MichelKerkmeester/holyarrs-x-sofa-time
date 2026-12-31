# Research: a Git skill for the fork and for contributions to HolyArrs

Date: 2026-12-30. Source: `fork/holyarrs` at base release 1.4.26 (`git -C fork/holyarrs describe --tags --abbrev=0 sofa-time`). The clone moved from 1.4.23 to 1.4.26 while this research ran. `.github/CONTRIBUTING.md`, `.github/PULL_REQUEST_TEMPLATE.md`, `.github/CLA.md` and `AGENTS.md` do not differ between those two tags. Copies of the rules: `ref/.github`, `ref/AGENTS.md`, `ref/docs/dev`. Settings of the public repository: `ref/github`.

## 1. How HolyArrs takes work

| Rule | Source |
|---|---|
| Open or comment on an issue first. Search open and closed issues and pull requests before that. | `ref/.github/CONTRIBUTING.md` "How it works", `ref/AGENTS.md` "Before changing anything" |
| A small fix may go to a pull request at once, linked with `Refs #123`. A feature or big change waits for the OK of the maintainer. | `ref/.github/CONTRIBUTING.md` "How it works" |
| One fix or one feature per pull request. Add or update tests. Leave the app's wording alone. | `ref/.github/CONTRIBUTING.md` "Pull requests" |
| Commits and pull requests are titled `Area: what changes`. The body is plain sentences, without footers or trailers added by tools. | `ref/AGENTS.md` "Check and submit the work" |
| The pull request template has `Refs #`, What changed, Why, How you tested it and five boxes. The last box is the licence agreement. | `ref/.github/PULL_REQUEST_TEMPLATE.md` |
| A bot asks everyone who wrote a commit of the pull request to agree to the CLA with one sentence. | `ref/.github/workflows/cla.yml` (header), `ref/.github/CLA.md` "How to agree" |
| A visual change needs before and after pictures at desktop and phone width. | `ref/AGENTS.md` "Check and submit the work" |
| Security problems are reported in private, never in an issue. An answer comes within 7 days. | `ref/.github/SECURITY.md` |
| Blank issues are off. There is a bug form and an idea form. Questions and ideas are pointed to the forum, Discord and Reddit. | `ref/.github/ISSUE_TEMPLATE/config.yml`, `bug_report.yml`, `feature_request.yml` |

### 1.1 What the history shows

- `git -C fork/holyarrs log 1.4.0..1.4.26` holds 671 commits that GitHub made and whose title has the form `Area: what changes (#n)`. 269 commits that GitHub made have an author other than the maintainer.
- A merged change of an outside contributor is one squash commit: the contributor is the author, GitHub is the committer and signs it, the title ends with the pull request number, the body is one short plain paragraph, sometimes with `Refs #n` or `Fixes #n`. Examples by commit: `8ecd2e336` (`Refs #3349`), `06ca1b93c`, `9d76c3d3e` (`Fixes #2948.`), `61fe5eee3`.
- Older contributions were merged with merge commits, for example `07feda714` (`Merge pull request #671 ...`).
- Release commits and release merges are made on the machine of the maintainer and are often unsigned (`8273d174c` has no signature).

## 2. The two repositories today

```text
$ git -C fork/holyarrs remote -v | wc -l
       0
$ git -C fork/holyarrs config --get commit.gpgsign
false
$ bash fork/repin.sh status
error: cannot open '.git/FETCH_HEAD': Operation not permitted
STOP: could not reach GitHub
$ cat .gitignore
/fork/
/reference/
/.skilled/
/tools/
/logs/
$ git ls-files
.gitignore
AGENTS.md
$ rg -l '/Users/[a-z]' specs | sed 's/.*\.//' | sort | uniq -c
  55 out
```

- The clone has no `origin` and no `upstream`. The first error line comes from the sandbox of this run. With no remote the script would stop anyway (`fork/repin.sh`, line with `fetch -q --tags upstream`).
- No signing key is configured.
- The outer repository ignores all of `fork/`, and `specs/` is ignored by the global ignore file. Decision 120 makes both public, so the root `.gitignore` must change.
- 55 `.out` files under `specs` hold paths of this machine. Some also hold the first name of the owner. They must never be committed.
- The outer repository has two commits whose author address ends in `@localhost`. A first push would publish them.
- The outer repository has no remote. Its public name is UNKNOWN.
- Machine-wide Git hooks are active (`core.hooksPath`). The pre-push hook asks for `SPECKIT_ALLOW_REMOTE_PUSH` before any push to `origin` outside its allowlist (`.skilled/scripts/git-hooks/pre-push`, `.skilled/skills/sk-git/references/remote-branch-policy.md`). The message rules apply only to a repository that declares templates (`.skilled/scripts/git-hooks/lib/message-contract-gate.sh`, `mcg_repo_declares_rules`). The outer repository holds `.skilled`, so conventional commits apply there. `fork/holyarrs` declares none, so `Area:` titles pass.

## 3. Default branch

**Decision: `sofa-time` is the default branch of `skilled_app_holyarrs-x-sofatime`. Our repository keeps no `main`.**

- The ruleset targets `~DEFAULT_BRANCH` (`ref/github/ruleset-main-protection.json`). With `main` as default it would guard the copy of HolyArrs and leave our work open.
- `fork/repin.sh` works on `sofa-time` (`BRANCH=sofa-time`).
- `upstream/main` is fetched, so a second `main` adds nothing.
- `build.yml`, `codeql.yml` and `scorecard.yml` start on a push to `main`. Without that branch they do not start that way.
- Scheduled workflows run from the default branch. GitHub documents that scheduled workflows are disabled by default when a public repository is forked (docs.github.com, "Disable and enable workflows", read 2026-12-30). We still disable each one by hand, because a person can switch them on together.

## 4. Repin, forced push and the ruleset

The ruleset has six rules: no deletion, no forced push, pull request with one approval, linear history, signed commits, CodeQL without errors. The admin role bypasses all of them (`bypass_mode: always`).

A repin push breaks up to four of them, so it lives entirely on the bypass:

| Rule | Why a repin push breaks it |
|---|---|
| `non_fast_forward` | `git rebase --onto` rewrites our commits. |
| `required_linear_history` | The new base brings the release merges of HolyArrs. |
| `required_signatures` | The new base brings unsigned commits of HolyArrs. GitHub checks all commits of an updated range (docs.github.com, "Available rules for rulesets"). |
| `pull_request` | It is a direct push. |

An ordinary push of the owner also uses the bypass, for `pull_request` and `code_scanning`. A merge on GitHub is not used: "Rebase and merge" there leaves commits without a signature (docs.github.com, "About merge methods"), and squash loses the small commits.

Flow:

1. `bash fork/repin.sh <tag>` on the machine. Nothing is pushed by it.
2. The HolyArrs checks of the code.
3. The push check of the skill on `<tag>..sofa-time`: private details and a signature on each commit of ours.
4. The skill prints `git -C fork/holyarrs push --force-with-lease=sofa-time:<old remote sha> origin sofa-time`. Only the owner runs it, or says the word for that one command.
5. Rollback before the push: `bash fork/repin.sh undo`. After the push: the old commit id is written down in step 4, and the owner pushes it back the same way.

Honest limit: an AI that runs on the machine of the owner uses the owner's GitHub sign-in, so the ruleset does not stop it. The guard is the rule of the skill, the script that prints and never runs a push, and the permission mode of the tool.

`repin.sh` needs no change. A rebase signs its commits when `commit.gpgsign` is true in that clone.

## 5. A fix on its way from our fork to HolyArrs

1. Check that the rule files of HolyArrs did not change (section 6.3).
2. Search issues and pull requests. Prepare the issue. The owner opens it.
3. `git fetch upstream`, then `git worktree add -b contrib/<issue>-<slug> <dir> upstream/main`. The general `sk-git` rule is that a branch is made only this way.
4. `git cherry-pick -n <sha>` of the fix, then drop every path of ours. Not `-x`: it writes a fork commit id into the message.
5. A new commit with a title `Area: what changes`, written for HolyArrs, by the owner's public identity.
6. The tests of HolyArrs on that worktree.
7. The contribution check (section 6).
8. After the word of the owner: push `contrib/<issue>-<slug>` to `origin`. GitHub allows one fork per account in a fork network, so the public fork carries the branch. The ruleset does not touch it, because it guards the default branch only.
9. After the yes of the owner for the exact text: open the pull request.

A change that needs our own tables, routes or screens cannot be taken over. It stays in the fork.

## 6. Proof that a contribution holds nothing of the fork or the owner

A check can prove that listed things are absent. It cannot prove that no private idea is left, so the owner also reads the whole diff.

### 6.1 Nothing of the fork

- The branch starts at `upstream/main` and holds no merge commit.
- No commit of the branch is reachable from `sofa-time`.
- No path that our fork added (`git diff --name-only --diff-filter=A <base tag>..sofa-time`) is in the branch.
- No marker of the fork in added lines, file names, messages, the branch name or the pull request text. Markers are a list file plus the table names of `migrations/fork/`.

### 6.2 Nothing of the owner

The private check reads every commit, not only the last state: added lines, file names, messages, author and committer. It looks for secrets (`gitleaks` 8.30.1), home folder paths, private network addresses and host names, mail addresses, and the words of a list that stays outside every repository. It prints the rule and the place, never the value. When the list or `gitleaks` is missing, it stops.

### 6.3 Rules that changed

The skill pins a checksum of each rule file of HolyArrs and reads them from `upstream/main` each time. A difference stops the work until the owner has read it.

## 7. Workflows of HolyArrs in our repository

All eleven files are the same in `ref/.github/workflows` and `fork/holyarrs/.github/workflows`.

| File | Starts on | What it would do in our repository | Off |
|---|---|---|---|
| `build.yml` | push and pull request to `main`, daily | Builds the image and scans it. Publishes nothing. | disable |
| `cla.yml` | pull request, comment, by hand | Fails: needs the bot key of HolyArrs. | disable |
| `codeql.yml` | push `main`, pull request, weekly | Scans Go. Collides with the CodeQL default setup of our settings. | disable |
| `desk.yml` | issues, comments, pull requests, hourly | Fails every hour: needs the bot key. | disable |
| `linux.yml` | after Release, by hand | With a release in our repository it would build and attach downloads. No secrets needed. | disable |
| `lock.yml` | daily, by hand | Comments on and locks quiet closed issues of our repository. It asks for `issues: write` itself. | disable |
| `release.yml` | tag `X.Y.Z`, by hand | Builds an image, then fails at the Docker Hub sign-in. | disable, and never push a version tag |
| `scorecard.yml` | ruleset or branch rule change, push `main`, weekly | Publishes a public score of our repository. | disable |
| `sign.yml` | called, by hand | Reads the image of HolyArrs, then fails at the sign-in. | disable |
| `synology.yml` | after Release, by hand | With a release it would attach packages built from the image of HolyArrs. | disable |
| `updates.yml` | after Linux downloads, by hand | Fails: needs the signing keys. | disable |

Off means `gh workflow disable <file>` once per file, then a read back that each one says `disabled_manually`. No file is deleted or edited, so a repin has no conflict there. After each repin the list of files is compared, and a new file stops the push until it has a row. Actions stay allowed, because the CodeQL default setup needs them.

Dependabot security updates are on (`ref/github/settings.md`, `ref/.github/dependabot.yml`). A Dependabot pull request is never merged on GitHub. The same change is made as our own commit, or it arrives with the next release.

## 8. Signed commits

Every commit of ours in both repositories is signed. The skill never makes, reads or copies a key. Its preflight stops when `commit.gpgsign` is not true or `user.signingkey` is empty, and says what the owner does: choose SSH or GPG, set the two settings, add the public key to the GitHub account as a signing key. Upstream commits are not ours and are not checked.

## 9. Tags and releases

- Never push a tag of the form `X.Y.Z`: it starts `release.yml`. Never use `git push --tags`.
- Our own tags are `sofa-time-<base>-<n>`, for example `sofa-time-1.4.26-1`: annotated and signed, made only when the owner asks. The name does not match the version pattern of `repin.sh`, so the base of the branch stays readable.
- Before a repin push, such a tag may keep the old state readable.
- No GitHub release by default. The public source meets the AGPL. A release with files would need its own decision.

## 10. An issue that nobody answers

`CONTRIBUTING.md` sets no time limit. `lock.yml` locks closed issues only.

| Case | What the skill does |
|---|---|
| Small fix | The pull request may be opened at once. No wait. |
| Feature or big change | No pull request without the OK. After 14 quiet days one short follow-up may be prepared, and it needs the yes of the owner. After that nothing more is written. The work stays in the fork. |
| Security report | No issue. Follow `SECURITY.md`. After 7 quiet days the owner may write again by the same private way. |

The 14 days are our own choice.

## 11. Order of the two repositories

Code first, then tools and specs, both for commits and for pushes. So a published task list never names a code change that nobody can see. A spec records the commit title and not only its id, because a repin changes ids.

## 12. What the skill takes from `sk-git`

`sk-git` owns worktrees and the workspace question, conventional commits, the finish choice, the push permission and the hooks (`.skilled/skills/sk-git/SKILL.md`). The new skill repeats none of it. It adds the two modes, the private check, the repin, the contribution check and the rules of HolyArrs.

## 13. Build phases

1. Skill skeleton, modes and stand-in remotes.
2. Private details check.
3. Fork mode: start, commit, push, repin, workflows, settings.
4. Contribute mode: rules check, take over a fix, issue, pull request, review.
5. Playbook and final pass.

## 14. Not checked

- No `upstream` remote exists, so `upstream/main` and whether it is ahead of the release tags is UNKNOWN.
- Nothing was asked of GitHub about a real repository. Whether a new fork starts with Actions switched off is UNKNOWN.
- The API path for "approval for first time contributors" was not looked up. It stays a check by hand.
- The inspiration screens and the mockups were not used: this topic has no screen.
