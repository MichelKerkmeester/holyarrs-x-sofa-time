# Review Iteration 2

- Dispatcher: `/deep:review` (`.skilled/commands/deep/review.md`), LEAF agent `@deep-review` (`.skilled/agents/deep-review.md`; runtime copy read at `review/prompts/persona.md`)
- Iteration: 2 of 5 (JSONL-derived: 1 prior `type:"iteration"` record + 1 = 2; matches the dispatch value)
- Mode: review
- Dimension: security
- Review target: the four skills (sk-code--holyarrs, sk-git--holyarrs, sk-cli--holyarrs, sk-holyarrs-nas) and design-system/ of the HolyArrs fork
- Focus (strategy §12, Known Context plan item 2): sk-holyarrs-nas and sk-git--holyarrs — references, scripts, assets: private-data handling, yes-gates on unsafe or irreversible steps, gates that let something through, VPN/kill-switch claims against code
- Doctrine: `.skilled/skills/sk-code/sk-code-review/references/review-core.md` loaded before severity calls; shared P0/P1/P2 definitions, reach calibration and the documentation-drift rule applied

## Dimension

Security — one dimension this iteration, per the rotation plan. Findings carried in: P0=0, P1=1 (R1-P1-001), P2=3.

### How the operator review focus was addressed

Every claim checked this iteration was verified with the owning rule quoted and file:line on both sides — the doc line and the script line — and repeats of one fault are grouped as ONE finding that lists every file it hits: R2-P1-001 groups three scripts plus six doc surfaces; R2-P2-001 groups the script regex, its catalog promise and its test. The validators (fork/check-skills.sh, design-system/scripts/check.mjs) pass and were not treated as coverage; everything below comes from direct reads, focused greps, and one read-only pipeline execution of a gate script against the real repository index.

## Files Reviewed

**sk-holyarrs-nas** — assets/nas-snapshot/vpn-check.sh (77 lines, whole; gluetun wait :32, leak step :69-77), assets/nas-snapshot/update.sh (84 lines, whole; pull loop :20-37, VPN check :58-66, fork image :47-48), assets/nas-snapshot/docker-compose.yml + README.md, scripts/health-check.sh (160 lines, whole; remote probe :89-90, VPN line :133-140), references/vpn-and-privacy.md, access.md, updates.md, automation.md, backups-and-restore.md, history-and-open-items.md, feature-catalog/vpn/vpn-kill-switch.md, port-forwarding-sync.md, wireguard-key-swap.md, feature-catalog/updates/weekly-update-job.md, fork-on-the-nas.md, feature-catalog/operations/health-check.md, manual-testing-playbook/safety/swap-vpn-key.md (SAFE-001), firewall-request.md (SAFE-002).

**sk-git--holyarrs** — scripts/lib.sh, mode.sh, preflight.sh, push-check.sh, check-ignored.sh, check-workflows.sh, check-text.sh, check-contribution.sh (389 lines, whole), check-repo-settings.sh, check-private.sh (1353 lines, focused ranges only: 1-120, 128-177, 680-810, 886-1265, 1265-1290); assets/private-patterns.tsv, private-allow.tsv, reviewed-secrets.tsv, ignore-probes.tsv, forbidden-paths.txt, fork-paths.txt, allowed-pictures.txt, fork-markers.txt, trailers.txt, workflows.tsv, upstream-rules.lock, repo-settings.md, ruleset-main-protection.json; SKILL.md, ROUTER.md, references/mode-fork.md, mode-contribute.md, recipes/push.md and the other recipes; all five publication-gates and both mode-and-preflight feature-catalog entries; all five safety playbook scenarios; tests/ (lib.sh, stand-in-session.sh, run-all.sh, test-*.sh).

**Context evidence outside the target** (read-only; cited only as inputs the reviewed scripts encounter, never as finding subjects): repo-root and nested .gitignore files (fork/holyarrs-cli/.gitignore:1 `dist/`), .git/info/exclude, .skilled/bin/git-sync.sh:92-96 (the SPECKIT_ALLOW_REMOTE_PUSH opt-in behind sk-git--holyarrs/references/recipes/push.md:21), fork/holyarrs-cli Go sources for claim checks.

## Findings - New

### P0 Findings

None.

### P1 Findings

