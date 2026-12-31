#!/usr/bin/env bash
# test-check-skills.sh: tests for fork/check-skills.sh and fork/check-skill-links.py.
#
# The test builds one small complete skill that passes every check, then one copy
# per rule with exactly one thing broken. Each copy must fail for its own reason,
# so every case checks the printed reason and not only the exit code. The checker
# runs stay side by side in the background. The stand-in folders live at the root
# only while the test runs, and the trap removes them on exit.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 2
root=$PWD
doc=$root/.skilled/skills/sk-doc
gate=$doc/sk-create-skill/scripts/ci-skill-root-metadata.cjs
out=$(mktemp -d "${TMPDIR:-/tmp}/check-skills-test.XXXXXX") || exit 2
tmp=$(mktemp -d "${TMPDIR:-/tmp}/check-skills-test-roots.XXXXXX") || exit 2

folders="sk-checktest-ok sk-checktest-badname sk-checktest-noheader sk-checktest-noleaf sk-checktest-nocatalog sk-checktest-noscenario sk-checktest-orphan sk-checktest-deadlink sk-checktest-nopass sk-checktest-crash sk-checktest-nofeature sk-checktest-notest sk-checktest-baddoc sk-checktest-badentry"

cleanup() {
  rm -rf "$out" "$tmp"
  for d in $folders; do rm -rf "$root/$d"; done
}
trap cleanup EXIT

