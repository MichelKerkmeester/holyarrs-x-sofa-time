#!/bin/bash
# check-repo-settings.sh <owner/repo>
# Reads the settings of the repository with gh api GET calls only and
# compares them with assets/repo-settings.md and
# assets/ruleset-main-protection.json. Prints DIFF: <setting> for each
# difference and exits 1. Prints BY HAND: <setting> for each row the
# owner confirms by hand. Prints OK: check-repo-settings and exits 0
# when nothing differs. Prints STOP: <reason> and exits 2 when it
# cannot read. It writes nothing.

set -u

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)

stop() {
  printf 'STOP: %s\n' "$1"
  exit 2
}

[ $# -eq 1 ] || stop "usage: check-repo-settings.sh <owner/repo>"
slug=$1

settings="$SCRIPT_DIR/../assets/repo-settings.md"
ruleset="$SCRIPT_DIR/../assets/ruleset-main-protection.json"
[ -f "$settings" ] || stop "no settings file at assets/repo-settings.md"
[ -f "$ruleset" ] || stop "no ruleset file at assets/ruleset-main-protection.json"
command -v python3 >/dev/null 2>&1 || stop "python3 is needed to read the answers"
command -v gh >/dev/null 2>&1 || stop "gh is needed to read the repository"

# one GET call per answer, nothing else. The ruleset list holds only
# the id, the name, the target, the source type, the source and the
# enforcement, so the single ruleset is read by its id after it.
repo_json=$(gh api "repos/$slug" 2>&1) || stop "cannot read repos/$slug"
actions_json=$(gh api "repos/$slug/actions/permissions" 2>&1) \
  || stop "cannot read the actions permissions of $slug"
fork_json=$(gh api "repos/$slug/actions/permissions/fork-pr-contributor-approval" 2>&1) \
  || stop "cannot read the fork approval of $slug"
workflow_json=$(gh api "repos/$slug/actions/permissions/workflow" 2>&1) \
  || stop "cannot read the workflow permissions of $slug"
rulesets_json=$(gh api "repos/$slug/rulesets" 2>&1) || stop "cannot read the rulesets of $slug"

ruleset_id=$(RULESETS_JSON="$rulesets_json" python3 -I -c '
import json, os, sys
want = json.load(open(sys.argv[1]))
for r in json.loads(os.environ["RULESETS_JSON"]):
    if r.get("name") == want.get("name"):
        print(r.get("id") or "")
        break
' "$ruleset") || stop "cannot read the ruleset answers"

ruleset_detail=
if [ -n "$ruleset_id" ]; then
  ruleset_detail=$(gh api "repos/$slug/rulesets/$ruleset_id" 2>&1) \
    || stop "cannot read the ruleset $ruleset_id of $slug"
fi

# the comparison reads the rows of the settings file and the whole
# ruleset. Fields the answer adds and the asset does not name are
# ignored. A problem names the setting or the rule it belongs to.
out=$(REPO_JSON="$repo_json" ACTIONS_JSON="$actions_json" FORK_JSON="$fork_json" \
  WORKFLOW_JSON="$workflow_json" RULESET_DETAIL="$ruleset_detail" \
  python3 -I - "$settings" "$ruleset" <<'PYEOF'
import json, os, sys

settings_path, ruleset_path = sys.argv[1], sys.argv[2]

def load(name):
    raw = os.environ.get(name) or ""
    if not raw:
        return None
    return json.loads(raw)

answers = {
    "repo": load("REPO_JSON"),
    "actions": load("ACTIONS_JSON"),
    "fork_approval": load("FORK_JSON"),
    "workflow": load("WORKFLOW_JSON"),
}

def parse_want(s):
    if s == "true":
        return True
    if s == "false":
        return False
    return s

def same(a, b):
    return json.dumps(a, sort_keys=True) == json.dumps(b, sort_keys=True)

def join(path, key):
    return path + "." + key if path else key

IDENTITY_KEYS = ("type", "actor_type", "tool", "name", "id")

def compare(w, g, path, out):
    if isinstance(w, dict):
        if not isinstance(g, dict):
            out.append(path)
            return
        for k, v in w.items():
            if k not in g:
                out.append(join(path, k))
            else:
                compare(v, g[k], join(path, k), out)
    elif isinstance(w, list):
        if not isinstance(g, list):
            out.append(path)
            return
        if all(not isinstance(x, (dict, list)) for x in w):
            if sorted(json.dumps(x, sort_keys=True) for x in w) != \
               sorted(json.dumps(x, sort_keys=True) for x in g):
                out.append(path)
            return
        for item in w:
            key = next((k for k in IDENTITY_KEYS if isinstance(item, dict) and k in item), None)
            if key is None:
                out.append(path)
                continue
            label = join(path, str(item.get(key)))
            match = next((x for x in g if isinstance(x, dict) and same(x.get(key), item.get(key))), None)
            if match is None:
                out.append(label + " is missing")
            else:
                compare(item, match, label, out)
        for item in g:
            if not isinstance(item, dict):
                continue
            key = next((k for k in IDENTITY_KEYS if k in item), None)
            if key is None:
                continue
            if not any(isinstance(x, dict) and same(x.get(key), item.get(key)) for x in w):
                out.append(join(path, str(item.get(key))) + " is extra")
    else:
        if not same(w, g):
            out.append(path)

def compare_rules(want_rules, got_rules, out):
    for wr in want_rules:
        t = wr.get("type") if isinstance(wr, dict) else None
        match = next((g for g in got_rules if isinstance(g, dict) and g.get("type") == t), None)
        if match is None:
            out.append("rule %s is missing" % t)
            continue
        sub = []
        compare(wr, match, "", sub)
        for p in sub:
            out.append("rule %s %s" % (t, p))
    for gr in got_rules:
        if not isinstance(gr, dict):
            continue
        t = gr.get("type")
        if not any(isinstance(w, dict) and w.get("type") == t for w in want_rules):
            out.append("rule %s is extra" % t)

def compare_ruleset(want, got, out):
    for k, v in want.items():
        if k not in got:
            out.append(k)
            continue
        if k == "rules":
            compare_rules(v, got[k], out)
        else:
            compare(v, got[k], k, out)

lines = []

# the rows of the tsv block in the settings file. The first word of a
# row names the answer, the rest is the path inside it.
inside = False
for raw in open(settings_path):
    line = raw.rstrip("\n")
    if line == "```tsv":
        inside = True
        continue
    if inside and line == "```":
        break
    if not inside or not line.strip():
        continue
    parts = line.split("\t")
    key, want = parts[0], parts[1]
    if want == "BY HAND":
        lines.append("BY HAND: " + key)
        continue
    source, _, path = key.partition(".")
    answer = answers.get(source)
    if answer is None:
        print("STOP: no answer for the settings source " + source)
        sys.exit(0)
    node = answer
    found = True
    for part in path.split("."):
        if isinstance(node, dict) and part in node:
            node = node[part]
        else:
            found = False
            break
    if not found or not same(node, parse_want(want)):
        lines.append("DIFF: " + key)

# the ruleset of the asset against the single ruleset of the repository
want_rs = json.load(open(ruleset_path))
name = want_rs.get("name", "")
detail_raw = os.environ.get("RULESET_DETAIL") or ""
if not detail_raw:
    lines.append("DIFF: ruleset %s is missing" % name)
else:
    problems = []
    compare_ruleset(want_rs, json.loads(detail_raw), problems)
    for p in problems:
        lines.append("DIFF: ruleset %s %s" % (name, p))

print("\n".join(lines))
PYEOF
) || stop "cannot compare the settings"

if printf '%s\n' "$out" | grep -q '^STOP: '; then
  stop "$(printf '%s\n' "$out" | grep '^STOP: ' | head -1 | sed 's/^STOP: //')"
fi

[ -z "$out" ] || printf '%s\n' "$out"
diffs=$(printf '%s\n' "$out" | grep -c '^DIFF: ' || true)
if [ "$diffs" -eq 0 ]; then
  printf 'OK: check-repo-settings\n'
  exit 0
fi
exit 1
