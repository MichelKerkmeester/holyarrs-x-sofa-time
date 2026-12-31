# Review Iteration 4

- Dispatcher: `/deep:review` (`.skilled/commands/deep/review.md`), LEAF agent `@deep-review` (`.skilled/agents/deep-review.md`; runtime copy read at `review/prompts/persona.md`)
- Iteration: 4 of 5 (JSONL-derived: 3 prior `type:"iteration"` records + 1 = 4; matches the dispatch value)
- Mode: review
- Dimension: maintainability
- Review target: the four skills (sk-code--holyarrs, sk-git--holyarrs, sk-cli--holyarrs, sk-holyarrs-nas) and design-system/ of the HolyArrs fork; this iteration samples design-system/ per layer
- Focus (strategy §12, Known Context plan item 4): design-system/ (490 tracked text files; `git ls-files design-system | grep -v -E "png|jpg|svelte"`) against its owning sk-doc standard (sk-create-readme) and the svelte/JSON source — a sample of each layer: root docs, guides, components, pages, scripts, tokens, preview, planned
- Doctrine: `.skilled/skills/sk-code/sk-code-review/references/review-core.md` loaded before severity calls; shared P0/P1/P2 definitions and the documentation-drift rule (§2) applied

## Dimension

Maintainability — pattern compliance, documentation quality, clarity, safe follow-on change cost — applied to the design-system/ documentation surface: hand-written prose against the owning sk-doc standard and against the code the prose describes. Findings carried in: P0=0, P1=2 (R1-P1-001, R2-P1-001), P2=5 (R1-P2-001..003, R2-P2-001, R3-P2-001). Dimension score for the plan-item-4 pass: two new P2s, every claim-vs-code check clean; covered surfaces listed under Confirmed-Clean Surfaces.

### How the operator review focus was addressed

Full alignment with the sk-doc standards AND truth against the code: the owning standard `.skilled/skills/sk-doc/sk-create-readme/SKILL.md` was loaded in full and every sampled design-system document was compared with it, with the rule quoted and file:line on both sides; every checkable claim (version, count, limit, command, flag, path) was verified against the code or JSON it describes by direct read. The validators (`design-system/scripts/check.mjs`, 9 steps; `design-system/scripts/check-readme-shape.mjs`, section plans per form, banned words, heading depth, bullet caps) pass and were mapped first, so findings target only what they do not see: claim truth vs code, hand-prose thinness, index omissions, leftover placeholders. Repeats of one fault are grouped as ONE finding listing every file it hits: R4-P2-002 groups two index files. Scripted sweeps cleared whole bug classes mechanically: all 54 documented `node design-system/scripts/*.mjs` commands (0 bad), the frontmatter `file:` claims of all 370 READMEs (0 missing), a code-span identifier truth sweep (0 misses), and a duplicate-sentence scan (1 candidate, ruled out). What the validators do not see is reported below: one leftover template placeholder (R4-P2-001) and two hand-written indexes that omit existing documents (R4-P2-002). No missing required section, no wrong-shaped template section, and no false command, path, flag, count or version claim was found.

## Files Reviewed

**Root documents** — design-system/README.md:3 (release pin 1.4.26), START.md:3 (pin; all `../app/...` links exist), DESIGN.md:100,105,113,124 (25 palette keys, data-controls wording, 93 icon names), planned.md:1 vs planned.json `"parts": []`.

**Guides** — guides/README.md:5,9-14 (index; findings R4-P2-001 and R4-P2-002), guides/themes.md (theme limits vs app/frontend/src/lib/accounts/themes/schema.json, enforced at theme-file.ts:74,87; AUTO_KEYS at theme-file.ts:386; FLAGS at theme-apply.ts:28), guides/keeping-it-true.md (all paths exist), guides/tokens.md, guides/controls.md:118 and guides/visual-language.md:23,123 (inbound-link checks).

