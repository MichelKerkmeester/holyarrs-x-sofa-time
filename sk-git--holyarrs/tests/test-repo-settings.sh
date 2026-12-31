#!/bin/bash
# test-repo-settings.sh: the settings read-back on a stand-in gh.
# The record of the stand-in must hold GET calls only, and each
# difference must be named. The ruleset list answer holds only id,
# name, target, source_type, source and enforcement, like the real
# answer. The single ruleset is read by its id and compared whole.

set -u

TESTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$TESTS_DIR/lib.sh"

new_case_root

CHECK="$SKILL_ROOT/scripts/check-repo-settings.sh"
SETTINGS="$SKILL_ROOT/assets/repo-settings.md"
RULESET="$SKILL_ROOT/assets/ruleset-main-protection.json"
cases=0

# setup_gh <case>: a sandbox with the stand-in gh and an answer folder
setup_gh() {
  make_sandbox "$1"
  export GH_CALLS_LOG="$SANDBOX/gh-calls.log"
  export GH_ANSWERS_DIR="$SANDBOX/answers"
  mkdir -p "$GH_ANSWERS_DIR"
  cp "$TESTS_DIR/standin-gh" "$SANDBOX/bin/gh"
  chmod +x "$SANDBOX/bin/gh"
  : > "$GH_CALLS_LOG"
}

# set_answer <key> <json>: one answer of the stand-in gh
set_answer() {
  printf '%s' "$2" > "$GH_ANSWERS_DIR/$1"
}

# matching_answers: the answers that match the assets. The settings
# answers are built from the rows of the settings file. The ruleset
# list holds only id, name, target, source_type, source and
# enforcement. The single ruleset carries the whole ruleset plus the
# fields GitHub adds and the asset does not name, which the check
# ignores.
matching_answers() {
  python3 - "$GH_ANSWERS_DIR" "$SETTINGS" "$RULESET" <<'EOF'
import json, sys

dir, settings, ruleset = sys.argv[1], sys.argv[2], sys.argv[3]

def parse(w):
    if w == "true":
        return True
    if w == "false":
        return False
    return w

rows = []
inside = False
for line in open(settings):
    line = line.rstrip("\n")
    if line == "```tsv":
        inside = True
        continue
    if inside and line == "```":
        break
    if inside and line.strip():
        rows.append(line.split("\t"))

answers = {}
for parts in rows:
    key, want = parts[0], parts[1]
    if want == "BY HAND":
        continue
    source, _, path = key.partition(".")
    node = answers.setdefault(source, {})
    steps = path.split(".")
    for p in steps[:-1]:
        node = node.setdefault(p, {})
    node[steps[-1]] = parse(want)

files = {
    "repo": "api_repos_owner_repo",
    "actions": "api_repos_owner_repo_actions_permissions",
    "fork_approval": "api_repos_owner_repo_actions_permissions_fork-pr-contributor-approval",
    "workflow": "api_repos_owner_repo_actions_permissions_workflow",
}
for source, name in files.items():
    open(dir + "/" + name, "w").write(json.dumps(answers[source]))

want = json.load(open(ruleset))
entry = {"id": 42, "name": want["name"], "target": want["target"],
         "source_type": "Repository", "source": "owner/repo",
         "enforcement": want["enforcement"]}
open(dir + "/api_repos_owner_repo_rulesets", "w").write(json.dumps([entry]))

detail = json.loads(json.dumps(want))
detail.update({"id": 42, "node_id": "RS_standin", "source_type": "Repository",
               "source": "owner/repo", "created_at": "stand-in",
               "updated_at": "stand-in"})
for r in detail["rules"]:
    if r.get("type") == "pull_request":
        r["parameters"]["field_github_added"] = True
open(dir + "/api_repos_owner_repo_rulesets_42", "w").write(json.dumps(detail))
EOF
}

# edit_detail <python statement>: change the single ruleset answer.
# The statement runs with the answer as d.
edit_detail() {
  python3 - "$GH_ANSWERS_DIR/api_repos_owner_repo_rulesets_42" "$1" <<'EOF'
import json, sys
path, statement = sys.argv[1], sys.argv[2]
d = json.load(open(path))
exec(statement)
open(path, "w").write(json.dumps(d))
EOF
}

name=$(python3 -I -c 'import json, sys; print(json.load(open(sys.argv[1]))["name"])' "$RULESET")

# a matching repository passes, with GET calls only
setup_gh pass
matching_answers
out=$(bash "$CHECK" owner/repo 2>&1)
rc=$?
expect_eq 0 "$rc" "pass exit"
expect_eq "OK: check-repo-settings" "$(printf '%s\n' "$out" | tail -1)" "pass last line"
if printf '%s\n' "$out" | grep -q '^DIFF: '; then
  fail "pass: a DIFF line was printed"
fi
if grep -q '^WRITE ' "$GH_CALLS_LOG"; then
  fail "pass: a write call was recorded"
fi
if grep -qE ' -X | --method ' "$GH_CALLS_LOG"; then
  fail "pass: a method was passed"
fi
expect_eq "READ api repos/owner/repo
READ api repos/owner/repo/actions/permissions
READ api repos/owner/repo/actions/permissions/fork-pr-contributor-approval
READ api repos/owner/repo/actions/permissions/workflow
READ api repos/owner/repo/rulesets
READ api repos/owner/repo/rulesets/42" "$(cat "$GH_CALLS_LOG")" "pass gh record"
cases=$((cases + 1))
printf 'ok pass\n'