build_skill() { # <folder>: writes one complete skill whose name equals its folder.
  local dir=$1
  rm -rf "$dir"
  mkdir -p "$dir/references" "$dir/feature-catalog/greetings" "$dir/manual-testing-playbook/greetings"

  sed "s/__NAME__/$dir/g" <<'EOF' > "$dir/SKILL.md"
---
name: __NAME__
description: Greets a user by name with one line. A stand-in skill that tests the checker.
allowed-tools: [Read, Bash]
version: 1.0.0.0
---

# Stand-in Skill

Open this skill when a request asks for a greeting. It answers with one line that holds the name.

---

## 1. WHEN TO USE

### Activation Triggers

Use this skill when a request asks to greet a user by name.

Keyword triggers: `greet`, `greeting`, `hello`.

### When NOT to Use

Do not use this skill for real work. It is a test fixture with no use beyond the checker tests.

---

## 2. SMART ROUTING

Use this skill for greeting work: a request that asks to greet a user by name.
The first signal is the word greet, because it picks the knowledge file before any intent scoring.
Load `references/greeting-rules.md` first on every run. The other files assume it.
Then load what the matched intent maps to: a naming question reads `references/greeting-rules.md` too.
Keep every path inside this skill folder and load a file only when it exists.
When two intents score close together, follow both in rank order.
When nothing matches, report `UNKNOWN_FALLBACK` with the checklist from the machine router instead of guessing.
The machine router lives in [`ROUTER.md`](./ROUTER.md); read it before selecting a resource.

---

## 3. HOW IT WORKS

### Greeting Workflow

The skill reads the name from the request and answers with one greeting line.

**Process Flow**:

```text
STEP 1: Read the name from the request
       └─ The name stands after the word greet
       ↓
STEP 2: Answer with one line
       └─ Hello, <name>.
```

---

## 4. RULES

### ALWAYS

1. **ALWAYS answer with exactly one greeting line.**
   - The line holds the name from the request.

### NEVER

1. **NEVER greet a name that the request does not carry.**
   - Ask for the name instead.

### ESCALATE IF

1. **ESCALATE IF the request carries no name.**
   - Ask which name to greet.

---

## 5. SUCCESS CRITERIA

- The answer holds one greeting line with the name from the request.

---

## 6. REFERENCES AND RELATED RESOURCES

### Core References

- [greeting-rules.md](./references/greeting-rules.md) - The rules of the greeting.
EOF

  sed "s/__NAME__/$dir/g" <<'EOF' > "$dir/ROUTER.md"
---
title: "Stand-in Router"
description: "Sibling router for __NAME__: the intent signals, the resource map and the no-match checklist a reader parses first."
trigger_phrases:
  - "__NAME__ router"
  - "__NAME__ routing"
importance_tier: normal
contextType: general
version: 1.0.0.0
router_state: active
skill_pointer: SKILL.md
---

# Stand-in Router

Open this router when a request reaches __NAME__ and a resource must be selected. `SKILL.md` keeps the short routing prose and the link that points here; this file holds the declaration a reader parses to decide what loads.

---

## 1. OVERVIEW

The router answers one question: given a request, which skill-local resources load, in what order, and what happens when nothing matches. Every path below stays inside this skill folder, and no resource other than `DEFAULT_RESOURCE` loads before an intent selects it.

---

## 2. INTENT MODEL

- **`GREETING`** fires on `greet`, `greeting` and `hello` at weight 4. It loads `references/greeting-rules.md`, the one reference this skill holds.

---

## 3. MACHINE ROUTER

The one machine-readable projection of the intent model above. This section is the last in the file, and it holds the only pseudocode.

```python
DEFAULT_RESOURCE = "references/greeting-rules.md"

INTENT_SIGNALS = {
    "GREETING": {"weight": 4, "keywords": ["greet", "greeting", "hello"]},
}

RESOURCE_MAP = {
    "GREETING": ["references/greeting-rules.md"],
}

UNKNOWN_FALLBACK_CHECKLIST = [
    "Confirm the request asks for a greeting",
    "Provide the name to greet",
]

def discover_markdown_resources() -> set[str]:
    docs = []
    for base in (SKILL_ROOT / "references", SKILL_ROOT / "assets"):
        if base.exists():
            docs.extend(path for path in base.rglob("*.md") if path.is_file())
    return {doc.relative_to(SKILL_ROOT).as_posix() for doc in docs}

def _guard_in_skill(relative_path: str) -> str:
    resolved = (SKILL_ROOT / relative_path).resolve()
    resolved.relative_to(SKILL_ROOT)
    if resolved.suffix.lower() != ".md":
        raise ValueError(f"Only skill-local markdown resources are routable: {relative_path}")
    return resolved.relative_to(SKILL_ROOT).as_posix()

def route_resources(request):
    inventory = discover_markdown_resources()
    selected = [path for path in RESOURCE_MAP.get("GREETING", []) if path in inventory]
    if not selected:
        return {"load_level": "UNKNOWN_FALLBACK", "checklist": UNKNOWN_FALLBACK_CHECKLIST}
    return {"resources": [_guard_in_skill(path) for path in selected]}
```

A request that matches no intent returns `UNKNOWN_FALLBACK` with that checklist, never a silent default and never an empty result.
EOF

  sed "s/__NAME__/$dir/g" <<'EOF' > "$dir/references/greeting-rules.md"
---
title: "Greeting Rules"
description: "The rules a greeting answer follows: one line, the name from the request, no extra claims."
trigger_phrases:
  - "greeting rules"
  - "how to greet a user"
  - "stand-in greeting line"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Greeting Rules

Open this reference when a greeting answer must be written or checked.

---

## 1. OVERVIEW

### Purpose

A greeting answer is one line that holds the name from the request.

### When to Use

Read it before writing a greeting answer or judging one.

---

## 2. THE RULES

1. Answer with exactly one line, like `Hello, Ada.`
2. Use the name from the request. Ask for the name when the request carries none.
EOF

  sed "s/__NAME__/$dir/g" <<'EOF' > "$dir/graph-metadata.json"
{
  "schema_version": 2,
  "skill_id": "__NAME__",
  "family": "sk-util",
  "category": "utility",
  "deprecated": false,
  "edges": {
    "depends_on": [],
    "enhances": [],
    "siblings": [],
    "conflicts_with": [],
    "prerequisite_for": []
  },
  "domains": [
    "__NAME__",
    "greeting"
  ],
  "intent_signals": [
    "__NAME__",
    "greet a user by name",
    "greet",
    "greeting",
    "hello",
    "say hello to someone",
    "write a greeting line",
    "stand-in greeting"
  ],
  "derived": {
    "trigger_phrases": [
      "__NAME__"
    ],
    "key_topics": [
      "__NAME__"
    ],
    "key_files": [
      "__NAME__/SKILL.md"
    ],
    "entities": [
      {
        "name": "__NAME__",
        "kind": "skill",
        "path": "__NAME__/SKILL.md",
        "source": "derived"
      }
    ],
    "source_docs": [
      "SKILL.md",
      "leaf-manifest.config.json"
    ],
    "causal_summary": "A stand-in skill that greets a user by name, used to test the skill checker.",
    "created_at": "2026-01-01T00:00:00Z",
    "last_updated_at": "2026-01-01T00:00:00Z"
  }
}
EOF

  sed "s/__NAME__/$dir/g" <<'EOF' > "$dir/leaf-manifest.config.json"
{
  "workflowMode": "__NAME__",
  "packet": ".",
  "leafRoots": [
    "references"
  ],
  "excludeIndexFiles": true,
  "resourceContractVersion": 1,
  "_note": "Standalone single-mode manifest config for the stand-in skill. scripts/ holds no runtime code and the catalog and playbook are not routed, so references/ is the only leaf root. Consumed by generate-leaf-manifest.cjs to emit leaf-manifest.json; leaf-aliases.json is the derived identity projection of that manifest, so regenerate both together via ci-skill-root-metadata.cjs --fix."
}
EOF

  sed "s/__NAME__/$dir/g" <<'EOF' > "$dir/feature-catalog/feature-catalog.md"
---
title: "__NAME__: Feature Catalog"
description: "The feature inventory of the __NAME__ skill, with one file per feature."
trigger_phrases:
  - "__NAME__ features"
  - "stand-in feature catalog"
  - "feature catalog"
last_updated: "2026-01-01"
version: 1.0.0.0
---

# __NAME__: Feature Catalog

Open this catalog when you look for what the __NAME__ skill does today. It lists each feature and links to the file that holds its detail.

---

## 1. OVERVIEW

The skill holds one feature. It greets a user by name with one line.

---

## 2. GREETINGS

### Greet a user by name

#### Description

Answers a request with one greeting line that holds the name from the request.

#### Current Reality

The skill reads the name after the word greet and answers with one line.

#### Source Files

See [`greetings/greet-user.md`](greetings/greet-user.md) for the source and test anchors.
EOF

  sed "s/__NAME__/$dir/g" <<'EOF' > "$dir/feature-catalog/greetings/greet-user.md"
---
title: "Greet a user by name"
description: "Answers a request with one greeting line that holds the name from the request."
trigger_phrases:
  - "Greet a user by name"
  - "greet a user"
  - "greeting line"
  - "say hello to someone"
version: 1.0.0.0
---

# Greet a user by name

## 1. OVERVIEW

Answers a request with one greeting line that holds the name from the request.

The caller asks for a greeting and names a user. The skill answers with one line and nothing else.

---

## 2. HOW IT WORKS

### Core Behavior

The skill reads the name from the request and answers with one greeting line, like `Hello, Ada.`

### Edge Cases

When the request carries no name, the skill asks for the name instead of guessing one.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| `SKILL.md` | Handler | Holds the greeting workflow and its rules |
| `references/greeting-rules.md` | Shared | Holds the two rules the answer follows |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [greet-user.md](../../manual-testing-playbook/greetings/greet-user.md) | Manual playbook | The scenario that tries this feature |
| `../../fork/test-check-skills.sh` | Test harness | Runs the checker against this skill |

---

## 4. SOURCE METADATA

- Group: greetings
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `greetings/greet-user.md`

Related references:
- [greeting-rules.md](../../references/greeting-rules.md) - The rules of the greeting
EOF

  sed "s/__NAME__/$dir/g" <<'EOF' > "$dir/manual-testing-playbook/manual-testing-playbook.md"
---
title: "__NAME__: Manual Testing Playbook"
description: "The manual testing playbook of the __NAME__ skill, with one scenario file per feature."
version: 1.0.0.0
---

# __NAME__: Manual Testing Playbook

Open this playbook when you run the manual scenarios of the __NAME__ skill. It holds the shared rules and links to each scenario file.

---

### Result persistence

<!-- MANUAL_PLAYBOOK_RESULT_PERSISTENCE_CONTRACT -->
A scenario run is complete only after its `PASS`, `FAIL` or `SKIP` outcome and reason are saved into the benchmark reports folder of the skill by `record-playbook-run.cjs`, the one writer for run folders.

---

## 1. OVERVIEW

This playbook holds the scenarios that try the features of the __NAME__ skill. Each scenario lives in its own file under a category folder.

### Category greetings

- [greet-user.md](greetings/greet-user.md) - tries the greeting feature with a made-up name.

---

## 2. GLOBAL PRECONDITIONS

1. The working directory is the root of the repository.
2. No real user data is used. The name in the scenario is made up.

---

## 3. GLOBAL EVIDENCE REQUIREMENTS

- The command transcript.
- The answer the skill gave.
- The verdict with its reason.

---

## 4. DETERMINISTIC COMMAND NOTATION

- `->` separates sequential steps.

---

## 5. REVIEW PROTOCOL AND RELEASE READINESS

A run is reviewed when every scenario holds a verdict and a reason.
EOF

  sed "s/__NAME__/$dir/g" <<'EOF' > "$dir/manual-testing-playbook/greetings/greet-user.md"
---
title: "ST-001 -- Greet a user by name"
description: "This scenario validates the greeting feature of __NAME__. It focuses on the one-line answer that holds the name."
id: "ST-001"
version: 1.0.0.0
---

# ST-001 -- Greet a user by name

Open this scenario when you try the greeting feature of the __NAME__ skill.

---

## 1. OVERVIEW

This scenario validates the greeting feature for `ST-001`. It focuses on the one-line answer that holds the name.

### Why This Matters

The greeting is the one behavior the skill ships, so a run that breaks it breaks the skill.

---

## 2. SCENARIO CONTRACT

Operators run the exact prompt and command sequence for `ST-001` and confirm the expected signals without contradictory evidence.

- Objective: the answer holds one greeting line with the name from the request.
- Real user request: "Greet Ada."
- Prompt: `Greet Ada with the stand-in skill and show the answer.`
- Expected execution process: the skill reads the name and answers with one line.
- Expected signals: the answer is one line and holds the name Ada.
- Desired user-visible outcome: the user sees one greeting line.
- Pass/fail: PASS if the answer holds one line with the name, FAIL if it holds no name or more than one line.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `Greet Ada with the stand-in skill and show the answer.`

### Commands

1. Ask the stand-in skill to greet Ada and capture the answer.

### Expected

The answer holds one greeting line with the name Ada.

### Evidence

Keep the command transcript and the answer line.

### Pass / Fail

- **Pass**: the answer holds one greeting line with the name Ada.
- **Fail**: the answer holds no name, or more than one line.

### Failure Triage

1. Check that the request carries the name.
2. Check that the answer holds one line.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
|---|---|
| `manual-testing-playbook.md` | Root directory page and scenario summary |
| `../../feature-catalog/greetings/greet-user.md` | Feature-catalog source describing the implementation contract |

### Implementation And Test Anchors

| File | Role |
|---|---|
| `SKILL.md` | Primary implementation anchor |
| `../../references/greeting-rules.md` | The rules the answer follows |

---

## 5. SOURCE METADATA

- Group: greetings
- Playbook ID: ST-001
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `greetings/greet-user.md`
- Root playbook: [manual-testing-playbook.md](../manual-testing-playbook.md)
- Feature catalog: [greet-user.md](../../feature-catalog/greetings/greet-user.md)
EOF
}

