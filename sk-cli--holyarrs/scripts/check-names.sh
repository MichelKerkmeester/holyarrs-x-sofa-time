#!/usr/bin/env bash
# check-names.sh [skill folder]: proves that every name the skill uses is real.
# It takes every program call out of the code spans and code blocks of the
# markdown files of the skill. Command, subcommand and every --flag are checked
# against the help of the built program. Every METHOD with a path after it is
# checked against the route list of the repository. Every path is checked on
# the disk. A name that does not resolve fails the check, so the skill cannot
# drift from the program and an AI never follows a made-up call. The optional
# argument points at another skill folder, which the tests use.
set -u

root=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd) || exit 2
skill=${1:-"$root/sk-cli--holyarrs"}
cli="$root/fork/holyarrs-cli/dist/holyarrs-cli"
routes="$root/app/backend/internal/ai/mcpkeys/testdata/route-groups.txt"

[ -d "$skill" ] || { echo "ERROR: no skill folder at $skill"; exit 2; }
[ -x "$cli" ] || { echo "ERROR: the program is not built. Build it once from the root: (cd fork/holyarrs-cli && go build -o dist/holyarrs-cli .)"; exit 2; }
[ -f "$routes" ] || { echo "ERROR: no route list at $routes"; exit 2; }

work=$(mktemp -d "${TMPDIR:-/tmp}/check-names.XXXXXX") || exit 2
trap 'rm -rf "$work"' EXIT

"$cli" help > "$work/help.txt" 2>&1 || { echo "ERROR: cannot read the help of the program"; exit 2; }

cat > "$work/check.awk" <<'AWK'
# The engine. Files come in as: the help text, the route list, then every
# markdown file of the skill. Help and routes build the tables of real names.
# Markdown lines are then classified: code spans and code block lines.

function fail(reason, file, line, text,   disp) {
  disp = file
  if (index(disp, skill_dir "/") == 1) disp = substr(disp, length(skill_dir) + 2)
  printf "FAIL %s:%d: %s: %s\n", disp, line, reason, text
  fails++
}

function exists(p) {
  return system("test -e '" p "'") == 0
}

# tokenize splits a span or block line into clean tokens. Escaped pipes become
# pipes, so a table cell reads like the call it shows. Brackets and parens that
# wrap a token come off, and so does trailing punctuation.
function tokenize(text, toks,   m, i, t, raw, n, orig) {
  gsub(/\\\|/, "|", text)
  m = split(text, raw, /[ \t]+/)
  n = 0
  for (i = 1; i <= m; i++) {
    t = raw[i]
    if (t == "") continue
    orig = t
    sub(/^\[+/, "", t)
    sub(/^\(+/, "", t)
    sub(/\]+$/, "", t)
    sub(/\)+$/, "", t)
    sub(/[.,:;]+$/, "", t)
    # A token that is only punctuation, like the dot in go run ., stays whole.
    if (t == "") t = orig
    toks[++n] = t
  }
  return n
}

# route_exists says whether the route list holds this method and path. A
# segment in braces stands for any one segment, so a real id matches {id}.
function route_exists(method, path,   i, j, np, nq, ok, pp, qp) {
  sub(/\?.*/, "", path)
  if ((method SUBSEP path) in routeexact) return 1
  for (i = 1; i <= routen; i++) {
    if (routemethod[i] != method) continue
    np = split(routepath[i], pp, "/")
    nq = split(path, qp, "/")
    if (np != nq) continue
    ok = 1
    for (j = 1; j <= np; j++) {
      if (pp[j] ~ /^\{.*\}$/) continue
      if (pp[j] != qp[j]) { ok = 0; break }
    }
    if (ok) return 1
  }
  return 0
}

# flag_known says whether the help gives this flag to this command, or as a
# global flag. The flags of a command are read once from its help lines.
function flag_known(cmd, flag,   text, rest, f) {
  if ((cmd SUBSEP flag) in cmdflags) return 1
  if (flag in globalflags) return 1
  if (!(cmd in flagsdone)) {
    rest = entry[cmd]
    while (match(rest, /--[a-z][a-z-]*/)) {
      f = substr(rest, RSTART, RLENGTH)
      cmdflags[cmd SUBSEP f] = 1
      rest = substr(rest, RSTART + RLENGTH)
    }
    flagsdone[cmd] = 1
    if ((cmd SUBSEP flag) in cmdflags) return 1
  }
  return 0
}

