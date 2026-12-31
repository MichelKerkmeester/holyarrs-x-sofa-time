#!/bin/bash
# Checks that the paths, commands and links named by the fork rules still
# resolve, that the tool files are current and that the code of HolyArrs has
# no open change. Read only: it writes no file, runs no repin and makes no
# network call. It prints OK: check-agents-paths and exits 0 when every
# check passes. It prints one FAIL: line per problem and exits 1 otherwise,
# so one run names every problem.
set -euo pipefail
set -f

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(dirname "$SCRIPT_DIR")"
RULES="${1:-$ROOT/fork/AGENTS.md}"

if [ $# -gt 1 ] || [ ! -r "$RULES" ]; then
  echo "usage: bash fork/check-agents-paths.sh [rules-file]" >&2
  exit 2
fi

failures=0
fail() {
  echo "FAIL: $1"
  failures=$((failures + 1))
}

# Paths that must exist whether or not the rules text names them in full.
# The tool files that a coding tool reads are not in this list. The tool
# file check below covers them, and this script may not name them.
live_paths="fork/AGENTS.md
fork/README.md
fork/repin.sh
fork/write-tool-rules.cjs
AGENTS.md
design-system/START.md
design-system/scripts/check.mjs
.skilled/skills/local-sk-code--holyarrs/SKILL.md
sk-code--holyarrs/SKILL.md"

for rel in $live_paths; do
  if [ ! -e "$ROOT/$rel" ]; then
    fail "required path is missing: $rel"
  fi
done

# npm_script_exists holds when the scripts block of
# app/frontend/package.json names the script. The block ends when its
# braces close.
npm_script_exists() {
  awk -v name="$1" '
    index($0, "\"scripts\"") > 0 && !inside { inside = 1; depth = 0 }
    inside {
      if (index($0, "\"" name "\":") > 0) found = 1
      opens = gsub(/\{/, "&")
      closes = gsub(/\}/, "&")
      depth += opens - closes
      if (depth <= 0) inside = 0
    }
    END { exit(found ? 0 : 1) }
  ' "$ROOT/app/frontend/package.json"
}

# make_target_exists holds when a line of the Makefile starts with the
# target and a colon.
make_target_exists() {
  awk -v target="$1" '
    index($0, target ":") == 1 { found = 1 }
    END { exit(found ? 0 : 1) }
  ' "$ROOT/Makefile"
}

# Paths that later phases create or that git ignores as private. The rules
# text may name them, so the path check skips them.
planned_paths="app/backend/internal/core/database/migrations/fork
app/backend/internal/core/parts/table_fork.go
specs/z_personal
specs/context/inspiration
specs/context/library/mobbin-phone
specs/context/library/other-apps"

# Backticked path tokens. Only a token that starts with a known top folder
# names a path of this repository. A command inside a sentence is read word
# by word, because most commands of the rules stand there. A word with a
# shell mark is a pattern or a placeholder, so it is not a path.
tokens=$(grep -o '`[^`][^`]*`' "$RULES" | tr -d '`' | tr ' ' '\n' | sed 's/^(*//; s/[);,]*$//' || true)
while IFS= read -r token || [ -n "$token" ]; do
  if [ -z "$token" ]; then
    continue
  fi
  case "$token" in
    *'$'*|*'*'*|*'<'*|*'>'*)
      continue
      ;;
  esac
  # A citation may carry a line number, like path:12 or path:12-14.
  if [[ "$token" =~ ^(.*):[0-9]+(-[0-9]+)?$ ]]; then
    token="${BASH_REMATCH[1]}"
  fi
  case "$token" in
    fork/*|app/*|docs/*|deploy/*|.skilled/*|specs/*|design-system/*|sk-*/*)
      ;;
    *)
      continue
      ;;
  esac
  clean="${token%/}"
  skip=0
  for planned in $planned_paths; do
    if [ "$clean" = "$planned" ]; then
      skip=1
      break
    fi
    case "$clean" in
      "$planned"/*)
        skip=1
        break
        ;;
    esac
  done
  if [ "$skip" = 1 ]; then
    continue
  fi
  if [ ! -e "$ROOT/$token" ]; then
    fail "path does not exist: $token"
  fi
done < <(printf '%s\n' "$tokens")

# Markdown link targets. Outside targets and pure fragments are not files.
# A relative target resolves against fork/, where the rules file stands.
links=$(grep -o '\[[^]]*\]([^)]*)' "$RULES" || true)
while IFS= read -r link || [ -n "$link" ]; do
  if [ -z "$link" ]; then
    continue
  fi
  target="${link#*](}"
  target="${target%)}"
  case "$target" in
    http://*|https://*|mailto:*|'#'*)
      continue
      ;;
  esac
  target="${target%%#*}"
  if [ -z "$target" ]; then
    continue
  fi
  if [ ! -e "$ROOT/fork/$target" ]; then
    fail "link target does not exist: $target"
  fi
done < <(printf '%s\n' "$links")

# Commands in fenced code blocks. The first word must be a tool on PATH,
# unless it is a path. Reading a line stops at <, so a placeholder is not
# a path.
in_fence=0
while IFS= read -r line || [ -n "$line" ]; do
  case "$line" in
    '```'*)
      if [ "$in_fence" = 1 ]; then
        in_fence=0
      else
        in_fence=1
      fi
      continue
      ;;
  esac
  if [ "$in_fence" != 1 ]; then
    continue
  fi
  line="${line#"${line%%[![:space:]]*}"}"
  if [ -z "$line" ]; then
    continue
  fi
  case "$line" in
    '#'*)
      continue
      ;;
  esac
  line="${line%%<*}"
  line="${line%"${line##*[![:space:]]}"}"
  if [ -z "$line" ]; then
    continue
  fi
  # A leading ( opens a subshell. Leading NAME=value words set the environment.
  case "$line" in
    '('*)
      line="${line#\(}"
      line="${line#"${line%%[![:space:]]*}"}"
      ;;
  esac
  while :; do
    set -- $line
    if [ $# -eq 0 ]; then
      break
    fi
    case "$1" in
      [A-Za-z_]*=*)
        case "$1" in
          -*|*'='*/*)
            break
            ;;
        esac
        line="${line#"$1"}"
        line="${line#"${line%%[![:space:]]*}"}"
        ;;
      *)
        break
        ;;
    esac
  done
  set -- $line
  if [ $# -eq 0 ]; then
    continue
  fi
  tool="$1"
  case "$tool" in
    */*)
      ;;
    *)
      if ! command -v "$tool" >/dev/null 2>&1; then
        fail "command is not on PATH: $tool"
      fi
      ;;
  esac
  # npm run <name> needs the script in app/frontend/package.json.
  if [ "$tool" = "npm" ]; then
    previous=""
    for word in $line; do
      if [ "$previous" = "run" ]; then
        if ! npm_script_exists "$word"; then
          fail "npm script is missing in app/frontend/package.json: $word"
        fi
      fi
      previous="$word"
    done
  fi
  # make <target> needs the target in the Makefile.
  if [ "$tool" = "make" ]; then
    first=1
    for word in $line; do
      if [ "$first" = 1 ]; then
        first=0
        continue
      fi
      case "$word" in
        -*)
          ;;
        *)
          if ! make_target_exists "$word"; then
            fail "make target is missing in Makefile: $word"
          fi
          break
          ;;
      esac
    done
  fi
  # A word that starts like a path names a file or folder that must exist.
  for word in $line; do
    case "$word" in
      ./...)
        ;;
      ./*)
        rel="${word#./}"
        if [ ! -e "$ROOT/$rel" ]; then
          fail "path in command does not exist: $rel"
        fi
        ;;
      ../*)
        if [ ! -e "$ROOT/$word" ]; then
          fail "path in command does not exist: $word"
        fi
        ;;
      app/*|fork/*|design-system/*|sk-*/*)
        if [ ! -e "$ROOT/$word" ]; then
          fail "path in command does not exist: $word"
        fi
        ;;
    esac
  done
done < "$RULES"

# The tool files must be current.
if ! node "$ROOT/fork/write-tool-rules.cjs" --check >/dev/null 2>&1; then
  fail "tool files are out of date, run node fork/write-tool-rules.cjs"
fi

# The code of HolyArrs must have no open change. Open changes in fork/ and
# specs/ are ours and do not fail the check.
if ! open=$(git -C "$ROOT" status --porcelain -- app docs deploy 2>/dev/null); then
  fail "git status failed"
elif [ -n "$open" ]; then
  fail "open change in the code of HolyArrs: $(printf '%s\n' "$open" | head -1)"
fi

if [ "$failures" -eq 0 ]; then
  echo "OK: check-agents-paths"
  exit 0
fi
exit 1
