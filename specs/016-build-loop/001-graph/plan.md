---
title: "Implementation Plan: Phase 1: graph"
description: "How the build loop runs: the clone, one round, the mockup rounds, the stops, going on again and running phases side by side."
trigger_phrases:
  - "graph plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 1: graph

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Markdown table, Python checks, Node runner |
| **Framework** | `deep/loop`, `loop.cjs` |
| **Storage** | `loop-state.jsonl`, `receipts/`, `approvals.md` |
| **Testing** | `loop.cjs check`, the criteria of each `goal.md` |

### Overview
The session that runs the loop takes one item at a time from `loop.cjs`, gives the phase to a worker, proves it with a receipt and records it.

All commands run from the root of the repository, in the clone of section 3. They use these names:

```bash
L=.skilled/skills/system-deep-loop/deep-loop/scripts/loop.cjs
P=specs/016-build-loop/001-graph
V=$P/scripts/verify-phase.py
```
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] The owner said to start
- [ ] `node $L check --packet $P` exits 0
- [ ] Task T002 exits 0: every goal in the table is readable
- [ ] Task T010 exits 0 in the clone: `verify-phase.py` can take a fingerprint. It cannot when Git ignores `specs/` and `.git/info/exclude` lacks `!/specs/`

### Definition of Done
- [ ] All acceptance criteria met
- [ ] The five criteria of `goal.md` exit 0
- [ ] `implementation-summary.md` states what was built
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Graph loop with receipts.

### Key Components
- **`loop.md`**: the items, what each waits for and its proof
- **`loop.cjs`**: offers ready items, runs the proof, writes the log, counts attempts
- **`verify-phase.py`**: turns the criteria of a goal into a receipt
- **`owner-yes.py`**: turns a line of the owner into a proof
- **`design-check.py`**: proves that a feature round has its mockups and that the owner approved them
- **`design/`**: the proposals, the answers and the pictures of the mockups

### The clone to run in
The HolyArrs build fails on a path with spaces. The loop therefore runs in a clone of the repository on a path without spaces. Make the clone once and never move it: the log is bound to its full path.

`SRC` is the root of the repository today, on branch `sofa-time`. `COPY` is a new folder. Neither the path of `COPY` nor a folder name in it may hold a space. Keep personal names out of it.

```bash
git -C "$SRC" status --porcelain            # a clone takes commits only: commit first
git clone --branch sofa-time "$SRC" "$COPY"
printf '%s\n' '!/specs/' '/.skilled' >> "$COPY/.git/info/exclude"
git -C "$COPY" remote set-url --push origin no-push
up=$(git -C "$SRC" remote get-url upstream) && git -C "$COPY" remote add upstream "$up" && git -C "$COPY" remote set-url --push upstream no-push
```

The clone holds the code, the tools in `fork/`, `design-system/` and `specs/`. Nothing is copied by hand. The line `!/specs/` keeps `specs/` visible to Git when the own git settings ignore it (shared decision 139). Without it the fingerprint fails.

`.skilled/` is not part of the repository, so the clone does not bring it. Set it up in the clone as its own setup says, and make the skill links with the link steps of topics 001, 004 and 005. The line `/.skilled` keeps it out of the fingerprint. Then run `node $L check --packet $P` in the clone. Install the tools of HolyArrs as its own documents say.

The commits stay in the clone. To bring them home, run `git -C "$SRC" fetch "$COPY" sofa-time` and merge. This is not a push.

### Data Flow
`next` offers a phase. The receipt proves it. `record` writes the row. The next `next` sees the new ready items.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

### One round
A round is one attempt on one phase. `ID` is the id in `loop.md`, such as `006-003-plays-and-hidden-tables`. `KEY` is the argument in its verify cell, such as `006/003`.