**Components** — components/README.md:7-10 (layer list; finding R4-P2-002), components/atoms/button/README.md:67 hand prose verified line-by-line against Button.svelte (variants, sizes 44/36/32px, hover/disabled/busy/full states, `href && !disabled` anchor, aria-busy, focus ring, 767px phone wrap); the vendored Button.svelte is identical to app/frontend/src/lib/ui/Button.svelte; small-part READMEs (folder-seen, status-dot, ratings-strip) read to adjudicate the word-count heuristic.

**Pages** — pages/README.md:15 (subfolder, screenshots and code/ symlink layout claims true), pages/downloads/README.md:1 vs app/frontend/src/routes/downloads/+page.svelte:42-50,169,294-301,328,772,776 and app/frontend/src/routes/+layout.svelte:262 (limits, timings, breakpoints, query params, shell widths all true); i18n words files exist.

**Scripts** — scripts/README.md:11,21 (default-flag claims true: build-manifest.mjs:7 and component-pages.mjs:9 both default to --check); all 54 documented script commands and flags swept against the sources (0 bad); component-links.mjs:62 (--check/--apply/--older) and capture-screenshots.mjs (--apply) flags confirmed.

**Tokens, preview, states, assets** — tokens/README.md:11 (186 tokens / 362 declarations true vs tokens/tokens.json), app/frontend/src/lib/core/tokens.css:524,545 (data-controls presence and valued selectors), preview/README.md:1 vs preview/fixtures/atoms.ts:137-160 (5 state columns, 6 variant rows true), assets/icons.md (93 names true), pages screenshots/ (4 PNGs + README.md).

**Standards and validators (context evidence)** — .skilled/skills/sk-doc/sk-create-readme/SKILL.md:263 and its §4 step 5 / §5 rules; design-system/scripts/check.mjs; design-system/scripts/check-readme-shape.mjs:32-60.

## Findings - New

### P0 Findings

None.

### P1 Findings

None new. Carried active, unchanged and not re-adjudicated this iteration (no new evidence either way): R1-P1-001 (sk-cli--holyarrs/references/README.md index claims seven reference files, lists six, omits add-feature-commands.md) and R2-P1-001 (NAS leak check logs an affirmative ok on an empty home-IP lookup; sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh:71).

### P2 Findings

1. **Template placeholder left in a shipped document** -- design-system/guides/README.md:5 -- The guides index opens with "Later phases fill this folder." while the folder already holds 9 guide files and lines 9-14 list 6 of them. The owning standard forbids this outright: `.skilled/skills/sk-doc/sk-create-readme/SKILL.md:263` (NEVER list) "Leave template placeholders in the final document."
   Case: A reader opening design-system/guides/README.md is told the folder is unfilled, contradicting the list directly below it and the files on disk; the scaffold sentence survived from the template into the shipped document.
   Finding class: maintainability — documentation drift, descriptive (review-core.md §2); template hygiene against sk-create-readme SKILL.md:263.
   Scope proof: design-system/guides/README.md:5 (placeholder) vs :9-14 (the contradicting list) and the 9 guide .md files on disk; both sides inside the declared review target; the rule quoted at .skilled/skills/sk-doc/sk-create-readme/SKILL.md:263.
   Affected surface hints: ["design-system/guides/README.md:5 (scaffold sentence)", "consumers: any reader or routing step that treats the guides index as the folder's table of contents", "sk-create-readme template conformance"]
   Severity adjudication (compact skeptic/referee, run although P2 requires none): skeptic challenge — the sentence could be read as a forward-looking note rather than a placeholder; referee admission — the folder is already filled and the standard names this exact sentence shape as forbidden in final documents, so the drift is real but descriptive with no executable dependent: P2 per review-core.md §2, not P1. Upgrade trigger: if any step, gate or test ever reads this index sentence as a state claim, this becomes P1.