# The generator fixes every skill under the folder it is given, so each copy is
# generated alone in a temp parent and never near the real skills.
gen_manifest() { # <folder>: writes leaf-manifest.json and leaf-aliases.json with the real generator.
  local dir=$1 tmpd rc
  tmpd=$(mktemp -d "${TMPDIR:-/tmp}/check-skills-test-gen.XXXXXX") || return 1
  cp -R "$dir" "$tmpd/$dir"
  node "$gate" --skills-dir "$tmpd" --fix >"$tmpd/gen.out" 2>&1
  rc=$?
  if [ $rc -ne 0 ] || [ ! -f "$tmpd/$dir/leaf-manifest.json" ] || [ ! -f "$tmpd/$dir/leaf-aliases.json" ]; then
    echo "manifest generation failed for $dir"
    cat "$tmpd/gen.out"
    rm -rf "$tmpd"
    return 1
  fi
  cp "$tmpd/$dir/leaf-manifest.json" "$tmpd/$dir/leaf-aliases.json" "$dir/"
  rm -rf "$tmpd"
  return 0
}

edit() { # <file> <sed program>: rewrites a file through a temp file, because sed -i differs between systems.
  local f=$1 prog=$2
  sed "$prog" "$f" > "$f.tmp" && mv "$f.tmp" "$f"
}