1. **Leak comparison passes silently on an empty home-IP lookup and logs an affirmative ok without evidence** -- sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh:71 -- In all three NAS scripts the home-IP-vs-VPN-IP comparison is guarded so that an empty host lookup skips it, yet the script still logs an affirmative ok. vpn-check.sh guards the stop with `[ -n "$home_ip" ] && [ "$qb_ip" = "$home_ip" ]` (line 71) and then unconditionally logs `ok: qBittorrent ... public IP is the VPN's` (line 77): an empty home_ip, an empty qb_ip, or both still produce the ok line, and with qb_ip empty the line asserts a VPN IP that was never observed. update.sh has the same shape — `elif [ -n "$home_ip" ] && [ "$qb_ip" = "$home_ip" ]` (line 62) with the else-branch logging `ok, qBittorrent public IP is the VPN's, not the home IP` (line 66) — and aggravates it by looking up both IPs through ifconfig.co (lines 58-59) while references/access.md:105 prescribes `curl -s https://www.cloudflare.com/cdn-cgi/trace` and warns "Do not use ipinfo.io: it rate-limits and gave false failures", the same service class; `curl -s -m 20` has no retry and any non-`ip=` response parses to empty. health-check.sh falls through to `report "ok" ... "qBittorrent and HolyArrs leave via the VPN, not the home IP"` (line 140) whenever vpn_ip is non-empty and unequal, which includes home_ip empty (lines 133-137). The documented contract says the comparison always runs and decides: vpn-and-privacy.md:80-81 ("They must differ"; "`update.sh` and `vpn-check.sh` both stop qBittorrent if the two IPs are ever equal, and log `ALERT`"), vpn-kill-switch.md:30 ("Both scheduled scripts stop qBittorrent and log an alert if the two ever match, and the health check fails its VPN line the same way"), automation.md:55-56, updates.md:77, port-forwarding-sync.md:30 ("A healthy run logs an ok line with the port and the VPN IP"), and the SAFE-001 pass rule reads the outcome as proof (swap-vpn-key.md:33: "PASS if the key never shows and the VPN IP differs from the home IP").
   Case: The host's home-IP lookup is rate-limited or blocked and returns empty while qBittorrent's VPN-side lookup returns a real IP — no script compares anything, yet vpn-check.sh:77, update.sh:66 and health-check.sh:140 all log an affirmative ok and SAFE-001 passes on an unverified "differs"; the mirror case (VPN-side lookup empty, e.g. the VPN down) also logs ok at vpn-check.sh:77.
   Finding class: class-of-bug — one fault (leak comparison not fail-closed on an empty lookup, plus an ok line logged without evidence) repeated in three scripts and contradicted by six doc surfaces.
   Scope proof: every cited file is inside the declared review target (sk-holyarrs-nas); no file outside the target is implicated.
   Affected surface hints: ["sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh:69-77 (leak step)", "sk-holyarrs-nas/assets/nas-snapshot/update.sh:58-66 (VPN check)", "sk-holyarrs-nas/scripts/health-check.sh:133-140 (VPN line)", "sk-holyarrs-nas/references/vpn-and-privacy.md:80-81", "sk-holyarrs-nas/feature-catalog/vpn/vpn-kill-switch.md:30", "sk-holyarrs-nas/references/automation.md:55-56", "sk-holyarrs-nas/references/updates.md:77", "sk-holyarrs-nas/feature-catalog/vpn/port-forwarding-sync.md:30", "sk-holyarrs-nas/manual-testing-playbook/safety/swap-vpn-key.md:33 (SAFE-001 pass rule)", "sk-holyarrs-nas/references/access.md:105 (prescribed lookup service)"]

   ```json
   {
     "type": "claim_adjudication",
     "claim": "The home-IP leak comparison in vpn-check.sh, update.sh and health-check.sh silently passes when the host lookup returns empty, and vpn-check.sh logs an affirmative ok even when the VPN-side lookup is empty; the documented contract (stop + ALERT on equality, ok only when the IPs were compared and differ) is not implemented for the empty-lookup input class.",
     "evidenceRefs": ["sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh:69", "sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh:70", "sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh:71", "sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh:77", "sk-holyarrs-nas/assets/nas-snapshot/update.sh:58", "sk-holyarrs-nas/assets/nas-snapshot/update.sh:62", "sk-holyarrs-nas/assets/nas-snapshot/update.sh:66", "sk-holyarrs-nas/scripts/health-check.sh:133", "sk-holyarrs-nas/scripts/health-check.sh:137", "sk-holyarrs-nas/scripts/health-check.sh:140", "sk-holyarrs-nas/references/vpn-and-privacy.md:80", "sk-holyarrs-nas/references/vpn-and-privacy.md:81", "sk-holyarrs-nas/feature-catalog/vpn/vpn-kill-switch.md:30", "sk-holyarrs-nas/references/access.md:105", "sk-holyarrs-nas/references/automation.md:55", "sk-holyarrs-nas/manual-testing-playbook/safety/swap-vpn-key.md:33"],
     "counterevidenceSought": "Skeptic pass: (1) searched each script for a second comparison or a fail-closed branch on empty lookup — none exists; the ok log at vpn-check.sh:77 is unconditional after the guard at :71. (2) Checked whether the primary kill switch makes the false ok harmless — the gluetun firewall + network_mode: service:gluetun remain the primary control, so the fault is in the detection/alerting layer, capping severity at P1 rather than P0. (3) Checked whether an empty lookup is realistic — access.md:105 itself documents rate-limiting false failures from IP-echo services and update.sh:58-59 uses ifconfig.co, the same class; curl -s -m 20 has no retry and any non-ip= response parses to empty. (4) Checked the docs for a carve-out permitting an ok on empty lookup — vpn-and-privacy.md:80 calls an empty VPN answer safe, but vpn-check.sh:77 then asserts 'public IP is the VPN's', which the script cannot know; no doc permits an ok when the home lookup is empty. (5) Checked whether health-check.sh fails closed on both sides — it fails on empty vpn_ip (:135) but not on empty home_ip (:137-140).",
     "alternativeExplanation": "The scripts may intend 'empty home lookup = cannot compare = trust the kill switch', but then the ok line's wording ('public IP is the VPN's', 'not the home IP', 'leave via the VPN') asserts a verified fact that was never verified, and the SAFE-001 pass rule (swap-vpn-key.md:33) reads that ok as proof; either the comparison must fail closed on an empty lookup or the ok line must not claim a confirmed VPN IP.",
     "finalSeverity": "P1",
     "confidence": "high on the code logic (plain reading of the conditionals, verified by direct read of all three scripts); medium-high on reach (requires a lookup failure, which the project's own access.md:105 documents as having occurred with a sibling service)",
     "downgradeTrigger": "Drops to P2 if the operating environment is shown to guarantee the home-IP lookup never returns empty (for example a local resolver), leaving only doc-wording drift on the ok-line claims; rises toward P0 only if the gluetun kill switch itself is shown bypassable."
   }
   ```

   Self-check: compact skeptic/referee pass run for this gate-relevant P1 (no P0 candidate this iteration, so no full Hunter/Skeptic/Referee). The skeptic's challenges and the referee's admission are recorded inside the packet above (counterevidenceSought, alternativeExplanation); the referee admits the finding at P1, not P0, because the primary kill switch (gluetun firewall + `network_mode: service:gluetun`) is intact and this fault lives in the detection/alerting layer.

