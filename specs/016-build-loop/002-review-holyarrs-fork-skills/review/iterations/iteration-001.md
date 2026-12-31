# Review Iteration 001

- Dispatcher: /deep:review loop (autonomous dispatch, AI_SESSION_CHILD=1, Gate 3 pre-resolved)
- Iteration: 1 of 5 (JSONL-derived: 0 prior `type:"iteration"` records + 1; matches dispatch)
- Mode: review
- Dimension: correctness
- Review target: the four HolyArrs fork skills (sk-code--holyarrs, sk-git--holyarrs, sk-cli--holyarrs, sk-holyarrs-nas) and design-system/
- Focus this iteration (strategy Known Context, line 1): sk-code--holyarrs and sk-cli--holyarrs — SKILL.md, ROUTER.md, references, scripts, commands — paths, commands, flags, counts and claims checked against the code (fork/, app/) and against the sk-doc standards.

## Dimension

correctness — behavior of the documented claims, scripts and commands against observable intent, plus alignment of each file with the sk-doc standard and template that owns it.

### How the operator review focus was addressed

Each reviewed file was compared with the standard and template that own it under `.skilled/skills/sk-doc` (sk-create-skill SKILL.md + `assets/skill/skill-md-template.md`, sk-create-readme SKILL.md), quoting the rule with file:line on both sides. Every checkable claim in scope (exit codes, TTLs, row limits, flag scopes, key handling, counts, paths, commands) was verified against the Go code in `fork/holyarrs-cli/` and the test fixtures in `app/` by direct read, not by trusting the validators (fork/check-skills.sh and design-system/scripts/check.mjs already pass; the findings below are exactly what they do not see). Repeats of one fault were grouped as a single finding listing every file it hits — the count-claim fault appears in one file only this iteration, so no grouping was needed beyond that file's four claim sites.

## Files Reviewed