2. **Hand-written index inventories omit existing documents** -- design-system/guides/README.md:9-14 and design-system/components/README.md:7-10 -- One fault class in two files. The guides index "How-to guides" list names 6 guides but omits keeping-it-true.md, releases.md and tokens.md, although 9 guide files exist on disk and other documents call them guides (START.md:19, DESIGN.md:120, tokens/README.md:7). The components index "Layers" list names tokens/atoms/molecules/organisms but omits skeletons/, although the directory exists with 10 parts and the root design-system/README.md:14 names skeletons as a components layer. The owning standard requires current-state documentation (sk-create-readme SKILL.md §4 step 5) and complete inventories (§5, "Give every item in an inventory a description").
   Case: A reader navigating from design-system/guides/README.md cannot discover the token guide, the maintenance loop or the release steps from the index; a reader of design-system/components/README.md cannot reach the skeletons layer from the layer list, although both exist on disk and are referenced from other documents.
   Finding class: maintainability — documentation drift, descriptive/navigation (review-core.md §2); one grouped class-of-bug across two index files, reported as a single finding.
   Scope proof: design-system/guides/README.md:9-14 vs the 9 files in design-system/guides/; design-system/components/README.md:7-10 vs the skeletons/ directory and design-system/README.md:14; rules at .skilled/skills/sk-doc/sk-create-readme/SKILL.md §4 step 5 and §5; all inside the declared review target.
   Affected surface hints: ["design-system/guides/README.md:9-14 (How-to guides list)", "design-system/components/README.md:7-10 (Layers list)", "consumers: readers navigating from either index; any router that resolves guides or layers from these lists"]
   Severity adjudication (compact skeptic/referee, run although P2 requires none): skeptic challenge — the omitted documents are reachable from other pages (START.md, DESIGN.md, root README.md), so nothing is orphaned; referee admission — the indexes themselves present themselves as the folder's guide and layer inventories and are incomplete, which is descriptive navigation drift with no executable dependent: P2 per review-core.md §2, not P1. Upgrade trigger: if any routing rule or test consumes these lists as complete inventories, this becomes P1.

## Traceability Checks

| Protocol | Class | Status | Result |
|----------|-------|--------|--------|
| spec_code (core) | hard | pass | Every claim checked against code/JSON THIS iteration passed with file:line on both sides: release pin 1.4.26 (design-system/README.md:3, START.md:3 vs design-system/version.json:2 and repo VERSION), 186 tokens / 362 declarations (tokens/README.md:11 vs tokens/tokens.json), 93 icon names (DESIGN.md:124 vs assets/icons.md), 25 palette keys (DESIGN.md:100 vs app/frontend/src/lib/accounts/themes/schema.json /palette), theme limits maxBytes 8192 / minContrast 4.5 / id and name patterns (schema.json, enforced at theme-file.ts:74,87), AUTO_KEYS six keys (theme-file.ts:386 vs guides/themes.md), 19 FLAGS (theme-apply.ts:28 vs themes.md), data-controls wording (DESIGN.md:113-114 vs tokens.css:524 presence selector, :545 valued selectors, theme-apply.ts:123), downloads limits 100/5000/2000/5000, 400 ms, 10_000 ms, 768px/480px, ?open=/?slot= (pages/downloads/README.md vs +page.svelte:42-50,169,294-301,328,772,776), Button prose vs Button.svelte, preview fixture 5 columns / 6 rows (preview/README.md vs preview/fixtures/atoms.ts:137-160), planned.md vs planned.json. Evidence: design-system/version.json:2, app/frontend/src/lib/accounts/themes/schema.json:1, app/frontend/src/routes/downloads/+page.svelte:42 |
| checklist_evidence (core) | hard | notApplicable | No checklist surface exists in the design-system target (no checklist assets, no tick items); the protocol passed in iteration 1 against the skills' checklist assets and is recorded notApplicable here per the dispatch rule. |
| skill_agent (overlay) | advisory | pass | Frontmatter `file:` claims of all 370 design-system READMEs swept and resolve on disk (0 missing); the design-system/components.json manifest is validator-owned and consistent. Evidence: design-system/components.json:1 |
| agent_cross_runtime (overlay) | advisory | notApplicable | No agent definitions or runtime mirrors exist in the design-system target; covered in iterations 1 and 3. |
| feature_catalog_code (overlay) | advisory | notApplicable | No feature-catalog exists in the design-system target; covered in iterations 1 and 3. |
| playbook_capability (overlay) | advisory | notApplicable | No manual-testing playbook exists in the design-system target; covered in iterations 1 and 3. |