1. **Take.** `node $L next --packet $P`, then `node $L start --packet $P --item ID`. `next` also takes the baseline of the runner. It must happen before any `--run` of this phase. For a phase that changes a screen, `python3 $P/scripts/design-check.py yes feature-NN` must exit 0 first.
2. **Before run.** `python3 $V --before KEY`. Do this once, on the tree without the work of this phase. The script refuses a second run before the build. Only a criterion that is new since then is run. If every criterion passes already, stop and ask the owner: they would prove nothing.
3. **Build.** A worker (Claude Code, Sonnet 5.6, medium effort) gets `goal.md`, `spec.md`, `plan.md` and `tasks.md` of the phase gets the approved mockups of the phase with their notes, and loads the skills of the phase: the code skill, the design system, the CLI skill and the Git skill, as far as they exist by then. The worker does not touch `approvals.md`, `design/decisions.json`, `loop.md`, `loop-state.jsonl`, `receipts/` or any `goal.md`.
4. **Run.** `python3 $V --run KEY`. The script refuses the run when files of the repository outside `specs/` change during it, and stores nothing. Then run it again. Some criteria ask for a clean or tracked tree. Those stay red until step 7.
5. **Receipt.** `python3 $V KEY` and read the output of the run. Fix and run again until only the commit is missing.
6. **Review rights and privacy.** Read the diff. Check who may see and change each thing: the session person only, the age limit for a Kid, one check for others (shared decisions 1, 81 and 87). Check for keys, home network addresses, personal history, real names and paths of this machine. From topic 004 on, also run its check on private details. For a screen, take pictures of the built screen in the states of its approved mockup and compare them side by side.
7. **Commit on the machine.** Commit in the repository, as the Git skill says. No push.
8. **Run again, only when needed.** The fingerprint is taken over the content, so the commit alone does not make the receipt old. Run `python3 $V --run KEY` again only if a criterion was red because the commit was missing, or if files changed since step 4.
9. **Record.** `node $L record --packet $P --item ID --run`. Add `--p0`, `--p1` and `--note` for open findings.

A round that does not end green is recorded too, so that it counts. If the receipt is red, the command of step 9 records `failed`. If the criteria pass but the review does not, use `node $L record --packet $P --item ID --status failed --note "<finding>"`. After a failed row the loop is `blocked` and `next` offers nothing. Start again with step 1 without `next`: `start` the same id.

After the third failed round the runner refuses all further records. Stop, name the phase and its open findings, and ask the owner.

### The mockup round
Before the screens of a feature are built, the owner approves their mockups (shared decision 132). Each of the ten features has two rows in `loop.md`: `mockups-feature-NN` and `approved-feature-NN`. All ten rounds may start after `owner-groundwork`, so the mockups of a later feature never wait for an earlier one. `python3 $P/scripts/design-check.py list feature-NN` names the phases of the round that change a screen. It counts a phase whose `files` in `phases.json` hold a `.svelte` file under `app/frontend/src/`. A round follows the table, so it can hold phases of several topics. A phase without a screen says so, needs no mockup and does not wait.

**Who makes them.** The session that runs the loop, the lead, owns the round. A worker may draw the mockups. Only the lead publishes the page, writes the two files in `design/` and talks to the owner.

**From what.**
- The phase: its `goal.md`, `spec.md` and `plan.md`
- The design system and real parts of HolyArrs
- The inspiration library `context/holyarrs/`, and `context/inspiration/` in a topic that has one
- The concept pictures in `context/holyarrs/concept/shots/` and the text of the concept page

Each screen is shown on phone and desktop, in light and dark, with the states that matter: empty, loading, error, filled, and Kid when it differs. All data is made up. No picture of the Mobbin library and no real data ever stands in the artifact or in `design/`. The inspiration pictures are looked at, never copied.

**The page.** One live artifact holds all features, with a part per feature and, inside it, a part per phase. It is private to the owner and is not shared. Every proposal shows its title, version, state (waiting, approved or declined) and pictures, with Approve, Decline and a field for notes. The answers are kept in the data of the artifact, so they stay after a reload. The lead makes it with the artifact tools: read their guide first, then use the database of the page. Each answer is stored with the proposal id, its version and its digest, so an old answer never counts for a new version. Each round adds its part to the same page.

**The order.**
1. `node $L next --packet $P`, then `node $L start --packet $P --item mockups-feature-NN`. `next` takes the baseline, so it comes before any proposal of this round is written. Else the runner refuses the row for good.
2. Draw the mockups and publish them in the artifact.
3. Write the proposals to `design/proposals.json` in the form of `design/README.md`, with the pictures under `design/`. `python3 $P/scripts/design-check.py digest ID` prints the digest that goes into the entry and onto the page.
4. Open the page and check that every proposal is there. `design-check.py` does not look at the artifact.
5. `python3 $P/scripts/design-check.py ready feature-NN` exits 0. Commit on the machine, then `node $L record --packet $P --item mockups-feature-NN --run`. Until then the runner takes no other writing item.
6. Tell the owner where the page is. Phases without a screen go on while the owner looks.
7. Read the answers from the database of the page. Copy them to `design/decisions.json`, exactly as given.
8. `python3 $P/scripts/design-check.py yes feature-NN` exits 0: record `approved-feature-NN` with `--run`. Do not record it before that, because a red record counts as an attempt. `next` does not list this row while a writing item is ready. `status` does, and `record` takes it.

**After a decline.** Read the note. Make a new version under the same id: raise `version`, replace the entry, add new pictures and say what changed, on the page and in `changes`. The new version waits for a new answer.

**Component by component.** Since 2026-12-31 the owner and the lead go through the components one at a time (shared decision 146). Each stands on the page as three: HolyArrs today, the best form so far, the new design. The next one starts after a yes, and no designer works on others meanwhile.