fails=0

check() { # <label> <wanted exit> <wanted text>...: the run exits as wanted and prints each reason.
  local label=$1 wantrc=$2 want rc body bad=
  shift 2
  rc=$(cat "$out/$label.rc" 2>/dev/null)
  body=$(cat "$out/$label.out" 2>/dev/null)
  [ "$rc" = "$wantrc" ] || bad="exit $rc, wanted $wantrc. "
  for want in "$@"; do
    case $body in
      *"$want"*) ;;
      *) bad="$bad misses: $want." ;;
    esac
  done
  if [ -n "$bad" ]; then
    echo "FAIL $label: $bad"
    sed 's/^/    /' "$out/$label.out"
    fails=$((fails + 1))
  else
    echo "PASS $label"
  fi
}

checkabsent() { # <label> <text that must not appear in the output>
  case $(cat "$out/$1.out" 2>/dev/null) in
    *"$2"*) echo "FAIL $1: the output holds: $2"; fails=$((fails + 1)) ;;
    *) echo "PASS $1 (nothing like: $2)" ;;
  esac
}

start=$(date +%s)

for d in $folders; do build_skill "$d"; done

for d in $folders; do
  ( gen_manifest "$d" >"$out/gen-$d.out" 2>&1; echo $? >"$out/gen-$d.rc" ) &