All six declared protocols are recorded above; none was left pending or deferred.

## Integration Evidence

Exact integration surfaces named and checked this iteration:
- `.skilled/skills/sk-doc/sk-create-readme/SKILL.md` — the owning standard for every design-system README; rules quoted at :263 (NEVER leave template placeholders in the final document), §4 step 5 (current-state documentation only) and §5 (give every item in an inventory a description).
- `design-system/scripts/check.mjs` (9 steps) and `design-system/scripts/check-readme-shape.mjs` (section plans per form at :32-60, banned words, heading depth, bullet caps) — the validators that already pass; mapped first so findings target only what they do not see.
- Code surfaces the documentation claims were verified against: `app/frontend/src/lib/accounts/themes/schema.json`, `app/frontend/src/lib/accounts/theme-file.ts:74,386`, `app/frontend/src/lib/accounts/theme-apply.ts:28,123`, `app/frontend/src/lib/accounts/theme.svelte.ts:61-63`, `app/frontend/src/routes/downloads/+page.svelte:42-50`, `app/frontend/src/routes/+layout.svelte:262`, `app/frontend/src/lib/core/tokens.css:524,545`, `design-system/preview/fixtures/atoms.ts:137-160`, `design-system/components/atoms/button/Button.svelte`.
- No command, workflow, MCP/code tool, caller agent, or runtime mirror influenced scope, routing, or findings this iteration.

## Edge Cases

- Verdict-mapping conflict (recorded per the non-interactive dispatch rule; not resolved by asking): the dispatch template's generic line maps the verdict over findings raised THIS iteration ("PASS if no P0 or P1 findings this iteration"), while the agent contract's Iteration Final-Line Contract and run precedent (iterations 1-3) map it over findings ACTIVE at this iteration. Two P1s carried from iterations 1-2 remain active, so the active-findings mapping forces CONDITIONAL. This iteration follows the active-findings mapping, exactly as iteration-003.md did; the conflict is recorded here, and the release verdict is recomputed from the findings registry either way.
- design-system file count: the dispatch says 493 text files; `git ls-files design-system | grep -v -E "png|jpg|svelte" | wc -l` returns 490. The three-file difference affects no finding; recorded as an ambiguity, not a finding (dispatch metadata is history, not a requirement).
- The raw word-count thinness heuristic produced 96 hits, all false positives on generated one-row tables; it was not converted into findings (see Ruled Out) and the heuristic itself is recorded as a failed approach in the strategy.
- The dispatch's REFUTATION PASS block was assessed as not applicable: this is an ordinary dimension iteration (maintainability is the last uncovered dimension per strategy §3/§6), not the bounded refutation pass a provisional PASS/CONDITIONAL gets before the verdict locks, so no `kind` field is set on the record.
- NAS-live surfaces (the running HolyArrs on the NAS) are out of scope per NON-GOALS; nothing this iteration depended on them.
- Gateway timestamp normalization: the canonical record was handed to the append gateway with timestamp 2026-12-31T05:26:03Z; the refreshed state-log projection carries the gateway-assigned 2026-12-31T05:26:41.238Z. A deep field-by-field comparison confirms every other field is semantically identical between delta line 1 and the projection record; the normalization is also recorded as a classification row in deltas/iter-004.jsonl.

## Confirmed-Clean Surfaces

- Release pin 1.4.26 true everywhere it is claimed (design-system/README.md:3, START.md:3 vs design-system/version.json:2, repo VERSION).
- Every quantitative claim sampled is true: 186 tokens / 362 declarations, 93 icon names, 25 palette keys, theme limits (8192 bytes, 4.5 contrast, id/name/author/version patterns, mustRead/readOn), AUTO_KEYS (6), FLAGS (19), downloads limits and timings, Button sizes and states, preview fixture 5 state columns / 6 variant rows.
- All 54 documented `node design-system/scripts/*.mjs` commands exist and every documented flag is present in its source (0 bad).
- All 370 README frontmatter `file:` claims resolve on disk; the code-span identifier truth sweep found 0 misses.
- START.md `../app/...` links and keeping-it-true.md paths all exist; the vendored Button.svelte is identical to the app source; planned.md matches planned.json `"parts": []`.
- The validators (check.mjs 9 steps, check-readme-shape.mjs) pass; no finding contradicts them — both findings live in surfaces they do not check (hand-written prose and index inventories).