# each difference of the repository settings is named
setup_gh diff
matching_answers
set_answer api_repos_owner_repo '{"default_branch":"main","security_and_analysis":{"dependabot_security_updates":{"status":"disabled"},"secret_scanning":{"status":"enabled"},"secret_scanning_push_protection":{"status":"enabled"}}}'
set_answer api_repos_owner_repo_actions_permissions '{"enabled":false,"allowed_actions":"all"}'
out=$(bash "$CHECK" owner/repo 2>&1)
rc=$?
expect_eq 1 "$rc" "diff exit"
diffs=$(printf '%s\n' "$out" | grep '^DIFF: ' | sort)
expect_eq "DIFF: actions.enabled
DIFF: repo.default_branch
DIFF: repo.security_and_analysis.dependabot_security_updates.status" "$diffs" "diff lines"
cases=$((cases + 1))
printf 'ok diff\n'

# a missing ruleset is named, and no single ruleset is read
setup_gh ruleset-missing
matching_answers
set_answer api_repos_owner_repo_rulesets '[]'
out=$(bash "$CHECK" owner/repo 2>&1)
rc=$?
expect_eq 1 "$rc" "ruleset-missing exit"
printf '%s\n' "$out" | grep -qxF "DIFF: ruleset $name is missing" \
  || fail "ruleset-missing: no DIFF line for the missing ruleset"
if grep -q 'rulesets/42' "$GH_CALLS_LOG"; then
  fail "ruleset-missing: the single ruleset was read anyway"
fi
cases=$((cases + 1))
printf 'ok ruleset-missing\n'

# a lower number of approvals names the rule
setup_gh ruleset-approvals
matching_answers
edit_detail 'next(r for r in d["rules"] if r["type"] == "pull_request")["parameters"]["required_approving_review_count"] = 0'
out=$(bash "$CHECK" owner/repo 2>&1)
rc=$?
expect_eq 1 "$rc" "ruleset-approvals exit"
printf '%s\n' "$out" | grep -qxF "DIFF: ruleset $name rule pull_request parameters.required_approving_review_count" \
  || fail "ruleset-approvals: no DIFF line naming the pull request rule"
cases=$((cases + 1))
printf 'ok ruleset-approvals\n'

# a different CodeQL threshold names the rule
setup_gh ruleset-codeql
matching_answers
edit_detail 'next(r for r in d["rules"] if r["type"] == "code_scanning")["parameters"]["code_scanning_tools"][0]["security_alerts_threshold"] = "high_or_higher"'
out=$(bash "$CHECK" owner/repo 2>&1)
rc=$?
expect_eq 1 "$rc" "ruleset-codeql exit"
printf '%s\n' "$out" | grep -qxF "DIFF: ruleset $name rule code_scanning parameters.code_scanning_tools.CodeQL.security_alerts_threshold" \
  || fail "ruleset-codeql: no DIFF line naming the code scanning rule"
cases=$((cases + 1))
printf 'ok ruleset-codeql\n'

# different conditions are named
setup_gh ruleset-conditions
matching_answers
edit_detail 'd["conditions"]["ref_name"]["include"] = ["~ALL"]'
out=$(bash "$CHECK" owner/repo 2>&1)
rc=$?
expect_eq 1 "$rc" "ruleset-conditions exit"
printf '%s\n' "$out" | grep -qxF "DIFF: ruleset $name conditions.ref_name.include" \
  || fail "ruleset-conditions: no DIFF line for the conditions"
cases=$((cases + 1))
printf 'ok ruleset-conditions\n'

# a different bypass actor is named
setup_gh ruleset-bypass
matching_answers
edit_detail 'd["bypass_actors"][0]["actor_id"] = 1'
out=$(bash "$CHECK" owner/repo 2>&1)
rc=$?
expect_eq 1 "$rc" "ruleset-bypass exit"
printf '%s\n' "$out" | grep -qxF "DIFF: ruleset $name bypass_actors.RepositoryRole.actor_id" \
  || fail "ruleset-bypass: no DIFF line for the bypass actors"
cases=$((cases + 1))
printf 'ok ruleset-bypass\n'

# a rule of the asset that the answer drops is named
setup_gh ruleset-missing-rule
matching_answers
edit_detail 'd["rules"] = [r for r in d["rules"] if r["type"] != "deletion"]'
out=$(bash "$CHECK" owner/repo 2>&1)
rc=$?
expect_eq 1 "$rc" "ruleset-missing-rule exit"
printf '%s\n' "$out" | grep -qxF "DIFF: ruleset $name rule deletion is missing" \
  || fail "ruleset-missing-rule: no DIFF line for the missing rule"
cases=$((cases + 1))
printf 'ok ruleset-missing-rule\n'

# a rule the answer adds and the asset does not name is named
setup_gh ruleset-extra-rule
matching_answers
edit_detail 'd["rules"].append({"type": "update"})'
out=$(bash "$CHECK" owner/repo 2>&1)
rc=$?
expect_eq 1 "$rc" "ruleset-extra-rule exit"
printf '%s\n' "$out" | grep -qxF "DIFF: ruleset $name rule update is extra" \
  || fail "ruleset-extra-rule: no DIFF line for the extra rule"
cases=$((cases + 1))
printf 'ok ruleset-extra-rule\n'

# when gh cannot answer, the check stops with exit 2
setup_gh gh-fail
out=$(bash "$CHECK" owner/repo 2>&1)
rc=$?
expect_eq 2 "$rc" "gh-fail exit"
printf '%s\n' "$out" | grep -q '^STOP: ' || fail "gh-fail: no STOP line"
cases=$((cases + 1))
printf 'ok gh-fail\n'

printf 'PASS test-repo-settings (%s cases)\n' "$cases"