done
wait
for d in $folders; do
  if [ "$(cat "$out/gen-$d.rc")" != 0 ]; then
    echo "ERROR: cannot generate the manifests of $d"
    cat "$out/gen-$d.out"
    exit 1
  fi
done

# Each break below changes exactly one thing, and only after the manifests exist.

edit sk-checktest-badname/SKILL.md 's/^name: .*/name: sk-checktest-other/'

python3 - sk-checktest-noheader/SKILL.md <<'EOF'
import sys
path = sys.argv[1]
text = open(path).read()
start = text.index('## 4. RULES')
end = text.index('## 5. SUCCESS CRITERIA')
open(path, 'w').write(text[:start] + text[end:])
EOF

rm sk-checktest-noleaf/leaf-manifest.json

rm sk-checktest-nocatalog/feature-catalog/feature-catalog.md

edit sk-checktest-noscenario/feature-catalog/greetings/greet-user.md 's|\[greet-user\.md\](../../manual-testing-playbook/greetings/greet-user\.md)|greet-user.md|'

edit sk-checktest-orphan/feature-catalog/greetings/greet-user.md 's|\[greet-user\.md\](../../manual-testing-playbook/greetings/greet-user\.md)|greet-user.md|'
printf '\nNo scenario: the scenario file is being rewritten.\n' >> sk-checktest-orphan/feature-catalog/greetings/greet-user.md

rm sk-checktest-nofeature/feature-catalog/greetings/greet-user.md
rm sk-checktest-notest/manual-testing-playbook/greetings/greet-user.md

printf '%s\n' '- [missing.md](./references/missing.md) - A file that is not there.' >> sk-checktest-deadlink/SKILL.md

python3 - sk-checktest-nopass/manual-testing-playbook/greetings/greet-user.md <<'EOF'
import sys
path = sys.argv[1]
text = open(path).read()
lines = [line for line in text.split('\n') if not line.startswith('- Pass/fail:')]
text = '\n'.join(lines)
start = text.index('### Pass / Fail')
end = text.index('### Failure Triage')
open(path, 'w').write(text[:start] + text[end:])
EOF

sed 's/^## 1\. OVERVIEW$/## 1. SOMETHING ELSE/' "$root/sk-checktest-ok/references/greeting-rules.md" > sk-checktest-baddoc/references/greeting-rules.md
mkdir -p sk-checktest-badentry/changelog
printf '# v1.0.0.0\n\nNo frontmatter and no sections.\n' > sk-checktest-badentry/changelog/v1.0.0.0.md
printf '\xff\xfe\x00bad' >> sk-checktest-crash/references/greeting-rules.md

# A root without the .skilled link, an empty repository for the discovery path,
# and a link whose path holds a space.
mkdir -p "$tmp/noskilled/fork"
cp fork/check-skills.sh fork/check-skill-links.py "$tmp/noskilled/fork/"

mkdir -p "$tmp/empty/fork"
cp fork/check-skills.sh fork/check-skill-links.py "$tmp/empty/fork/"
ln -s "$root/.skilled" "$tmp/empty/.skilled"
git -C "$tmp/empty" init -q