## Ruled Out

- Word-count thinness heuristic (<12 words per section): 96 hits, all false positives — generated one-row tables for small parts (folder-seen Where-it-is-used 1 entry; status-dot Properties 1 prop `tone`; ratings-strip Properties 1 prop `scores`) whose content is complete and machine-checked by component-pages.mjs --check. Raw word counts are not thinness evidence on this surface. -- RULED OUT (iteration 4, 1 attempt)
- Duplicate sentence scripts/README.md:11 vs :21 ("With no flag the script behaves like `--check`."): both statements are true of two different scripts — build-manifest.mjs:7 and component-pages.mjs:9 header comments confirm both default to --check. Parallel true statements, not a duplication defect. -- RULED OUT (iteration 4, 1 attempt)
- "8192/4.5 not found in theme-file.ts": the values live in themes/schema.json (maxBytes/minContrast) and are enforced via the schema at theme-file.ts:74,87; guides/themes.md:28-29 itself says the schema holds the limits. Not a defect. -- RULED OUT (iteration 4, 1 attempt)
- Root README.md folder map not linking START.md/DESIGN.md/states//preview/: not orphaned — inbound links exist (guides/controls.md:118 and DESIGN.md:119 for START.md; guides/visual-language.md:23,123 for DESIGN.md; scripts/README.md:302,310,361 for preview/; many part READMEs for states/). The map is curated and makes no completeness claim. -- RULED OUT (iteration 4, 1 attempt)
- DESIGN.md data-controls "valueless square" reading: adjudicated true — tokens.css:524 `:root[data-controls]` presence selector plus :545+ `:root[data-controls='classic']` valued selectors, and theme-apply.ts:123 `el.dataset[k] = v`. Doc and code agree. -- RULED OUT (iteration 4, 1 attempt)

## Next Focus

- Dimension: traceability
- Focus area: README.md, changelog/, benchmark/, assets/ and references/ of all four skills (sk-code--holyarrs, sk-git--holyarrs, sk-cli--holyarrs, sk-holyarrs-nas) against sk-create-skill, sk-create-readme and sk-create-changelog, plus the core protocols that are still open — Known Context plan item 5, iteration 5 of 5.
- Reason: maintainability coverage completed this iteration (4/4 dimensions done); the five-iteration plan's last item is the traceability re-check of the summary surfaces.
- Rotation status: correctness done (iteration 1), security done (iteration 2), traceability plan-item-3 pass done (iteration 3), maintainability done (iteration 4); traceability returns for the closing plan-item-5 pass (iteration 5).
- Blocked/productive carry-forward: productive — claim-vs-code verification with file:line on both sides, scripted sweeps over whole file classes (commands, frontmatter file: claims, link resolution), index-vs-disk inventory comparison; blocked — raw word-count thinness heuristics on generated tables, NAS-live questions (out of scope, must not be retried from the repo).
- Required evidence: file:line on both sides of every claim; quote the owning sk-doc rule for every standards finding; group repeats of one fault as one finding.
- Recovery note: none.

## Verdict

Active findings after this iteration: P0=0, P1=2 (R1-P1-001, R2-P1-001 carried forward), P2=7 (R1-P2-001..003, R2-P2-001, R3-P2-001 carried forward, R4-P2-001 and R4-P2-002 new). No active P0; active P1s remain, so this iteration's verdict is CONDITIONAL. Mapping basis: the agent contract maps the verdict over findings active at this iteration, iterations 1-3 set CONDITIONAL on the same carried P1s, and the release verdict is recomputed from the findings registry, which shows the same two active P1s; the dispatch template's contrary generic line is recorded as an edge case above.

Review verdict: CONDITIONAL