### P2 Findings

1. **check-ignored.sh tracked-file stop covers only top-level ignore files, narrower than its catalog entry** -- sk-git--holyarrs/scripts/check-ignored.sh:54 -- The tracked-file stop pipes `git check-ignore --no-index -v` output through `grep -E '^(specs|fork|sk-[a-z-]+)/\.gitignore:[0-9]+:[^!]'` (lines 53-54), which matches only the TOP-LEVEL .gitignore of those folders. Nested ignore files — fork/holyarrs-cli/.gitignore exists today with the rule `dist/` (line 1) — and the repo-root .gitignore produce check-ignore source paths (`fork/holyarrs-cli/.gitignore:1:dist/`, `.gitignore:...`) that the regex never matches, so a tracked file matching one of those rules does not stop the check. The catalog entry promises more: "It also stops when a tracked file matches a rule of our own ignore files in `specs/`, `fork/` or a `sk-*/` folder" (feature-catalog/publication-gates/ignore-check-before-publication.md:25), which reads as any ignore file inside those folders. Verified latent today: running the script's own pipeline over all tracked files yields 30 matches, all negations except one machine-global ignore (~/.gitignore_global:12, opencode.json) that is not a repo ignore file — no tracked file currently matches any repo ignore rule, so no input in the gap class exists yet. tests/test-check-ignored.sh exercises only the top-level case (specs/notes.out via specs/.gitignore).
   Case: A file is force-added under a nested ignore rule, e.g. `git add -f fork/holyarrs-cli/dist/bundle.js` (rule `dist/` in fork/holyarrs-cli/.gitignore:1): check-ignore -v reports `fork/holyarrs-cli/.gitignore:1:dist/`, the grep at check-ignored.sh:54 does not match it, and the publication gate prints OK where ignore-check-before-publication.md:25 promises a stop.
   Finding class: instance-only (latent gap; no current input) with a doc-contract wording component; rated P2 by reach calibration, with the doc sentence able to support P1 if read as promising nested coverage.
   Scope proof: the defect sits in check-ignored.sh:53-54 and its catalog promise at ignore-check-before-publication.md:25, both inside the declared target; fork/holyarrs-cli/.gitignore:1 and the repo-root .gitignore are cited only as context inputs the script encounters when run on this repository.
   Affected surface hints: ["sk-git--holyarrs/scripts/check-ignored.sh:53-54", "sk-git--holyarrs/feature-catalog/publication-gates/ignore-check-before-publication.md:25", "sk-git--holyarrs/tests/test-check-ignored.sh (top-level case only)", "fork/holyarrs-cli/.gitignore:1 (context input, outside target)"]
   Upgrade trigger: becomes P1 if a tracked file matching a nested or root ignore rule is ever force-added, or if the catalog sentence is ruled to promise nested coverage (a guard promise failing for an in-contract input).