ln -s "$root" "$tmp/space dir"

# macOS ships bash 3.2 as /bin/bash. An empty array under set -u breaks there,
# so the discovery run pins that bash.
bash32=/bin/bash
[ -x "$bash32" ] || bash32=bash

for d in $folders; do
  ( bash fork/check-skills.sh "$d" >"$out/$d.out" 2>&1; echo $? >"$out/$d.rc" ) &
done
( bash fork/check-skills.sh --bogus >"$out/badflag.out" 2>&1; echo $? >"$out/badflag.rc" ) &
( bash fork/check-skills.sh fork >"$out/noskillmd.out" 2>&1; echo $? >"$out/noskillmd.rc" ) &
( bash "$tmp/noskilled/fork/check-skills.sh" >"$out/noskilled.out" 2>&1; echo $? >"$out/noskilled.rc" ) &
( cd "$tmp" && bash "$root/fork/check-skills.sh" sk-checktest-ok >"$out/othercwd.out" 2>&1; echo $? >"$out/othercwd.rc" ) &
( bash "$tmp/space dir/fork/check-skills.sh" sk-checktest-ok >"$out/spacepath.out" 2>&1; echo $? >"$out/spacepath.rc" ) &
( cd "$tmp/empty" && "$bash32" fork/check-skills.sh >"$out/emptydisc.out" 2>&1; echo $? >"$out/emptydisc.rc" ) &
( python3 fork/check-skill-links.py >"$out/linksusage.out" 2>&1; echo $? >"$out/linksusage.rc" ) &
wait

check sk-checktest-ok 0 "OK: check-skills 1 skills"
check sk-checktest-badname 1 "FAIL sk-checktest-badname name: SKILL.md says 'sk-checktest-other', the folder asks for 'sk-checktest-badname'"
check sk-checktest-noheader 1 "FAIL sk-checktest-noheader skill" "Missing required sections: RULES" "FAILED: check-skills 2 of 7 checks"
check sk-checktest-noleaf 1 "FAIL sk-checktest-noleaf root" "leaf-manifest.json" "FAILED: check-skills 1 of 7 checks"
check sk-checktest-nocatalog 1 "FAIL sk-checktest-nocatalog catalog" "feature-catalog/feature-catalog.md is missing" "FAILED: check-skills 1 of 7 checks"
check sk-checktest-noscenario 1 "FAIL sk-checktest-noscenario links" "names no scenario and no reason" "FAILED: check-skills 1 of 7 checks"
check sk-checktest-orphan 1 "FAIL sk-checktest-orphan links" "no feature of the catalog names this scenario" "FAILED: check-skills 1 of 7 checks"
check sk-checktest-nofeature 1 "FAIL sk-checktest-nofeature links" "the catalog holds no feature"
check sk-checktest-notest 1 "FAIL sk-checktest-notest links" "the playbook holds no scenario"
check sk-checktest-deadlink 1 "FAIL sk-checktest-deadlink links" "dead link" "FAILED: check-skills 1 of 7 checks"
check sk-checktest-nopass 1 "FAIL sk-checktest-nopass playbook" "pass/fail criteria are missing" "FAILED: check-skills 1 of 7 checks"
check sk-checktest-crash 1 "FAIL sk-checktest-crash skill" "Traceback" "FAILED: check-skills 3 of 7 checks"
check sk-checktest-baddoc 1 "FAIL sk-checktest-baddoc docs" "BAD references/greeting-rules.md"
check sk-checktest-badentry 1 "FAIL sk-checktest-badentry changelog" "BAD changelog/v1.0.0.0.md"
check badflag 2 "unknown flag '--bogus'"
check noskillmd 2 "fork holds no SKILL.md"
check noskilled 2 "needs the link .skilled"
check othercwd 0 "OK: check-skills"
check spacepath 0 "OK: check-skills"
check emptydisc 2 "no skill found"
checkabsent emptydisc "unbound"
check linksusage 2 "usage: check-skill-links.py"

end=$(date +%s)
echo "elapsed $((end - start))s"
if [ "$fails" -eq 0 ]; then
  echo "PASS: every case exits as it should and prints its own reason"
  exit 0
fi
echo "FAILED: $fails of the cases misbehave"
exit 1