- sk-cli--holyarrs/SKILL.md, ROUTER.md, references/README.md, references/commands.md, references/errors-and-exit-codes.md, references/care-and-yes.md, references/servers-and-keys.md, references/general-command.md, references/release-and-features.md, references/add-feature-commands.md
- sk-cli--holyarrs/scripts/check-names.sh, scripts/link.cjs, tests/test-check-names.sh, tests/test-link.sh
- sk-cli--holyarrs/graph-metadata.json, leaf-manifest.json, leaf-manifest.config.json, leaf-aliases.json
- sk-code--holyarrs/SKILL.md, ROUTER.md, README.md, scripts/check-citations.cjs, scripts/check-file-labels.cjs, scripts/detect-workspace-surface.cjs, file-labels.json, graph-metadata.json, assets/checklists/*, assets/templates/*
- Standards: .skilled/skills/sk-doc/sk-create-skill/SKILL.md, assets/skill/skill-md-template.md, references/skill-root-metadata-contract.md; .skilled/skills/sk-doc/sk-create-readme/SKILL.md
- Code checked against: fork/holyarrs-cli/{exit.go,plan.go,care.go,group.go,output.go,lists.go,main.go,spec.go,key.go,config.go,client.go,cmd_server.go,cmd_routes.go,commandroutes.go,cmd_downloads.go}, app/backend/cmd/holyarrs/words_test.go, app/backend/internal/ai/mcpkeys/testdata/route-groups.txt
- Integration surfaces: fork/check-skills.sh, fork/holyarrs-cli/check-release.sh, .skilled/skills/local-sk-cli--holyarrs, .skilled/skills/local-sk-code--holyarrs, fork/.claude/commands/holyarrs, design-system/scripts/check.mjs

## Findings - New

### P0 Findings

None.

### P1 Findings

1. **The reference index omits add-feature-commands.md while claiming to index seven references** -- sk-cli--holyarrs/references/README.md:29-38 -- The index states "seven references" at lines 3 (frontmatter description), 14, 22 and 29, but its table (lines 31-38) has exactly 6 rows (`grep -c "^| \`" sk-cli--holyarrs/references/README.md` → 6). The folder holds 7 non-README reference files; `add-feature-commands.md` (128 lines, exists) is the one missing, even though sk-cli--holyarrs/ROUTER.md:41 routes the RELEASE intent to `references/add-feature-commands.md` and sk-cli--holyarrs/SKILL.md:37 mandates "Load `references/README.md` first on every run. It indexes the seven references."
Case: A "fork feature brings its own commands" request follows the mandatory first step, loads references/README.md, and finds no table row for that job — the one reference that owns the job is invisible from the index the skill tells the reader to load first.
Finding class: instance-only (one table, one missing row; the false count claim repeats at four sites in the same file and is grouped here).
Scope proof: table row count 6 by grep; folder listing shows 7 reference files plus README.md; the other six files each appear in the table; ROUTER.md RESOURCE_MAP paths all exist, so the omission is specific to this index, not a missing file.
Affected surface hints: ["reference index", "RELEASE intent routing", "add-feature-commands recipe", "SKILL.md mandatory first read"]

```json
{"type":"claim_adjudication","claim":"references/README.md indexes seven references but its table lists six, omitting add-feature-commands.md","evidenceRefs":["sk-cli--holyarrs/references/README.md:3","sk-cli--holyarrs/references/README.md:14","sk-cli--holyarrs/references/README.md:22","sk-cli--holyarrs/references/README.md:29","sk-cli--holyarrs/references/README.md:31-38","sk-cli--holyarrs/ROUTER.md:41","sk-cli--holyarrs/SKILL.md:37"],"counterevidenceSought":"ROUTER.md:41 and references/release-and-features.md:75 both link add-feature-commands.md directly, so a reader who goes through ROUTER.md still reaches the file; the mandatory index itself remains wrong. Compact skeptic pass: no reading of the table yields seven rows; the frontmatter description repeats the same false count, so this is not a one-off typo. Referee: confirmed — the index's own claim is false and the skill makes loading it mandatory.","alternativeExplanation":"The index could be deliberately descriptive-only with ROUTER.md owning routing; rejected because SKILL.md:37 calls the index the first read on every run and the count claim is explicit.","finalSeverity":"P1","confidence":"high","downgradeTrigger":"If the index is ruled descriptive-only because ROUTER.md owns all routing, this drops to P2 (descriptive drift)."}
```

### P2 Findings

1. **WHEN TO USE carries file references, against the owning standard** -- sk-code--holyarrs/SKILL.md:20-21 -- Lines 20-21 of WHEN TO USE contain the file references `fork/`, `app/backend/`, `app/frontend/` and `app/backend/tools/structurecheck/`. The governing standard `.skilled/skills/sk-doc/sk-create-skill/SKILL.md:281` states "7. Keep `WHEN TO USE` free of file references and navigation tables." Decision 143 (specs/context/decisions/shared-decisions.md:236-240) binds every skill in this repo to sk-create-skill, and neither sk-code--holyarrs nor sk-cli--holyarrs carries a `## Rule overrides` section (grep: none), so no override applies.
Case: An agent loading sk-code--holyarrs SKILL.md learns repo-specific paths from the routing section the standard reserves for intent descriptions, and the section cannot be reused as a portable intent router.
Finding class: class-of-bug (template-rule violation; the same shape would fail in any skill copied from this one).
Scope proof: direct read of SKILL.md:14-30; the four file references sit inside WHEN TO USE, before the SMART ROUTING heading at line 34.
Affected surface hints: ["SKILL.md WHEN TO USE", "sk-create-skill conformance", "validator blind spot"]

2. **SMART ROUTING is below the required 8-line minimum** -- sk-code--holyarrs/SKILL.md:34-39 -- The SMART ROUTING section is 6 non-blank prose lines (89 words). The owning template `.skilled/skills/sk-doc/sk-create-skill/assets/skill/skill-md-template.md:39` requires "8 to 12 non-blank lines of plain prose". The template's Size Limits table (skill-md-template.md:119-131) enforces only the maximum (12 lines / 180 words, RS-001); the repo validator enforces only the maximum too, so the minimum is exactly what the validators do not see. Contrast: sk-cli--holyarrs/SKILL.md:35-42 SMART ROUTING is 8 lines, 125 words — compliant.
Case: A maintainer trimming sk-code's routing prose has no lower bound enforced anywhere; the section has already fallen below the template minimum with no gate catching it.
Finding class: instance-only (measured on this one section; the enforcement gap is repo-wide but the defect instance is this file).
Scope proof: line count and word count by direct measure of SKILL.md:34-39; template rule quoted at skill-md-template.md:39; size table at :119-131.
Affected surface hints: ["SKILL.md SMART ROUTING", "skill-md-template size limits", "validator coverage"]

3. **sk-cli--holyarrs has no root README.md** -- sk-cli--holyarrs/ (folder root) -- The folder root holds benchmark/, changelog/, commands/, feature-catalog/, graph-metadata.json, leaf-aliases.json, leaf-manifest.config.json, leaf-manifest.json, manual-testing-playbook/, references/, ROUTER.md, scripts/, SKILL.md, tests/ — no README.md. The standard skill shape includes a README.md (`.skilled/skills/sk-doc/sk-create-skill/SKILL.md:110`, optional "only when they are genuinely unnecessary"), create-skill hands the README step to sk-create-readme (`sk-create-skill/SKILL.md:78`; `sk-create-readme/SKILL.md:22`), and the sibling sk-code--holyarrs has one. sk-cli--holyarrs/SKILL.md:135 names "Entry: `SKILL.md` (this file)", so the skill currently declares itself its own front door.
Case: A reader arriving at the skill folder from the fleet listing gets no README orientation for sk-cli--holyarrs while every sibling skill provides one; the "genuinely unnecessary" condition is not documented anywhere.
Finding class: instance-only (one missing file; no claim in the skill is false — SKILL.md:135 is consistent with the absence).
Scope proof: directory listing of the skill root; standard shape quoted at sk-create-skill/SKILL.md:110 and the README step at :78.
Affected surface hints: ["skill root shape", "sk-create-readme handoff", "fleet listing orientation"]

## Traceability Checks

| Protocol | Status | Evidence | Summary |
|----------|--------|----------|---------|
| spec_code | partial | sk-cli--holyarrs/references/errors-and-exit-codes.md:38-50 vs fork/holyarrs-cli/exit.go:9-21; sk-cli--holyarrs/references/README.md:29-38 | Nearly every documented claim matches the code exactly (exit codes, TTLs, limits, flag scopes, key handling); the one false claim is the reference-index count (R1-P1-001). |
| checklist_evidence | pass | sk-code--holyarrs/assets/checklists/ (6 files), sk-code--holyarrs/SKILL.md:111, sk-code--holyarrs/ROUTER.md:42-55 | All six checklist files exist, are named in SKILL.md and routed in ROUTER.md RESOURCE_MAP; tick-item-to-evidence depth is scheduled for the traceability iteration. |
| skill_agent | pass | sk-cli--holyarrs/SKILL.md:1-12, sk-code--holyarrs/SKILL.md:1-12, sk-cli--holyarrs/leaf-manifest.json, sk-code--holyarrs/graph-metadata.json | Frontmatter name/description contracts and manifest metadata are internally consistent; the sk-code hub label (HOLYARRS, role specific, family sk-code) matches graph-metadata.json. |
| agent_cross_runtime | pass | .skilled/skills/local-sk-cli--holyarrs, .skilled/skills/local-sk-code--holyarrs, fork/.claude/commands/holyarrs | Both skill symlinks and the commands symlink resolve to their claimed targets; 8 slash command files present. |

feature_catalog_code and playbook_capability were not run this iteration; they are scheduled for iteration 3 (traceability) per the strategy Known Context plan and are deliberately left out of the results rather than recorded as pending.

## Integration Evidence

Exact surfaces checked this iteration: fork/check-skills.sh (`--write` supported, lines 18-23), fork/holyarrs-cli/check-release.sh (exists), .skilled/skills/local-sk-cli--holyarrs and .skilled/skills/local-sk-code--holyarrs (symlinks resolve), fork/.claude/commands/holyarrs (symlink resolves; 8 command files), design-system/scripts/check.mjs (exists), app/backend/internal/ai/mcpkeys/testdata/route-groups.txt (exists; check-names.sh dependency), app/backend/cmd/holyarrs/words_test.go (source of check-citations.cjs banned words and cited lines). No integration surface was modified.

## Edge Cases

1. `review/iterations/iteration-001.out` pre-exists in the iterations directory; it is a dispatcher output file, not the narrative artifact. `iteration-001.md` did not exist before this write — no collision.
2. The config `reviewScopeFiles` list omits `sk-code--holyarrs/assets/templates/migration.sql`, which exists on disk (the 7th template counted in SKILL.md:112). This is a packet scope gap, recorded here per doctrine (a file missing from review scope is a scope gap, not documentation drift); it is not a finding against the target.
3. JSONL-derived iteration number (1) matches the dispatch-provided number (1); no mismatch to report.
4. The double-hyphen folder name vs single-hyphen skill name is deliberate (decision 143, specs/context/decisions/shared-decisions.md:237 "Our folders keep the double hyphen"; strategy Known Context) — not a finding.

## Confirmed-Clean Surfaces

Verified true by direct read against the code; do not re-check in later iterations:

- Exit codes 0-10 table (sk-cli--holyarrs/references/errors-and-exit-codes.md:38-50) matches fork/holyarrs-cli/exit.go:9-21 exactly.
- Plan id single-use + 10-minute TTL (sk-cli--holyarrs/SKILL.md:53, references/care-and-yes.md:64) matches plan.go:18 and :357-361.
- Care groups free/risky (SKILL.md:69, care-and-yes.md:40-50) match care.go:10-14 and group.go groupFor.
- 20-row table limit and "Showing %d of %d. Use --all or --limit." (commands.md:86-88) match output.go:158 and lists.go:155.
- --timeout 1-3600, default 60 (commands.md:75) matches main.go:247-248 and :328.
- --limit accepted exactly for api/asks/history/jobs/messages list calls and refused elsewhere with exit 2 (commands.md:80) matches main.go:81-88 plus per-command noLimitFlag/applyLimitFlag.
- --all caps at 10000 rows, matching lists.go:12.
- Rename/move groups (care-and-yes.md:98) match the groupFor derivation (add/control/add).
- openapi cache 1 hour + --refresh (general-command.md:54) matches spec.go:132 and cmd_routes.go:12.
- Key claims (servers-and-keys.md:39-88): hak_ prefix (key.go:27), ping→auth/me→save (cmd_server.go:114-124), darwin keychain + 0600 file (key.go:24, :39), group/other-read refusal (key.go:100-101), HOLYARRS_CLI_CONFIG/HOLYARRS_CLI_SERVER env vars (config.go:28-30), 0700 config dir (config.go:44), no redirect following (client.go:57).
- add-feature-commands.md steps: all named files exist; missingFeatureRoute at commandroutes.go:84 with the exact message at :94 and exit 5; the feature field at :13; the pre-dispatch check in main.go:63-77.
- check-citations.cjs banned words and cited source lines match words_test.go:14-15 and :30-36; the self-test count of 10 matches README.md:46.
- All RESOURCE_MAP paths in both ROUTER.md files exist on disk (67 + 10 paths checked).
- Counts in sk-code--holyarrs SKILL.md:111-112 and ROUTER.md:42-55 all match disk: 6 checklists, 7 templates (incl. migration.sql), 8 backend references, 7 frontend references, 14 playbook scenarios, 8 slash commands, 1 file-labels row.
- scripts link.cjs, check-file-labels.cjs, detect-workspace-surface.cjs, check-names.sh and check-citations.cjs reviewed line by line — no correctness defects found.

## Ruled Out

- **command-metadata.json absent in sk-cli--holyarrs despite owning slash commands**: the root-metadata contract calls it optional on both skill classes (skill-root-metadata-contract.md:74, :82-88), and this repo's command layout (fork/.claude/commands/holyarrs symlink) differs from the fleet gate's `.skilled/commands/` expectation. Not a defect.
- **No surface_detection label in sk-cli--holyarrs/graph-metadata.json**: sk-cli makes no surface-detection claim; it is a standalone skill, not a hub surface. Not a defect.
- **RULES subsection headers without the template's emoji markers** (plain `### ALWAYS`): repo-wide convention, validator-accepted, consistent across all four skills. Not a defect.
- **`--key-file ... chooses the key file everywhere`** (servers-and-keys.md:76): mirrors the code comment at key.go:22 verbatim; the phrasing is the code's own. Not a defect.
- **check-citations.cjs em-dash/banned-word checks running inside code fences**: deliberate strictness; the self-test covers body text and no contrary claim exists. Not a defect.
- **check-names.sh reference-name regex omits add-feature-commands.md as a bare filename**: the file is covered via the `references/`-prefixed form. Coverage note, not a defect.

## Next Focus

- Dimension: security
- Focus area: sk-holyarrs-nas and sk-git--holyarrs — references, scripts, assets (Known Context plan item 2): private-data handling, yes-gates, push gates, VPN/kill-switch claims against code.
- Reason: rotation per the strategy Known Context five-iteration plan; D1 correctness is complete for the sk-code + sk-cli scope.
- Rotation status: D1 done (this scope); remaining dimensions security, traceability, maintainability.
- Blocked/productive carry-forward: the claim-vs-code verification method (rg to locate, sed for focused ranges, direct read to confirm) was productive — prefer it; no blocked approaches this iteration.
- Required evidence: file:line on both sides of every claim; quote the owning standard's rule for any standards finding.

Review verdict: CONDITIONAL