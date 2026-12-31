# Review Iteration 3

- Dispatcher: `/deep:review` (`.skilled/commands/deep/review.md`), LEAF agent `@deep-review` (`.skilled/agents/deep-review.md`; runtime copy read at `review/prompts/persona.md`)
- Iteration: 3 of 5 (JSONL-derived: 2 prior `type:"iteration"` records + 1 = 3; matches the dispatch value)
- Mode: review
- Dimension: traceability
- Review target: the four skills (sk-code--holyarrs, sk-git--holyarrs, sk-cli--holyarrs, sk-holyarrs-nas) and design-system/ of the HolyArrs fork
- Focus (strategy §12, Known Context plan item 3): feature-catalog/ and manual-testing-playbook/ of all four skills against sk-create-feature-catalog and sk-create-manual-testing-playbook, their templates and the code — features without a catalog entry, scenarios without a real pass test, catalog claims against code
- Doctrine: `.skilled/skills/sk-code/sk-code-review/references/review-core.md` loaded before severity calls; shared P0/P1/P2 definitions and the documentation-drift rule (§2) applied

## Dimension

Traceability — one dimension this iteration, per the rotation plan. Core protocols spec_code and checklist_evidence; overlay protocols feature_catalog_code and playbook_capability (skill_agent and agent_cross_runtime not re-run this iteration; they passed in iteration 1 and nothing in this focus touches agent metadata or cross-runtime mirrors). Findings carried in: P0=0, P1=2 (R1-P1-001, R2-P1-001), P2=4 (R1-P2-001..003, R2-P2-001). Dimension score for the plan-item-3 pass: one new P2, every mechanical gate clean; covered surfaces listed under Confirmed-Clean Surfaces.

### How the operator review focus was addressed

Full alignment with the sk-doc standards AND truth against the code: every catalog leaf and playbook scenario was compared with the standard and template that own it (sk-create-feature-catalog SKILL.md §5-§7 + feature-catalog-template.md; sk-create-manual-testing-playbook SKILL.md §3, §6 + manual-testing-playbook-snippet-template.md), with the rule quoted and file:line on both sides; every checkable claim (command, path, flag, count, version) was verified against the code by direct read. Repeats of one fault are grouped as ONE finding listing every file it hits: R3-P2-001 groups three catalog roots and eight leaves. The validators (fork/check-skills.sh, design-system/scripts/check.mjs) pass and were not treated as coverage; everything below comes from direct reads, focused greps, and scripted link/tag resolution scans. What the validators do not see is reported: the one thin spot found is a summary-surface overclaim (R3-P2-001); no missing required section, no wrong-shaped template section, no unrunnable scenario, no feature without a catalog entry, and no false command, path, count or version claim was found.

## Files Reviewed

**All four feature catalogs** — root files read in full (frontmatter, H1 intro, OVERVIEW, index tables) and all 57 leaf files shape-checked against the template (required sections, 4-part version, >=3 trigger phrases, SOURCE FILES links); direct reads on the cited leaves: sk-holyarrs-nas records/backups-and-restore.md:18, access/holyarrs-settings-through-aside.md:18, updates/weekly-update-job.md:18, updates/roll-back-an-update.md:18, updates/fork-on-the-nas.md:18, operations/system-map-and-routing.md:18; sk-git--holyarrs publication-gates/repository-settings-check.md:27, skill-maintenance/skill-completeness-check.md:27.

**All four manual-testing playbooks** — root files read in full (preconditions, coverage notes, scenario index tables) and all 43 scenario files shape-checked (required sections, version, root link, prompt sync three-way); direct reads on the cited scenarios: sk-cli--holyarrs activity/what-downloads.md:49 (HA-006), safety/settings-change.md:49 (HA-008); sk-holyarrs-nas operations/check-snapshot-scripts.md:62, manual-testing-playbook.md:39 (coverage note).

**Standards and templates (read-only context, outside the target)** — `.skilled/skills/sk-doc/sk-create-feature-catalog/SKILL.md` (§5 leaf shape lines 125-165, §6 root lines 165-202, §7 links/metadata lines 202-244) + `assets/feature-catalog-template.md`; `.skilled/skills/sk-doc/sk-create-manual-testing-playbook/SKILL.md` (§3 scenario shape lines 65-182, §6 root/coverage lines 310-412) + `assets/manual-testing-playbook-snippet-template.md`; sk-create-skill, sk-create-readme, sk-create-changelog consulted for surface ownership (their target surfaces are scheduled for iteration 5).