## Traceability Checks

| Protocol | Status | Gate | Evidence | Summary |
|----------|--------|------|----------|---------|
| spec_code | partial | hard | sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh:71,77; sk-holyarrs-nas/references/vpn-and-privacy.md:80-81; sk-git--holyarrs/scripts/check-ignored.sh:54; sk-git--holyarrs/feature-catalog/publication-gates/ignore-check-before-publication.md:25; sk-git--holyarrs/scripts/check-private.sh:1284-1285 | Most documented claims match the code exactly (exit codes, workflow count, gate behavior, backup contents, fail-closed fingerprint step); two contradiction clusters found (R2-P1-001, R2-P2-001) |

Protocols not run this iteration are omitted per the dispatch rule (not recorded as pending or deferred): checklist_evidence, skill_agent, agent_cross_runtime; feature_catalog_code and playbook_capability are scheduled for iteration 3.

## Integration Evidence

- sk-git--holyarrs/references/recipes/push.md:21 names the SPECKIT_ALLOW_REMOTE_PUSH opt-in for remote pushes; the opt-in is implemented in the machine hook .skilled/bin/git-sync.sh:92-96 (read as context evidence outside the review target; the claim inside the target is true).
- The append gateway .skilled/skills/system-deep-loop/runtime/scripts/append-mode-event.cjs is the state-recording surface this iteration writes through (OUTPUT CONTRACT item 2). No other command, workflow, skill, MCP/code tool, caller agent or runtime mirror influenced scope, routing or findings this iteration.

## Edge Cases

1. Iteration number: JSONL-derived (1 prior `type:"iteration"` record + 1 = 2) matches the dispatch value; no mismatch to report.
2. private-allow.tsv holds 30 `fork/sk-...` paths (of 82 distinct paths) that do not exist in this repo layout; both `fork/sk-...` and root `sk-...` variants exist for the same files. Judged deliberate dual-layout coverage; a dead allow entry can only fail to free a finding, never free one wrongly, so no security hole. Recorded under Ruled Out.
3. Weekly-update pull of the fork's holyarrs service: update.sh:36 pulls every service `compose config --services` lists, while update.sh:47 documents that the fork's compose service says `pull_policy: never`. Whether an explicit `compose pull` honors that on the live NAS is not provable from the repo (the running NAS is a NON-GOAL). Worst case is bounded by update.sh:28 (three failed tries, then "ERROR not updated this week, it keeps its current version") and by the fork image not being on a public registry. Carried as an open edge case, not a finding; a future iteration with NAS access or the live compose file could close it.
4. Scope note: to test check-ignored.sh's tracked-file stop against real inputs, this iteration ran the script's own read-only pipeline (`git ls-files -z | tr '\0' '\n' | git check-ignore --no-index -v --stdin`) over the repository index and read the repository's ignore files and .skilled/bin/git-sync.sh, all outside the four skills. These served only as context evidence for findings whose defects sit inside the target; no finding is raised against any file outside the target, and nothing outside the review packet was written. No scope violation occurred.
5. check-text.sh seal/verify uses macOS-only `shasum` where check-private.sh handles both shasum and sha256sum: portability note only; the target machine is macOS. Not a finding.
6. Contradiction check on the empty-VPN-answer doc line: vpn-and-privacy.md:80 calls an empty VPN answer safe ("nothing can leave"), which matches health-check.sh:135-136 (FAIL, "nothing can leak") and update.sh:60-61, but not vpn-check.sh:77, which logs an affirmative ok in that case — that contradiction is part of R2-P1-001, not a separate finding.