**After a note on an approved proposal.** Work it in before the build. If the mockup changes, it is a new version and needs a new answer. If only the build changes, the worker gets the note with the mockup.

**A change after the row is recorded.** The verified row stays, so the runner does not look again. Take it back with `rollback`, get the new answer and record it again. Step 1 of a round also guards this.

**The lead never answers for the owner.** It presses neither button, writes no answer the owner did not give and does not read silence or a chat remark about something else as a yes. A missing answer means waiting.

### A topic check
A topic goal reads the receipt of the last phase of its topic. Later work makes that receipt old. So first run `python3 $V --run NNN/MMM` for the phase that the topic goal names, then `python3 $V --run NNN`, then record `NNN-topic-check` at once. A topic check has no before run.

### A stop for the owner
A stop is ready as soon as its topic checks are recorded. `status` lists it under `open_items`. At `owner-groundwork` start nothing new. At the stop of a feature go on with the other phases (shared decision 144). A change the owner asks for becomes a repair round, before new work on the same files. Do not record the stop before the owner answered, because a red record counts as an attempt.

The owner sees:
- The topic and what is new, in words a user of the app understands, and where to try it in the clone
- The phases that were built, with their commits
- The result of the topic check, criterion by criterion
- For every screen phase, the approved mockup beside pictures of the built screen, side by side. The approved mockup counts as the picture of shared decision 41
- Open findings by level, and everything a worker left out with the reason
- What waits after this stop, and the line to change in `approvals.md`

The owner writes the yes. Example of the form, in words only: the stop name, a colon, `approved`, the date as year-month-day, a comma and the words of the owner. Then:

```bash
python3 $P/scripts/owner-yes.py owner-groundwork
node $L record --packet $P --item owner-groundwork --run
```

A no or a change request is not written as a yes. Note it in `implementation-summary.md`. To rework a verified phase, take its row back with `node $L rollback --packet $P --line <n> --reason "<why>"`, then run its round again from step 3.

### Going on after a break
The log is the memory. Run `node $L status --packet $P`. An item under `in_flight` was started and not recorded: read its diff, then go on from step 4. If its before run is missing and the work is already in the tree, move the work aside (`git stash push -u -- . ':!specs'`, so that the log, the receipts and the approvals stay), run step 2, and bring it back. For a mockup round, read `design/` and the answers in the artifact again. Nothing about a round is kept only in the session.

### A new HolyArrs release
Only on the word of the owner. Commit everything. Run `fork/repin.sh status`, then `fork/repin.sh`. A conflict puts everything back. A repin changes the content, so every receipt is old. The verified rows stay in the log, so the loop does not look again by itself. Run all verified phases again:

```bash
for k in $(node $L status --packet $P | python3 -c 'import json,re,sys
left={u["id"] for u in json.load(sys.stdin)["open_items"]}
for line in open(sys.argv[1]):
    m=re.match(r"\| (\S+) \|.*verify-phase\.py (\d{3}/\d{3}) \|",line)
    if m and m[1] not in left: print(m[2])' $P/loop.md); do python3 $V --run "$k" || echo "RED $k"; done
```

A red phase is taken back with `rollback` and built again. Some criteria name the release `1.4.26`. They go red after a repin. Changing a goal needs the owner. `--before` is not repeated: the script refuses it. A goal whose commands changed no longer fits its receipt, so ask the owner how to prove it. A change in `loop.md` needs the word of the owner and a rebind.

### An old receipt
A later phase that changes files outside `specs/` makes earlier receipts old. A commit alone does not, and a change in `specs/` does not. That is expected. The verified row stands. Run `--run` again only where something reads the receipt: before a topic check, after a repin and at the end. A red rerun means a later phase broke an earlier one. Fix it in the round of the later phase, or take the earlier row back.

### Lean work and the check every 15 minutes
Every order to a worker holds the rule of decision D12 in `goal.md`. In the review the lead takes out what no normal use needs, and compares the time of the suites with the time before the phase. While workers run, a check every 15 minutes looks for ended and stopped workers. It belongs to the session, so a new session sets it again.

### Phases side by side
The default is eight workers at once. More bring nothing: with eight the plan has 38 steps, with sixteen too. One worker alone needs 176. The runner itself allows one open writer, so the lead records the phases one after the other. The fingerprint covers the whole repository without `specs/`.

**What starts first.** Of all phases that may start, take the one with the longest chain of work behind it. The longest chain is this one, so none of its phases may ever wait for a free worker:
006/002, 006/003, 006/004, 006/005, 006/007, 006/008, 007/004, 007/005, 007/010, 013/006, 014/003, 015/003, 015/004, 015/006, 015/007, 015/008, 015/009, 015/015.