**Code read only to check a claim (context, per NON-GOALS)** — `fork/holyarrs-cli/main.go:93-131` (subcommand list), `fork/holyarrs-cli/cmd_health.go:89-90` (settings-group plan gate), repo-root `Makefile:6-18` (ui/build/test/vet targets), `sk-code--holyarrs/scripts/check-citations.cjs:237-330` (selfTestCases), `sk-git--holyarrs/tests/lib.sh:15,22` (S2 helpers), `sk-git--holyarrs/scripts/check-private.sh:1329` (redaction), `.skilled/skills/local-sk-code--holyarrs/scripts/` (runtime mirror; HR-005 step 1 runnability only, not treated as a source of truth).

**Mechanical scans** — scripted resolution of every relative markdown link and `[SOURCE: path:line]` tag in the catalog and playbook surfaces: 354 catalog SOURCE FILES links, 157 playbook section-4 links, 169 SOURCE tags in feature-catalog + manual-testing-playbook, 163 SOURCE tags in sk-code--holyarrs assets/checklists + assets/templates; 0 unresolved, 0 out-of-range lines.

## Findings - New

### P0 Findings

None.

### P1 Findings

None new. Carried active, unchanged and not re-adjudicated this iteration (no new evidence either way): R1-P1-001 (sk-cli--holyarrs/references/README.md index claims seven reference files, lists six, omits add-feature-commands.md) and R2-P1-001 (NAS leak check logs an affirmative ok on an empty home-IP lookup; sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh:71).

### P2 Findings