## Confirmed-Clean Surfaces

- check-private.sh's fingerprint step is fail-closed: a waiting line whose sha256 fingerprint is not in the allow list is appended to findings (check-private.sh:1284-1285); allow entries key on rule+path+exact text or fingerprint, and the private word list lives outside the repo at `${HOLYARRS_PRIVATE_WORDS:-$HOME/.config/holyarrs-git/private-words.txt}`, consistent with "never open the private word list". SKIPPED machine-name lines exist (check-private.sh:308,313,321).
- check-contribution.sh implements all 8 documented contribute-mode rules fail-closed (389 lines read whole); check-text.sh matches mode-contribute.md §4-5; check-repo-settings.sh exit codes match its doc (DIFF→1, OK→0, STOP→2, BY HAND); check-workflows.sh --live pagination fails closed; 11 workflow files = 11 workflows.tsv rows (verified by count).
- mode.sh, preflight.sh, push-check.sh match their catalog entries; push-check.sh's signature fallback (N/E → gpgsig header grep) is documented design; all five sk-git safety playbook scenarios have concrete, runnable pass rules on stand-ins.
- sk-holyarrs-nas references/backups-and-restore.md matches update.sh (root 600, newest 8, holds holyarrs.key + the qbittorrent folder); references/history-and-open-items.md clean; health-check.sh's remote probe uses umask 077 for its temp files.
- check-ignored.sh's tracked-file pipeline today: 30 matches over all tracked files, all negations except one machine-global ignore — no tracked file currently matches any repo ignore rule (the latent breadth gap is R2-P2-001).
- The primary VPN kill switch (gluetun firewall + `network_mode: service:gluetun` in the snapshot compose) is intact; R2-P1-001 sits in the detection/alerting layer, which is why it is P1 and not P0.

## Ruled Out

- private-allow.tsv `fork/sk-...` entries missing in this repo layout: deliberate dual-layout coverage; dead entries free nothing (iteration 2).
- vpn-check.sh exit 0 on unhealthy gluetun (vpn-check.sh:32): matches automation.md:51 verbatim ("it logs that and exits 0. The kill switch keeps everything cut off"); doc and code agree (iteration 2).
- Snapshot docker-compose.yml showing `holyarrs/holyarrs:latest` with no pull_policy: consistent with the updates.md §3/§7 split (normal HolyArrs vs fork setup); update.sh:47 documents `pull_policy: never` for the fork service (iteration 2).
- check-text.sh macOS-only `shasum`: the target machine is macOS; portability note only (iteration 2).
- check-contribution.sh shared-commit range `basetag..sofa-time` vs "reachable from sofa-time": theoretical gap only for histories where commits below the tag are not below upstream/main; no realistic input (iteration 2).
- Weekly-update pull of the fork service (update.sh:36 vs :47): worst case bounded (update.sh:28 keeps the current version; fork image not public); reach not provable from the repo — kept as an edge case and not re-entered (iteration 2).

## Next Focus

- Dimension: traceability
- Focus area: feature-catalog/ and manual-testing-playbook/ of all four skills against sk-create-feature-catalog and sk-create-manual-testing-playbook, their templates and the code (Known Context plan item 3): features without a catalog entry, scenarios without a real pass test, catalog claims against code.
- Reason: rotation per the five-iteration plan; security (plan item 2) completed this iteration with one new P1 (R2-P1-001) and one new P2 (R2-P2-001).
- Rotation status: correctness done (iteration 1), security done (iteration 2); remaining traceability, maintainability, then traceability again (plan items 3-5).
- Blocked/productive carry-forward: claim-vs-code verification with file:line on both sides stays productive; read-only pipeline execution against real repo inputs worked well for gate scripts — prefer it for iteration 3's scenario-runnability checks. The NAS pull-behavior question stays blocked (running NAS out of scope) and must not be retried from the repo.
- Required evidence: file:line on both sides of every claim; quote the owning standard's rule for standards findings; group repeats of one fault as one finding.

## Verdict

Active findings after this iteration: P0=0, P1=2 (R1-P1-001 carried forward, R2-P1-001 new), P2=4 (R1-P2-001..003 carried forward, R2-P2-001 new). No active P0; an active P1 remains, so this iteration's verdict is CONDITIONAL.

Review verdict: CONDITIONAL