**The order in blocks.** A step is about one medium phase of half its size, so most phases take two.
1. Steps 0 to 5, the base: the tables and the play routes (006/002 to 006/004), all tables and first routes of lists, ratings, imports, profile and favourites (009/002, 012/002, 012/003, 010/004, 013/002, 013/004), Up next without own marks (008/002 to 008/005), the download buttons (007/002, 007/003) and the Calendar (011/002 to 011/005).
2. Steps 5 to 13, watching: ticks, dates and marks (006/005 to 006/010), the watch page (008/006 to 008/009), the list routes (009/003 to 009/005), the score sheet (012/004, 012/005), the season cards (007/004), the first profile page (013/003).
3. Steps 13 to 24, everything a person sees: lists (009/006 to 009/011), title page (007/005 to 007/011), import (010/002 to 010/009), profile (013/005 to 013/012), rating question (012/006), months (014/002, 014/003), the settings for who sees what (015/002, 015/003), the Watch tab (008/010).
4. Steps 24 to 38, the end: Wrapped (014/004 to 014/007), badges (013/010, 013/013), the last import parts (010/010, 010/011) and public profiles one after the other (015/004 to 015/015).

**Mockups first.** The mockups of all ten features are drawn at once. The owner sees them in the order of the blocks above, so an answer is there before a worker needs it.

**One owner per file.** These files belong to many phases, so only one phase at a time may change them. The table above already keeps them apart:
- `TitlePage.svelte` and `TitleHeroActions.svelte`: topic 007, one phase after the other
- `routes/watch/+page.svelte` and `watch-view.ts`: topic 008
- `routes_my_lists.go`: topic 009, then 015
- `routes_my_import.go` and `import_job.go`: topic 010
- `ProfileView.svelte`: topic 013, then 014, then 015
- `internal/profiles/` and `lib/profiles/`: topic 015

**Lists that every phase extends.** `openapi.json`, `pictures.json`, `pages.json`, `route-table.txt`, `route-groups.txt`, `route-places.txt`, `plugin_scopes.json`, `api-routes.md`, `table_fork.go` and the message files hold one entry per route, page or text. Workers add only their own lines. The lead joins the work and lets the tools write the made files again. Two migrations never pick the same number: the lead hands out the numbers before the workers start.

Two phases may be built side by side only when all of this holds:
- Both have every dependency verified, and `owner-groundwork` has its yes
- Their `files` lists in `phases.json` share no file besides the lists above
- Each is built in its own extra clone, made like the loop clone
- Their before runs were done in the loop clone before any of their work arrives there

This prints the shared files of two phases and exits 1 if there are any:

```bash
python3 - 006/006 007/002 <<'EOF'
import fnmatch,glob,json,os,re,sys
def files(key):
    topic,num=key.split('/')
    folder=glob.glob(f'specs/{topic}-*/{num}-*')[0]
    slug=os.path.basename(folder)[4:]
    phase=[p for p in json.load(open(os.path.dirname(folder)+'/phases.json')) if p['slug']==slug][0]
    return [f.split(' (')[0] for f in phase['files']]
def same(a,b):
    pat=lambda s: re.sub(r'<[^>]*>','*',s.replace('[','[[]'))
    return a==b or fnmatch.fnmatch(a,pat(b)) or fnmatch.fnmatch(b,pat(a)) or (a.endswith('/') and b.startswith(a)) or (b.endswith('/') and a.startswith(b))
a,b=sys.argv[1:]
both=sorted({x for x in files(a) for y in files(b) if same(x,y)})
print('\n'.join(both) or 'no shared file')
sys.exit(1 if both else 0)
EOF
```

Many phases share `openapi.json`, `pictures.json` or `table_fork.go`. The lists are plans, so compare the real diffs too before the second one comes in. Bring the commits into the loop clone one phase at a time, in table order, and run steps 4 to 9 there, without step 7.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

`node $L check --packet $P` must print `"ok":true`.

`design-check.py` was tried in a temporary folder with a made-up `loop.md` and `phases.json`. It was red without a proposal, red with a picture missing, green when ready, red for `yes` without an answer, for an older version and for declined, and green when approved. It does not check these, so the lead does: that the artifact holds the proposals, that the pictures show phone and desktop in light and dark with their states, that they are files under `design/`, and that a changed picture got a new version.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

`git`, `bash`, `python3`, `node`, `rg`, and the tools that the criteria of the phases call.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a verified phase turns out wrong. Revert its commit on the machine, then `node $L rollback --packet $P --line <n> --reason "<why>"`. To drop the whole run, delete the clone. The repository it came from is untouched.
<!-- /ANCHOR:rollback -->

---