1. **Catalog summary surfaces promise every feature a playbook scenario; 8 of 31 leaves across two skills carry none** -- sk-holyarrs-nas/feature-catalog/feature-catalog.md:3 -- The NAS root catalog's frontmatter description says each feature comes "with its source files and the playbook scenario that tries it", but 6 of its 17 leaves carry an explicit "No scenario:" reason instead (records/backups-and-restore.md:18, access/holyarrs-settings-through-aside.md:18, updates/weekly-update-job.md:18, updates/roll-back-an-update.md:18, updates/fork-on-the-nas.md:18, operations/system-map-and-routing.md:18). The same unqualified formula appears in the sk-git root's H1 intro at sk-git--holyarrs/feature-catalog/feature-catalog.md:16 (false for publication-gates/repository-settings-check.md:27 and skill-maintenance/skill-completeness-check.md:27) and in the sk-cli root's frontmatter description at sk-cli--holyarrs/feature-catalog/feature-catalog.md:3 (true today for all 10 leaves — a latent instance of the same fault). Each root also carries the qualified truth elsewhere in the same file (sk-holyarrs-nas/feature-catalog/feature-catalog.md:14 "or the reason no scenario does"; sk-git--holyarrs/feature-catalog/feature-catalog.md:22 "or the reason why none does"), so the overclaim is confined to the summary surfaces a skimmer reads first.
   Case: A reviewer or routing consumer reading only the NAS or sk-cli frontmatter description, or the sk-git H1 intro, concludes every cataloged feature has a manual playbook scenario and goes looking for scenarios that do not exist for 8 leaves; no executable step, gate or test reads these sentences, so nothing breaks today.
   Finding class: traceability — documentation drift, descriptive (review-core.md §2); one grouped class-of-bug across three catalog roots, reported as a single finding.
   Scope proof: every cited file sits inside the declared review target (the four skills' feature-catalog/ surfaces); the counterevidence — the qualified sentences in the same files, the per-leaf "No scenario:" reasons, and the honest playbook coverage note at sk-holyarrs-nas/manual-testing-playbook/manual-testing-playbook.md:39 — was read in full before severity was set.
   Affected surface hints: ["sk-holyarrs-nas/feature-catalog/feature-catalog.md:3 (frontmatter description)", "sk-git--holyarrs/feature-catalog/feature-catalog.md:16 (H1 intro)", "sk-cli--holyarrs/feature-catalog/feature-catalog.md:3 (frontmatter description, latent)", "consumers: any reviewer or routing step that reads a root catalog's description or intro as a coverage contract"]
   Severity adjudication (compact skeptic/referee, run although P2 requires none): skeptic challenge — the qualified truth sits in the same file as each overclaim, every scenario-less leaf names its own reason, and the NAS playbook coverage note already says settings changes and backups are not covered; referee admission — the overclaim is real on the summary surfaces, but it is descriptive drift with no executable dependent, so P2 per review-core.md §2, not P1. Upgrade trigger: if any routing rule, acceptance condition or test ever consumes these description sentences as a coverage contract, this becomes P1.

## Traceability Checks

| Protocol | Class | Status | Result |
|----------|-------|--------|--------|
| spec_code (core) | hard | partial | Carried contradictions R1-P1-001 and R2-P1-001 remain active; every claim checked against code THIS iteration passed — HA-006 runs `holyarrs-cli jobs` (what-downloads.md:49 vs main.go:93-131), HA-008 runs `holyarrs-cli health run` behind the settings-group plan gate (settings-change.md:49 vs cmd_health.go:89-90), the Makefile citations match Makefile:6-18, "ten fixed cases" matches exactly 10 selfTestCases (check-citations.cjs:237-330), check-private.sh:1329 redacts the matched word, and main.go:93-131 lists no `doctor` subcommand. Evidence: sk-cli--holyarrs/manual-testing-playbook/activity/what-downloads.md:49, sk-cli--holyarrs/manual-testing-playbook/safety/settings-change.md:49, fork/holyarrs-cli/cmd_health.go:89, sk-git--holyarrs/scripts/check-private.sh:1329, Makefile:14 |
| checklist_evidence (core) | hard | pass | Tick-item depth verified: all 163 `[SOURCE: path:line]` tags in the six sk-code checklists and templates resolve with in-range lines, and the build-test checklist's make-target citations are true against Makefile:6-18. Evidence: sk-code--holyarrs/assets/checklists/build-test-checklist.md:20, Makefile:14 |
| feature_catalog_code (overlay) | advisory | partial | Root/leaf bijection clean in all four roots (16/14/10/17 links, 1:1 with leaf files); all 57 leaves carry the required sections, 4-part version and >=3 trigger phrases; 354 SOURCE FILES links resolve; count claims true; per-leaf scenario mappings consistent with the playbook indexes in both directions. One new P2 (R3-P2-001): the unqualified scenario-coverage formula in three root summary surfaces. Evidence: sk-holyarrs-nas/feature-catalog/feature-catalog.md:3, sk-git--holyarrs/feature-catalog/feature-catalog.md:16 |
| playbook_capability (overlay) | advisory | pass | All 43 scenarios carry the required sections with prompts synced three-way (SCENARIO CONTRACT == TEST EXECUTION == root summary); 157 section-4 links and 169 SOURCE tags resolve; every repo-checkable command, helper and path exists (HA-006, HA-008, S2 helpers at tests/lib.sh:15,22, HR-005 step 1 scripts present in the local-sk-code mirror, ATC paths resolve from each package's stated working directory). Caveat: NAS-live ssh/compose steps are unverifiable from the repo (NON-GOALS) — carried edge case, not a failure. Evidence: sk-cli--holyarrs/manual-testing-playbook/activity/what-downloads.md:49, sk-holyarrs-nas/manual-testing-playbook/operations/check-snapshot-scripts.md:62 |

skill_agent and agent_cross_runtime were not run this iteration and are omitted per the dispatch rule (leave out protocols not run); both passed in iteration 1.

## Integration Evidence

- Standards surfaces named exactly: `.skilled/skills/sk-doc/sk-create-feature-catalog/SKILL.md` + `assets/feature-catalog-template.md`; `.skilled/skills/sk-doc/sk-create-manual-testing-playbook/SKILL.md` + `assets/manual-testing-playbook-snippet-template.md`; sk-create-skill / sk-create-readme / sk-create-changelog consulted for ownership only.
- Code surfaces named exactly: `fork/holyarrs-cli/main.go:93-131`, `fork/holyarrs-cli/cmd_health.go:89-90`, repo-root `Makefile:6-18`, `sk-code--holyarrs/scripts/check-citations.cjs:237-330`, `sk-git--holyarrs/tests/lib.sh:15,22`, `sk-git--holyarrs/scripts/check-private.sh:1329`, `.skilled/skills/local-sk-code--holyarrs/scripts/` (read-only runtime mirror, used only to confirm HR-005 step 1 is runnable).
- No command, workflow, skill, MCP/code tool, caller agent or runtime mirror was treated as covered without being named here.

## Edge Cases

- Verdict-mapping ambiguity: the dispatch template's generic line reads "PASS if no P0 or P1 findings this iteration", while the agent contract maps the verdict over findings ACTIVE at this iteration and both prior iterations set CONDITIONAL on the same carried P1s. Resolved to CONDITIONAL per the contract, run precedent, and the registry recompute (2 active P1s); recorded here per the non-interactive dispatch rule (record the conflict, continue) instead of stopping.
- Cross-package path conventions differ — sk-cli/sk-code links are repo-root-relative, sk-git links are file-relative, NAS links are skill-folder-relative — but each package states its own base (NAS playbook root precondition: working directory is the NAS system folder; check-snapshot-scripts.md:62). Internally consistent; not a finding.
- NAS-live behavior (ssh, compose, the weekly job) cannot be verified from the repo — NON-GOALS; carried from iteration 2 and not retried.
- design-system/ (493 text files) was not opened this iteration — scheduled for iteration 4 (maintainability, plan item 4); the README/changelog/benchmark/assets/references re-check is scheduled for iteration 5 (traceability, plan item 5).
- The sk-cli root's unqualified formula (feature-catalog.md:3) is currently true for all 10 leaves; it is recorded as a latent instance inside R3-P2-001, not as a separate finding.

## Confirmed-Clean Surfaces

- Root/leaf bijection: sk-code 16/16, sk-git 14/14, sk-cli 10/10, sk-nas 17/17 — every leaf linked from its root exactly once, no orphan leaves, no dead index rows.
- Required shape: all 57 catalog leaves carry `## 1. OVERVIEW`, `## 2. HOW IT WORKS`, `## 3. SOURCE FILES`, `## 4. SOURCE METADATA`, a 4-part version and >=3 trigger phrases; all 43 scenarios carry `## 1. OVERVIEW`, `## 2. SCENARIO CONTRACT`, `## 3. TEST EXECUTION`, `## 4. REFERENCES|SOURCE FILES`, `## 5. SOURCE METADATA`, a version and a root link. All four root catalogs have compliant frontmatter (title, description, trigger_phrases, last_updated, version 1.0.0.0) and no TOC/ANCHOR blocks.
- Link and tag truth: 354 catalog SOURCE FILES links, 157 playbook section-4 links, 169 SOURCE tags in catalog+playbook files, 163 SOURCE tags in sk-code checklists/templates — 0 missing files, 0 out-of-range lines.
- Prompt sync: SCENARIO CONTRACT prompt == TEST EXECUTION prompt == root-summary prompt across all 43 scenarios.
- Count and version claims: "ten fixed cases" is exactly 10 in `selfTestCases()` (check-citations.cjs:237-330); playbook root link counts match scenario counts exactly (14/12/9/8); Makefile citations true (Makefile:6-18).
- Scenario runnability (repo-checkable parts): HA-006 and HA-008 commands exist behind the documented gates; S2 helpers exist (tests/lib.sh:15,22); HR-005 step 1 scripts exist; leaf-to-scenario mentions match the playbook cross-reference indexes in both directions; `/holyarrs:doctor` composes only cataloged features and invokes only real subcommands.

## Ruled Out

- HA-007 mapped to the calendar-and-history index — consistent both sides: the leaf names HA-007 and the request "what failed last night" is a history question.
- HR-005 (build-and-test) mapped to the strings recipe — deliberate two-intent scenario; the strings-recipe leaf's "Try it: [HR-005]" explains that the second prompt routes to STRINGS.
- sk-git repository-settings-check.md:27 and skill-completeness-check.md:27 naming no scenario — both carry explicit "No scenario:" reasons, which is what the index claims; the fault is only the root surfaces' unqualified wording (R3-P2-001).
- NAS ATC table path `scripts/health-check.sh` — resolves from the package's own stated working directory; no repo-root `scripts/` exists and none is claimed.
- Description/OVERVIEW sentence repetition inside scenario files — matches the owning template's own scaffold (manual-testing-playbook-snippet-template.md §2 repeats the description formula in OVERVIEW).
- "Ten fixed cases" self-test count — exactly 10 cases in code (check-citations.cjs:237-330).
- `/holyarrs:doctor` without its own catalog entry — a composition of cataloged features (status, health, server list); commands/holyarrs/doctor.md invokes only real subcommands and main.go:93-131 lists no `doctor` subcommand, which the command file does not claim.

## Next Focus

- Dimension: maintainability
- Focus area: design-system/ (493 text files; list with `git ls-files design-system | grep -v -E "png|jpg|svelte"`) against its owning sk-doc standards — Known Context plan item 4, iteration 4.
- Reason: rotation per the five-iteration plan; the traceability plan-item-3 pass completed this iteration with one new P2 (R3-P2-001) and no new P0/P1.
- Rotation status: correctness done (iteration 1), security done (iteration 2), traceability item-3 pass done (iteration 3); remaining maintainability (iteration 4), then the traceability re-check of README/changelog/benchmark/assets/references (iteration 5, plan item 5).
- Blocked/productive carry-forward: scripted link/tag resolution scans plus claim-vs-code verification with file:line on both sides stayed productive — prefer them again; NAS-live questions stay blocked (running NAS out of scope) and must not be retried from the repo.
- Required evidence: file:line on both sides of every claim; quote the owning standard's rule for standards findings; group repeats of one fault as one finding.

## Verdict

Active findings after this iteration: P0=0, P1=2 (R1-P1-001, R2-P1-001 carried forward), P2=5 (R1-P2-001..003, R2-P2-001 carried forward, R3-P2-001 new). No active P0; an active P1 remains, so this iteration's verdict is CONDITIONAL. Mapping basis: the agent contract maps the verdict over findings active at this iteration, iterations 1-2 set CONDITIONAL on the same carried P1s, and the release verdict is recomputed from the findings registry, which shows the same two active P1s; the dispatch template's contrary generic line is recorded as an edge case above.

Review verdict: CONDITIONAL