# check_call checks one call: the command, its subcommand and every flag.
# T holds the tokens, start is the first argument token.
function check_call(cmd, start, n, file, line, text,   i, t, np, p, ok, parts, flag) {
  if (!(cmd in commands)) { fail("unknown command " cmd, file, line, text); return }
  i = start
  if ((cmd in hashsubs) && i <= n) {
    t = T[i]
    if (t !~ /^[[<{]/ && t !~ /^-/ && !(t in METHOD)) {
      np = split(t, parts, "|")
      ok = 1
      for (p = 1; p <= np; p++) if (!((cmd SUBSEP parts[p]) in subsmembers)) ok = 0
      if (!ok) { fail("unknown subcommand " t " for " cmd, file, line, text); return }
      i++
    }
  }
  for (; i <= n; i++) {
    t = T[i]
    if (t ~ /^--/) {
      flag = t
      sub(/=.*/, "", flag)
      if (!flag_known(cmd, flag)) fail("unknown flag " flag " for " cmd, file, line, text)
    } else if (t ~ /^-[^-]/) {
      if (index(entry[cmd], t) == 0 && index(globaltext, t) == 0) fail("unknown flag " t " for " cmd, file, line, text)
    }
  }
}

# check_path checks one token that looks like a path. Root paths resolve from
# the repository root, skill paths from the skill folder. The build output
# under dist is not tracked, so it is exempt. .skilled is machine local, so
# its paths count only when the folder exists.
function check_path(t, file, line, text,   p) {
  if (t ~ /^(sk-cli--holyarrs|fork|app|specs|reference|\.skilled)(\/|$)/) {
    if (t ~ /^fork\/holyarrs-cli\/dist\//) return
    if (t ~ /^\.skilled(\/|$)/ && !skilled) return
    if (!exists(root "/" t)) fail("path does not exist: " t, file, line, text)
    return
  }
  if (t ~ /^(references|commands|scripts|changelog|tests)\//) {
    if (!exists(skill_dir "/" t)) fail("path does not exist: " t, file, line, text)
    return
  }
  if (t ~ /^(SKILL|ROUTER)\.md$/ || t ~ /^(graph-metadata|leaf-manifest\.config|leaf-manifest|leaf-aliases)\.json$/) {
    if (!exists(skill_dir "/" t)) fail("path does not exist: " t, file, line, text)
    return
  }
  if (t ~ /^(README|commands|general-command|care-and-yes|errors-and-exit-codes|servers-and-keys|release-and-features)\.md$/) {
    if (!exists(skill_dir "/references/" t)) fail("path does not exist: " t, file, line, text)
  }
}

# classify checks one span or one block line. A call carries the program path
# in front, or starts with a command word in a span. A span that starts with
# an unknown lowercase word and shows an argument shape is a made-up command.
function classify(text, file, line, is_span,   n, i, cmd, shape, t) {
  n = tokenize(text, T)
  if (n == 0) return
  if (T[1] == "go" && n >= 4 && T[2] == "run" && T[3] == ".") {
    fail("go run . masks the exit codes; run the built program", file, line, text)
    return
  }
  if (T[1] in PREFIX) {
    if (n >= 2) {
      cmd = T[2]
      if (cmd !~ /^[[<{]/) check_call(cmd, 3, n, file, line, text)
    }
  } else if (is_span == 1) {
    if (T[1] in commands) {
      check_call(T[1], 2, n, file, line, text)
    } else if (T[1] ~ /^[a-z][a-z0-9-]*$/ && !(T[1] in SHELL)) {
      shape = 0
      for (i = 2; i <= n; i++) {
        t = T[i]
        if (t ~ /^[[<{]/ || t ~ /^--/ || t ~ /^\// || (t in METHOD)) shape = 1
      }
      if (shape) fail("unknown command " T[1], file, line, text)
    }
  }
  for (i = 1; i < n; i++) {
    if ((T[i] in METHOD) && T[i+1] ~ /^\//) {
      if (!route_exists(T[i], T[i+1])) fail("no such route " T[i] " " T[i+1], file, line, text)
    }
  }
  if (is_span) {
    for (i = 1; i <= n; i++) check_path(T[i], file, line, text)
  }
}

BEGIN {
  split("GET POST PUT PATCH DELETE HEAD OPTIONS", mm, " ")
  for (i in mm) METHOD[mm[i]] = 1
  split("bash sh node npm go git cd python3 python ls rg grep sed awk cat echo printf test for if then else elif fi while do done export set make curl return local source function case esac in of", ss, " ")
  for (i in ss) SHELL[ss[i]] = 1
  PREFIX["holyarrs-cli"] = 1
  PREFIX["fork/holyarrs-cli/dist/holyarrs-cli"] = 1
  PREFIX["./fork/holyarrs-cli/dist/holyarrs-cli"] = 1
  commands["help"] = 1
  skilled = (system("test -e '" root "/.skilled'") == 0) ? 1 : 0
}

FILENAME == helpfile {
  if ($0 == "Commands:") { sect = "cmd"; next }
  if ($0 == "Global flags:") { sect = "global"; next }
  if ($0 ~ /^A table prints/) { sect = "none"; next }
  if (sect == "cmd") {
    if (substr($0, 1, 2) == "  " && substr($0, 3, 1) != " " && substr($0, 3, 1) != "") {
      line = substr($0, 3)
      m = split(line, parts, /[ \t]+/)
      curcmd = parts[1]
      commands[curcmd] = 1
      entry[curcmd] = entry[curcmd] " " line
      if (m >= 2 && parts[2] !~ /^[[<{]/ && parts[2] !~ /^-/) {
        hashsubs[curcmd] = 1
        ns = split(parts[2], subs, "|")
        for (s = 1; s <= ns; s++) subsmembers[curcmd SUBSEP subs[s]] = 1
      }
      next
    }
    if (substr($0, 1, 3) == "   ") { entry[curcmd] = entry[curcmd] " " $0; next }
    next
  }
  if (sect == "global") {
    globaltext = globaltext " " $0
    rest = $0
    while (match(rest, /--[a-z][a-z-]*/)) {
      globalflags[substr(rest, RSTART, RLENGTH)] = 1
      rest = substr(rest, RSTART + RLENGTH)
    }
    next
  }
  next
}

FILENAME == routesfile {
  if (NF < 2) next
  if (!($1 in METHOD)) next
  routeexact[$1 SUBSEP $2] = 1
  routen++
  routemethod[routen] = $1
  routepath[routen] = $2
  next
}

{
  if (FNR == 1) {
    infront = 0
    infinit = 0
    if ($0 == "---") { infront = 1; next }
  }
  if (infront) { if ($0 == "---") infront = 0; next }
  if ($0 ~ /^```/) { infinit = !infinit; next }
  if (infinit) { classify($0, FILENAME, FNR, 0); next }
  rest = $0
  while (match(rest, /`[^`]+`/)) {
    # A prompt is what a person says to the AI, so its words are no command.
    # A call with the program in front is still read.
    span = substr(rest, RSTART + 1, RLENGTH - 2)
    from = RSTART + RLENGTH
    spoken = ($0 ~ /^[ -]*(Prompt|Real user request): / || span ~ /^agent: /)
    classify(span, FILENAME, FNR, spoken ? 2 : 1)
    rest = substr(rest, from)
  }
  next
}

END {
  if (fails > 0) {
    printf "FAIL %d problem(s) found\n", fails
    exit 1
  }
  print "OK: every command, subcommand, flag, route and path named in the skill exists"
}
AWK

md_files=$(find "$skill" -name '*.md' -type f | sort)
# The file list splits on purpose: no markdown path of the skill holds a space.
awk -v root="$root" -v skill_dir="$skill" -v helpfile="$work/help.txt" -v routesfile="$routes" \
  -f "$work/check.awk" "$work/help.txt" "$routes" $md_files
