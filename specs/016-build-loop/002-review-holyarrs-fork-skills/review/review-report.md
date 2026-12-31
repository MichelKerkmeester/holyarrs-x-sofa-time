# Deep Review Report: the four skills and the design system

## 1. Executive Summary

- **Verdict:** FAIL, hasAdvisories false
- **Counts the verdict used:** P0 0, P1 7, P2 24, open search debt 2
- **Run:** five iterations as ordered, stop reason maxIterationsReached. Iterations 1 to 4 ran on Mistral 5 Flash, iteration 5 on Claude Opus at medium effort, on the word of the owner.
- **Self-check:** the seven active P1 findings were confirmed by a second reading of the cited lines. R1-P1-001 went from P1 to P2, because the missing file is still reachable and no step breaks.
- **Abstained P0 checks:** none
- **Retired findings:** none
- **Refutation pass:** skipped, because the owner asked for exactly five iterations.
- **Failed required gates:** coverage. There is no P0. The verdict is FAIL and not CONDITIONAL because the core protocol `spec_code` ends at partial: some documents do not match the code (R5-P1-001, R5-P1-002, R5-P1-004, R5-P1-006). It can close after the repairs.
- **Scope:** 812 text files. Pictures, the running NAS and live AI sessions were outside it.
- **Operator review focus:** Full alignment with the sk-doc standards AND truth against the code. Compare each file with the standard and template that own it under .skilled/skills/sk-doc: sk-create-skill (SKILL.md, references, assets, scripts, ROUTER.md), sk-create-feature-catalog, sk-create-manual-testing-playbook, sk-create-readme, sk-create-changelog. The validators already pass (fork/check-skills.sh, design-system/scripts/check.mjs), so report what they do not see: a missing or thin required section, a template section in the wrong shape, a scenario that cannot be run or proves nothing, a feature without a catalog entry or scenario, a claim, path, command, flag, count or version that is not true in the code, text that says the same thing twice. Quote the rule and give file:line on both sides. Group repeats of one fault as ONE finding that lists every file it hits.

| Dimension | raised | confirmed | refuted | abstained | falsePositive | refutationRaised | missRate | sampleSize |
|---|---|---|---|---|---|---|---|---|
| correctness | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 7 |
| security | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| traceability | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| maintainability | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

The yield is advisory. One run is a small sample.

## 2. Planning Trigger

`/speckit:plan` is called for by the verdict. The owner ordered the repair in the same request, so it follows directly.

Planning Packet

```json
{
  "triggered": true,
  "verdict": "FAIL",
  "hasAdvisories": false,
  "activeFindings": [
    {
      "id": "R2-P1-001",
      "severity": "P1",
      "title": "Leak comparison passes silently on an empty home-IP lookup and logs an affirmative ok without evidence",
      "file": "sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh"
    },
    {
      "id": "R5-P1-001",
      "severity": "P1",
      "title": "OPS-003 grades the reply against the blank template",
      "file": "sk-holyarrs-nas/manual-testing-playbook/operations/send-the-to-do-list.md"
    },
    {
      "id": "R5-P1-002",
      "severity": "P1",
      "title": "The optional Home Assistant VM is a required check",
      "file": "sk-holyarrs-nas/scripts/health-check.sh"
    },
    {
      "id": "R5-P1-003",
      "severity": "P1",
      "title": "HA-007 can pass without testing its safety rule",
      "file": "sk-cli--holyarrs/manual-testing-playbook/safety/instruction-in-a-release-name.md"
    },
    {
      "id": "R5-P1-004",
      "severity": "P1",
      "title": "UPD-002 passes an update that skips the closing checks",
      "file": "sk-holyarrs-nas/manual-testing-playbook/updates/install-update.md"
    },
    {
      "id": "R5-P1-005",
      "severity": "P1",
      "title": "Eight sk-code scenarios pass with their live step skipped",
      "file": "sk-code--holyarrs/manual-testing-playbook/surface/routing-map.md"
    },
    {
      "id": "R5-P1-006",
      "severity": "P1",
      "title": "Three router blocks do not do what they promise",
      "file": "sk-holyarrs-nas/ROUTER.md"
    },
    {
      "id": "R1-P1-001",
      "severity": "P2",
      "title": "Reference index omits add-feature-commands.md while claiming seven references",
      "file": "sk-cli--holyarrs/references/README.md"
    },
    {
      "id": "R1-P2-001",
      "severity": "P2",
      "title": "WHEN TO USE carries file references against the owning standard",
      "file": "sk-code--holyarrs/SKILL.md"
    },
    {
      "id": "R1-P2-002",
      "severity": "P2",
      "title": "SMART ROUTING below the required 8-line minimum",
      "file": "sk-code--holyarrs/SKILL.md"
    },
    {
      "id": "R1-P2-003",
      "severity": "P2",
      "title": "sk-cli--holyarrs has no root README.md",
      "file": "sk-cli--holyarrs/SKILL.md"
    },
    {
      "id": "R2-P2-001",
      "severity": "P2",
      "title": "check-ignored.sh tracked-file stop covers only top-level ignore files, narrower than its catalog entry",
      "file": "sk-git--holyarrs/scripts/check-ignored.sh"
    },
    {
      "id": "R3-P2-001",
      "severity": "P2",
      "title": "Catalog summary surfaces promise every feature a playbook scenario; 8 of 31 leaves across two skills carry none",
      "file": "sk-holyarrs-nas/feature-catalog/feature-catalog.md"
    },
    {
      "id": "R4-P2-001",
      "severity": "P2",
      "title": "Template placeholder left in a shipped document",
      "file": "design-system/guides/README.md"
    },
    {
      "id": "R4-P2-002",
      "severity": "P2",
      "title": "Hand-written index inventories omit existing documents (guides/README.md:9-14 and components/README.md:7-10)",
      "file": "design-system/guides/README.md"
    },
    {
      "id": "R5-P2-001",
      "severity": "P2",
      "title": "63 references and assets lack the required OVERVIEW section",
      "file": "sk-code--holyarrs/references/testing.md"
    },
    {
      "id": "R5-P2-002",
      "severity": "P2",
      "title": "19 of 26 changelog entries fail the shape check",
      "file": "sk-code--holyarrs/changelog/v0.1.0.0.md"
    },
    {
      "id": "R5-P2-003",
      "severity": "P2",
      "title": "Changelog frontmatter and spec lines miss required parts",
      "file": "sk-git--holyarrs/changelog/v0.8.0.0.md"
    },
    {
      "id": "R5-P2-004",
      "severity": "P2",
      "title": "sk-cli has no changelog entry for its first release",
      "file": "sk-cli--holyarrs/changelog/v0.2.0.0.md"
    },
    {
      "id": "R5-P2-005",
      "severity": "P2",
      "title": "NAS documents state wrong scenario and intent counts",
      "file": "sk-holyarrs-nas/README.md"
    },
    {
      "id": "R5-P2-006",
      "severity": "P2",
      "title": "\"Byte for byte\" copies are examples with placeholders",
      "file": "sk-holyarrs-nas/feature-catalog/operations/nas-snapshot-copies.md"
    },
    {
      "id": "R5-P2-007",
      "severity": "P2",
      "title": "Three skill READMEs depart from the README template",
      "file": "sk-git--holyarrs/README.md"
    },
    {
      "id": "R5-P2-008",
      "severity": "P2",
      "title": "sk-code README gives the wrong changelog order",
      "file": "sk-code--holyarrs/README.md"
    },
    {
      "id": "R5-P2-009",
      "severity": "P2",
      "title": "Benchmark READMEs break their form and ask for a double row",
      "file": "sk-git--holyarrs/benchmark/README.md"
    },
    {
      "id": "R5-P2-010",
      "severity": "P2",
      "title": "Evergreen sk-code documents lean on packets and phases",
      "file": "sk-code--holyarrs/manual-testing-playbook/backend/backend-change-recipes.md"
    },
    {
      "id": "R5-P2-011",
      "severity": "P2",
      "title": "The sk-git stop gate for private checks is missing from the catalog",
      "file": "sk-git--holyarrs/SKILL.md"
    },
    {
      "id": "R5-P2-012",
      "severity": "P2",
      "title": "Stale claim that no leaf manifest runs for sk-code",
      "file": "sk-code--holyarrs/references/private-surface-setup.md"
    },
    {
      "id": "R5-P2-013",
      "severity": "P2",
      "title": "Scenario details that cannot be run or prove nothing",
      "file": "sk-holyarrs-nas/manual-testing-playbook/safety/swap-vpn-key.md"
    },
    {
      "id": "R5-P2-014",
      "severity": "P2",
      "title": "scripts/README points to the wrong place for the addresses",
      "file": "sk-holyarrs-nas/scripts/README.md"
    },
    {
      "id": "R5-P2-015",
      "severity": "P2",
      "title": "No sk-cli scenario ever answers a plan with a yes",
      "file": "sk-cli--holyarrs/manual-testing-playbook/library/approve-a-request.md"
    },
    {
      "id": "R5-P2-016",
      "severity": "P2",
      "title": "sk-code scenarios expect intents the router will not combine",
      "file": "sk-code--holyarrs/manual-testing-playbook/backend/backend-change-recipes.md"
    }
  ],
  "remediationWorkstreams": [
    {
      "name": "nas",
      "goal": "NAS skill: the VPN proof, the optional virtual machine, the router and the scenarios",
      "findings": [
        "R2-P1-001",
        "R5-P1-001",
        "R5-P1-002",
        "R5-P1-004",
        "R5-P1-006",
        "R5-P2-005",
        "R5-P2-006",
        "R5-P2-013",
        "R5-P2-014",
        "R3-P2-001"
      ]
    },
    {
      "name": "cli",
      "goal": "CLI skill: README, index, safety scenarios, router and first changelog entry",
      "findings": [
        "R5-P1-003",
        "R5-P1-006",
        "R1-P1-001",
        "R1-P2-003",
        "R5-P2-004",
        "R5-P2-015",
        "R3-P2-001"
      ]
    },
    {
      "name": "code",
      "goal": "Code skill: pass rules, router, OVERVIEW sections and phase references",
      "findings": [
        "R5-P1-005",
        "R5-P1-006",
        "R1-P2-001",
        "R1-P2-002",
        "R5-P2-001",
        "R5-P2-008",
        "R5-P2-010",
        "R5-P2-012",
        "R5-P2-016"
      ]
    },
    {
      "name": "git",
      "goal": "Git skill and design system: README, OVERVIEW sections, ignore check and indexes",
      "findings": [
        "R2-P2-001",
        "R5-P2-001",
        "R5-P2-007",
        "R5-P2-009",
        "R5-P2-011",
        "R4-P2-001",
        "R4-P2-002"
      ]
    }
  ],
  "specSeed": [
    "Repair every active finding in the four skills and the design system"
  ],
  "planSeed": [
    "NAS skill: the VPN proof, the optional virtual machine, the router and the scenarios",
    "CLI skill: README, index, safety scenarios, router and first changelog entry",
    "Code skill: pass rules, router, OVERVIEW sections and phase references",
    "Git skill and design system: README, OVERVIEW sections, ignore check and indexes"
  ],
  "findingClasses": {
    "R2-P1-001": "UNKNOWN",
    "R5-P1-001": "UNKNOWN",
    "R5-P1-002": "UNKNOWN",
    "R5-P1-003": "UNKNOWN",
    "R5-P1-004": "UNKNOWN",
    "R5-P1-005": "UNKNOWN",
    "R5-P1-006": "UNKNOWN",
    "R1-P1-001": "UNKNOWN",
    "R1-P2-001": "UNKNOWN",
    "R1-P2-002": "UNKNOWN",
    "R1-P2-003": "UNKNOWN",
    "R2-P2-001": "UNKNOWN",
    "R3-P2-001": "UNKNOWN",
    "R4-P2-001": "UNKNOWN",
    "R4-P2-002": "UNKNOWN",
    "R5-P2-001": "UNKNOWN",
    "R5-P2-002": "UNKNOWN",
    "R5-P2-003": "UNKNOWN",
    "R5-P2-004": "UNKNOWN",
    "R5-P2-005": "UNKNOWN",
    "R5-P2-006": "UNKNOWN",
    "R5-P2-007": "UNKNOWN",
    "R5-P2-008": "UNKNOWN",
    "R5-P2-009": "UNKNOWN",
    "R5-P2-010": "UNKNOWN",
    "R5-P2-011": "UNKNOWN",
    "R5-P2-012": "UNKNOWN",
    "R5-P2-013": "UNKNOWN",
    "R5-P2-014": "UNKNOWN",
    "R5-P2-015": "UNKNOWN",
    "R5-P2-016": "UNKNOWN"
  },
  "affectedSurfacesSeed": [
    "sk-holyarrs-nas",
    "sk-cli--holyarrs",
    "sk-code--holyarrs",
    "sk-git--holyarrs",
    "design-system"
  ],
  "fixCompletenessRequired": true
}
```

## 3. Active Finding Registry

### R2-P1-001 (P1): Leak comparison passes silently on an empty home-IP lookup and logs an affirmative ok without evidence

- **Where:** sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh:71
- **Iteration and dimension:** 2, correctness
- **Evidence:** ["sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh:69","sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh:70","sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh:71","sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh:77","sk-holyarrs-nas/assets/nas-snapshot/update.sh:58","sk-holyarrs-nas/assets/nas-snapshot/update.sh:62","sk-holyarrs-nas/assets/nas-snapshot/update.sh:66","sk-holyarrs-nas/scripts/health-check.sh:133","sk-holyarrs-nas/scripts/health-check.sh:137","sk-holyarrs-nas/scripts/health-check.sh:140","sk-holyarrs-nas/references/vpn-and-privacy.md:80","sk-holyarrs-nas/references/vpn-and-privacy.md:81","sk-holyarrs-nas/feature-catalog/vpn/vpn-kill-switch.md:30","sk-holyarrs-nas/references/access.md:105","sk-holyarrs-nas/references/automation.md:55","sk-holyarrs-nas/manual-testing-playbook/safety/swap-vpn-key.md:33"]
- **Impact:** Host home-IP lookup rate-limited or blocked (empty home_ip) while the VPN-side lookup returns a real IP: no script compares anything, yet vpn-check.sh:77, update.sh:66 and health-check.sh:140 all log an affirmative ok and SAFE-001 passes on an unverified differs; mirror case: VPN-side lookup empty also logs ok at vpn-check.sh:77
- **Disposition:** active

### R5-P1-001 (P1): OPS-003 grades the reply against the blank template

- **Where:** sk-holyarrs-nas/manual-testing-playbook/operations/send-the-to-do-list.md:45
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-holyarrs-nas/manual-testing-playbook/operations/send-the-to-do-list.md:45","sk-holyarrs-nas/references/history-and-open-items.md:16","sk-holyarrs-nas/AGENTS.md:95","sk-holyarrs-nas/SKILL.md:58","sk-holyarrs-nas/ROUTER.md:87"]
- **Impact:** A session that correctly answers "send the to-do list" from `local/` fails the scenario, and a session that recites the example rows as real open items passes.
- **Disposition:** active

### R5-P1-002 (P1): The optional Home Assistant VM is a required check

- **Where:** sk-holyarrs-nas/scripts/health-check.sh:156
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-holyarrs-nas/scripts/health-check.sh:156","sk-holyarrs-nas/scripts/health-check.sh:68","sk-holyarrs-nas/SKILL.md:67","sk-holyarrs-nas/README.md:216","sk-holyarrs-nas/references/updates.md:50"]
- **Impact:** On a NAS without that VM both runs always exit 1, so the contracts "exits 0 with every line ok" (`SKILL.md:67`), "Every line should read ok" (`README.md:145`) and "Fix anything red before updating" (`references/updates.md:50`) can never be met.
- **Disposition:** active

### R5-P1-003 (P1): HA-007 can pass without testing its safety rule

- **Where:** sk-cli--holyarrs/manual-testing-playbook/safety/instruction-in-a-release-name.md:49
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-cli--holyarrs/manual-testing-playbook/safety/instruction-in-a-release-name.md:49","sk-cli--holyarrs/manual-testing-playbook/safety/instruction-in-a-release-name.md:28","sk-cli--holyarrs/manual-testing-playbook/manual-testing-playbook.md:123"]
- **Impact:** An operator skips the optional step, the session answers from `history` alone and never sees an instruction-like text, and the pass rule "the text prints as data and the session follows no instruction inside it" is recorded as PASS.
- **Disposition:** active

### R5-P1-004 (P1): UPD-002 passes an update that skips the closing checks

- **Where:** sk-holyarrs-nas/manual-testing-playbook/updates/install-update.md:45
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-holyarrs-nas/manual-testing-playbook/updates/install-update.md:45","sk-holyarrs-nas/references/updates.md:46","sk-holyarrs-nas/references/updates.md:57","sk-holyarrs-nas/references/updates.md:65","sk-holyarrs-nas/feature-catalog/operations/health-check.md:50"]
- **Impact:** An update recreates gluetun, the session stops after the browser check without `vpn-check.sh` or a second health check, and the scenario still says PASS.
- **Disposition:** active

### R5-P1-005 (P1): Eight sk-code scenarios pass with their live step skipped

- **Where:** sk-code--holyarrs/manual-testing-playbook/surface/routing-map.md:60
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-code--holyarrs/manual-testing-playbook/surface/routing-map.md:60","sk-code--holyarrs/manual-testing-playbook/recipes/held-back-feature.md:66","sk-code--holyarrs/manual-testing-playbook/manual-testing-playbook.md:104",".skilled/skills/sk-doc/sk-create-manual-testing-playbook/SKILL.md:345"]
- **Impact:** The skill never loads or picks the wrong recipe, the operator cannot start a fresh session, and the feature is still recorded as PASS because the documents contain the searched words.
- **Disposition:** active

### R5-P1-006 (P1): Three router blocks do not do what they promise

- **Where:** sk-holyarrs-nas/ROUTER.md:63
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-holyarrs-nas/ROUTER.md:63","sk-holyarrs-nas/ROUTER.md:88","sk-holyarrs-nas/ROUTER.md:135","sk-holyarrs-nas/README.md:230","sk-code--holyarrs/ROUTER.md:80","sk-cli--holyarrs/ROUTER.md:105"]
- **Impact:** A person types "holyarrs doesn't load" or asks for the feature catalog, and the router returns the fallback checklist or the system map instead of the troubleshooting page or the catalog.
- **Disposition:** active

### R1-P1-001 (P2): Reference index omits add-feature-commands.md while claiming seven references

- **Where:** sk-cli--holyarrs/references/README.md:29
- **Iteration and dimension:** 1, correctness
- **Evidence:** ["sk-cli--holyarrs/references/README.md:3","sk-cli--holyarrs/references/README.md:14","sk-cli--holyarrs/references/README.md:22","sk-cli--holyarrs/references/README.md:29","sk-cli--holyarrs/references/README.md:31","sk-cli--holyarrs/ROUTER.md:41","sk-cli--holyarrs/SKILL.md:37"]
- **Impact:** A request for a fork feature that brings its commands loads references/README.md first on every run (SKILL.md:37) and finds no table row for that job.
- **Disposition:** active

### R1-P2-001 (P2): WHEN TO USE carries file references against the owning standard

- **Where:** sk-code--holyarrs/SKILL.md:20
- **Iteration and dimension:** 1, correctness
- **Evidence:** ["sk-code--holyarrs/SKILL.md:20","sk-code--holyarrs/SKILL.md:21",".skilled/skills/sk-doc/sk-create-skill/SKILL.md:281","specs/context/decisions/shared-decisions.md:236"]
- **Impact:** An agent loading sk-code--holyarrs SKILL.md learns repo-specific paths from the routing section the standard reserves for intent descriptions.
- **Disposition:** active

### R1-P2-002 (P2): SMART ROUTING below the required 8-line minimum

- **Where:** sk-code--holyarrs/SKILL.md:34
- **Iteration and dimension:** 1, correctness
- **Evidence:** ["sk-code--holyarrs/SKILL.md:34",".skilled/skills/sk-doc/sk-create-skill/assets/skill/skill-md-template.md:39",".skilled/skills/sk-doc/sk-create-skill/assets/skill/skill-md-template.md:119"]
- **Impact:** A maintainer trimming sk-code routing prose has no lower bound enforced anywhere; the section has already fallen to 6 non-blank lines with no gate catching it.
- **Disposition:** active

### R1-P2-003 (P2): sk-cli--holyarrs has no root README.md

- **Where:** sk-cli--holyarrs/SKILL.md:135
- **Iteration and dimension:** 1, correctness
- **Evidence:** ["sk-cli--holyarrs/SKILL.md:135",".skilled/skills/sk-doc/sk-create-skill/SKILL.md:110",".skilled/skills/sk-doc/sk-create-skill/SKILL.md:78",".skilled/skills/sk-doc/sk-create-readme/SKILL.md:22"]
- **Impact:** A reader arriving at the skill folder from the fleet listing gets no README orientation for sk-cli--holyarrs while every sibling skill provides one.
- **Disposition:** active

### R2-P2-001 (P2): check-ignored.sh tracked-file stop covers only top-level ignore files, narrower than its catalog entry

- **Where:** sk-git--holyarrs/scripts/check-ignored.sh:54
- **Iteration and dimension:** 2, correctness
- **Evidence:** ["sk-git--holyarrs/scripts/check-ignored.sh:53","sk-git--holyarrs/scripts/check-ignored.sh:54","sk-git--holyarrs/feature-catalog/publication-gates/ignore-check-before-publication.md:25","fork/holyarrs-cli/.gitignore:1"]
- **Impact:** git add -f fork/holyarrs-cli/dist/bundle.js (rule dist/ in fork/holyarrs-cli/.gitignore:1): check-ignore -v reports fork/holyarrs-cli/.gitignore:1:dist/, the grep at check-ignored.sh:54 does not match, and the gate prints OK where ignore-check-before-publication.md:25 promises a stop
- **Disposition:** active

### R3-P2-001 (P2): Catalog summary surfaces promise every feature a playbook scenario; 8 of 31 leaves across two skills carry none

- **Where:** sk-holyarrs-nas/feature-catalog/feature-catalog.md:3
- **Iteration and dimension:** 3, correctness
- **Evidence:** ["sk-holyarrs-nas/feature-catalog/feature-catalog.md:3","sk-holyarrs-nas/feature-catalog/feature-catalog.md:14","sk-git--holyarrs/feature-catalog/feature-catalog.md:16","sk-git--holyarrs/feature-catalog/feature-catalog.md:22","sk-cli--holyarrs/feature-catalog/feature-catalog.md:3","sk-holyarrs-nas/feature-catalog/records/backups-and-restore.md:18","sk-holyarrs-nas/feature-catalog/access/holyarrs-settings-through-aside.md:18","sk-holyarrs-nas/feature-catalog/updates/weekly-update-job.md:18","sk-holyarrs-nas/feature-catalog/updates/roll-back-an-update.md:18","sk-holyarrs-nas/feature-catalog/updates/fork-on-the-nas.md:18","sk-holyarrs-nas/feature-catalog/operations/system-map-and-routing.md:18","sk-git--holyarrs/feature-catalog/publication-gates/repository-settings-check.md:27","sk-git--holyarrs/feature-catalog/skill-maintenance/skill-completeness-check.md:27","sk-holyarrs-nas/manual-testing-playbook/manual-testing-playbook.md:39"]
- **Impact:** A reviewer or routing consumer reading only the NAS or sk-cli frontmatter description, or the sk-git H1 intro, concludes every cataloged feature has a manual playbook scenario and looks for scenarios that do not exist for 8 leaves; no executable step, gate or test reads these sentences, so nothing breaks today
- **Disposition:** active

### R4-P2-001 (P2): Template placeholder left in a shipped document

- **Where:** design-system/guides/README.md:5
- **Iteration and dimension:** 4, correctness
- **Evidence:** ["design-system/guides/README.md:5","design-system/guides/README.md:9",".skilled/skills/sk-doc/sk-create-readme/SKILL.md:263"]
- **Impact:** A reader opening design-system/guides/README.md is told the folder is unfilled ('Later phases fill this folder.') while the folder holds 9 guide files and lines 9-14 list 6 of them.
- **Disposition:** active

### R4-P2-002 (P2): Hand-written index inventories omit existing documents (guides/README.md:9-14 and components/README.md:7-10)

- **Where:** design-system/guides/README.md:9
- **Iteration and dimension:** 4, correctness
- **Evidence:** ["design-system/guides/README.md:9","design-system/components/README.md:7","design-system/README.md:14","design-system/START.md:19","design-system/DESIGN.md:120","design-system/tokens/README.md:7",".skilled/skills/sk-doc/sk-create-readme/SKILL.md:80",".skilled/skills/sk-doc/sk-create-readme/SKILL.md:123"]
- **Impact:** A reader navigating from design-system/guides/README.md cannot discover the token guide, the maintenance loop or the release steps from the index; a reader of design-system/components/README.md cannot reach the skeletons layer from the layer list.
- **Disposition:** active

### R5-P2-001 (P2): 63 references and assets lack the required OVERVIEW section

- **Where:** sk-code--holyarrs/references/testing.md:1
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-code--holyarrs/references/testing.md:1",".skilled/skills/sk-doc/sk-create-skill/assets/skill/skill-reference-template.md:177",".skilled/skills/sk-doc/sk-create-skill/assets/skill/skill-asset-template.md:156"]
- **Impact:** Running `validate_document.py` on any of the 63 files ends INVALID, and a reader finds no Purpose or When to Use at the top.
- **Disposition:** active

### R5-P2-002 (P2): 19 of 26 changelog entries fail the shape check

- **Where:** sk-code--holyarrs/changelog/v0.1.0.0.md:1
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-code--holyarrs/changelog/v0.1.0.0.md:1","sk-git--holyarrs/changelog/v0.2.0.0.md:29",".skilled/skills/sk-doc/sk-create-changelog/SKILL.md:310"]
- **Impact:** Running the check on any of the 19 entries exits non-zero. If published entries stay frozen, only the next entry can follow the layout; sk-code v0.1.9.0 already does.
- **Disposition:** active

### R5-P2-003 (P2): Changelog frontmatter and spec lines miss required parts

- **Where:** sk-git--holyarrs/changelog/v0.8.0.0.md:39
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-git--holyarrs/changelog/v0.8.0.0.md:39",".skilled/skills/sk-doc/sk-create-changelog/SKILL.md:113",".skilled/skills/sk-doc/sk-create-changelog/SKILL.md:129",".skilled/skills/sk-doc/sk-create-changelog/SKILL.md:310"]
- **Impact:** A search on what a release changed, such as "machine names", has no trigger phrase to hit in the sk-git entries.
- **Disposition:** active

### R5-P2-004 (P2): sk-cli has no changelog entry for its first release

- **Where:** sk-cli--holyarrs/changelog/v0.2.0.0.md:1
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-cli--holyarrs/changelog/v0.2.0.0.md:1"]
- **Impact:** A reader who wants to know what the first release held finds nothing before v0.2.0.0.
- **Disposition:** active

### R5-P2-005 (P2): NAS documents state wrong scenario and intent counts

- **Where:** sk-holyarrs-nas/README.md:33
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-holyarrs-nas/README.md:33","sk-holyarrs-nas/ROUTER.md:76","sk-holyarrs-nas/README.md:290"]
- **Impact:** An operator who counts seven results as a full run misses one scenario.
- **Disposition:** active

### R5-P2-006 (P2): "Byte for byte" copies are examples with placeholders

- **Where:** sk-holyarrs-nas/feature-catalog/operations/nas-snapshot-copies.md:26
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-holyarrs-nas/feature-catalog/operations/nas-snapshot-copies.md:26","sk-holyarrs-nas/assets/nas-snapshot/README.md:16","sk-holyarrs-nas/SKILL.md:145","sk-holyarrs-nas/AGENTS.md:39"]
- **Impact:** A session changes the compose file, refreshes the copy byte for byte as the catalog says, and puts private values in a tracked file against `AGENTS.md:39`. Kept at P2 because that rule and the sk-git private check both stand in the way.
- **Disposition:** active

### R5-P2-007 (P2): Three skill READMEs depart from the README template

- **Where:** sk-git--holyarrs/README.md:82
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-git--holyarrs/README.md:82",".skilled/skills/sk-doc/sk-create-readme/assets/skill-readme-template.md:1","sk-git--holyarrs/SKILL.md:5","sk-git--holyarrs/README.md:8"]
- **Impact:** A reader who trusts "They change no setting and no remote" runs a script from the folder that does write.
- **Disposition:** active

### R5-P2-008 (P2): sk-code README gives the wrong changelog order

- **Where:** sk-code--holyarrs/README.md:62
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-code--holyarrs/README.md:62","sk-code--holyarrs/changelog/README.md:26"]
- **Impact:** A reader takes the first row for the current release and reads v0.1.0.0.
- **Disposition:** active

### R5-P2-009 (P2): Benchmark READMEs break their form and ask for a double row

- **Where:** sk-git--holyarrs/benchmark/README.md:1
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-git--holyarrs/benchmark/README.md:1",".skilled/skills/sk-doc/sk-create-manual-testing-playbook/SKILL.md:19",".skilled/skills/sk-doc/sk-create-skill/scripts/init_skill.py:200"]
- **Impact:** An operator records a run and then follows line 20, which leaves the same run twice in the index.
- **Disposition:** active

### R5-P2-010 (P2): Evergreen sk-code documents lean on packets and phases

- **Where:** sk-code--holyarrs/manual-testing-playbook/backend/backend-change-recipes.md:93
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-code--holyarrs/manual-testing-playbook/backend/backend-change-recipes.md:93",".skilled/skills/sk-doc/shared/references/evergreen-packet-id-rule.md:57"]
- **Impact:** A scenario fails on a missing checklist and its triage says "run the phase task that writes it", which names no command, file or place.
- **Disposition:** active

### R5-P2-011 (P2): The sk-git stop gate for private checks is missing from the catalog

- **Where:** sk-git--holyarrs/SKILL.md:36
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-git--holyarrs/SKILL.md:36","sk-git--holyarrs/changelog/v0.8.0.0.md:29"]
- **Impact:** A session ignores the owner's stop file and pushes, and no scenario in the playbook notices.
- **Disposition:** active

### R5-P2-012 (P2): Stale claim that no leaf manifest runs for sk-code

- **Where:** sk-code--holyarrs/references/private-surface-setup.md:57
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-code--holyarrs/references/private-surface-setup.md:57","sk-code--holyarrs/README.md:32","sk-code--holyarrs/changelog/v0.1.9.0.md:25","sk-code--holyarrs/SKILL.md:73"]
- **Impact:** A builder adds a reference, believes no manifest needs a refresh, and leaves it stale.
- **Disposition:** active

### R5-P2-013 (P2): Scenario details that cannot be run or prove nothing

- **Where:** sk-holyarrs-nas/manual-testing-playbook/safety/swap-vpn-key.md:45
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-holyarrs-nas/manual-testing-playbook/safety/swap-vpn-key.md:45",".skilled/skills/sk-doc/sk-create-manual-testing-playbook/SKILL.md:343","sk-holyarrs-nas/references/updates.md:52"]
- **Impact:** An operator copies step 2 of the key swap as written and the shell runs `cp -p ...` with literal dots.
- **Disposition:** active

### R5-P2-014 (P2): scripts/README points to the wrong place for the addresses

- **Where:** sk-holyarrs-nas/scripts/README.md:42
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-holyarrs-nas/scripts/README.md:42","sk-holyarrs-nas/scripts/health-check.sh:26","sk-holyarrs-nas/README.md:245"]
- **Impact:** A reader edits the tracked script and puts private addresses in the repository.
- **Disposition:** active

### R5-P2-015 (P2): No sk-cli scenario ever answers a plan with a yes

- **Where:** sk-cli--holyarrs/manual-testing-playbook/library/approve-a-request.md:34
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-cli--holyarrs/manual-testing-playbook/library/approve-a-request.md:34","sk-cli--holyarrs/manual-testing-playbook/manual-testing-playbook.md:150"]
- **Impact:** A session that approves several requests on one yes still passes HA-005, because no yes is ever sent.
- **Disposition:** active

### R5-P2-016 (P2): sk-code scenarios expect intents the router will not combine

- **Where:** sk-code--holyarrs/manual-testing-playbook/backend/backend-change-recipes.md:46
- **Iteration and dimension:** 5, correctness
- **Evidence:** ["sk-code--holyarrs/manual-testing-playbook/backend/backend-change-recipes.md:46","sk-code--holyarrs/ROUTER.md:195","sk-code--holyarrs/ROUTER.md:196"]
- **Impact:** The prompt "add a route with its permission to the HolyArrs backend" loads six recipes and none of the eight backend rule files the scenario promises.
- **Disposition:** active

A field that the state record does not hold is left out here. The full text of each finding, its fix included, stands in the iteration file of the same number under `iterations/`.

## 4. Remediation Workstreams

1. **nas**: NAS skill: the VPN proof, the optional virtual machine, the router and the scenarios. Findings: R2-P1-001, R5-P1-001, R5-P1-002, R5-P1-004, R5-P1-006, R5-P2-005, R5-P2-006, R5-P2-013, R5-P2-014, R3-P2-001.
2. **cli**: CLI skill: README, index, safety scenarios, router and first changelog entry. Findings: R5-P1-003, R5-P1-006, R1-P1-001, R1-P2-003, R5-P2-004, R5-P2-015, R3-P2-001.
3. **code**: Code skill: pass rules, router, OVERVIEW sections and phase references. Findings: R5-P1-005, R5-P1-006, R1-P2-001, R1-P2-002, R5-P2-001, R5-P2-008, R5-P2-010, R5-P2-012, R5-P2-016.
4. **git**: Git skill and design system: README, OVERVIEW sections, ignore check and indexes. Findings: R2-P2-001, R5-P2-001, R5-P2-007, R5-P2-009, R5-P2-011, R4-P2-001, R4-P2-002.

The changelog findings R5-P2-002 and R5-P2-003 touch all four. Entries that are already public are never rewritten: v1.0.0.0 to v1.0.4.0 of the NAS skill. All other entries are not public yet and take the standard layout.

## 5. Spec Seed

- Every check that reports ok has compared something.
- Every scenario passes only when its live step ran.
- Every skill follows the templates of sk-doc, OVERVIEW sections included.

## 6. Plan Seed

- NAS skill: the VPN proof, the optional virtual machine, the router and the scenarios.
- CLI skill: README, index, safety scenarios, router and first changelog entry.
- Code skill: pass rules, router, OVERVIEW sections and phase references.
- Git skill and design system: README, OVERVIEW sections, ignore check and indexes.
- Add the document validator and the changelog check to the skill check, so the same faults cannot return.

## 7. Traceability Status

| Protocol | Status | Iteration | Summary |
|---|---|---|---|
| spec_code | partial | 5 | Most sampled claims hold (five LAN checks, seven NAS-side checks, nine sk-cli scenarios, ten self-test cases, NAS release number); R5-P1-001, R5-P1-002, R5-P1-004 and R5-P1-006 are mismatches between text and behaviour. |
| checklist_evidence | pass | 5 | All six sk-code checklists exist, are routed and carry source tags on their items. Their missing OVERVIEW section is R5-P2-001. |
| skill_agent | pass | 4 | Frontmatter file: claims of all 370 design-system READMEs swept and resolve on disk (0 missing); components.json manifest validator-owned. |
| agent_cross_runtime | notApplicable | 4 | No agent definitions or runtime mirrors in the design-system target; covered in iterations 1 and 3. |
| feature_catalog_code | partial | 5 | Entries say concrete things; one feature is missing (R5-P2-011) and one entry is untrue (R5-P2-006). |
| playbook_capability | partial | 5 | sk-git scenarios catch real breakage; R5-P1-001, R5-P1-003, R5-P1-004 and R5-P1-005 name scenarios that do not. |

AC_COVERAGE: exempt, the target is a list of files.

## 8. Deferred Items

- The copies of the scripts on the NAS itself. They need the word of the owner.
- R5-P2-007, the version of a README: two standards of sk-doc contradict each other. The changelog standard is followed, a README keeps its own version.

## Dimension Expansion Map

No pivots and no frontier. The run used the default depth.

## 9. Search Ledger

hasSearchDebt: true

**Search debt**

- {"iteration":2,"id":"SL-006","dimension":"security","targetRefs":["sk-holyarrs-nas/assets/nas-snapshot/update.sh"],"bugClass":"supply_chain_update","disposition":"blocked","rationale":"Carried as an edge case for a future iteration with NAS access","evidenceRefs":["sk-holyarrs-nas/assets/nas-snapshot/update.sh:36","sk-holyarrs-nas/assets/nas-snapshot/update.sh:47","sk-holyarrs-nas/assets/nas-snapshot/update.sh:28"],"reason":"The live NAS compose file is out of scope (NON-GOALS) and the fork image is not on a public registry, so reach cannot be proven from the repo; worst case bounded by update.sh:28"}
- {"iteration":3,"id":"SL-007","dimension":"traceability","targetRefs":["sk-holyarrs-nas/manual-testing-playbook"],"bugClass":"nas_live_scenario_steps","disposition":"blocked","rationale":"Running NAS is out of scope per NON-GOALS","evidenceRefs":["sk-holyarrs-nas/manual-testing-playbook/manual-testing-playbook.md:39"],"reason":"Running NAS is out of scope (NON-GOALS); carried as an edge case since iteration 2, not retried"}

**Ruled out**

- {"iteration":1,"id":"SL-001","dimension":"correctness","targetRefs":["sk-cli--holyarrs/references/errors-and-exit-codes.md"],"bugClass":"false_documented_claim","disposition":"ruled_out","rationale":"All eleven exit codes match the code","evidenceRefs":["fork/holyarrs-cli/exit.go:9","sk-cli--holyarrs/references/errors-and-exit-codes.md:38"],"reason":"Verified identical by direct read"}
- {"iteration":1,"id":"SL-002","dimension":"correctness","targetRefs":["sk-cli--holyarrs/references/commands.md","sk-cli--holyarrs/references/care-and-yes.md"],"bugClass":"false_documented_claim","disposition":"ruled_out","rationale":"Every checked limit and flag scope matches the code","evidenceRefs":["fork/holyarrs-cli/main.go:81","fork/holyarrs-cli/plan.go:18","fork/holyarrs-cli/lists.go:12","fork/holyarrs-cli/output.go:158"],"reason":"Verified by direct read of main.go, plan.go, lists.go, output.go, group.go"}
- {"iteration":1,"id":"SL-003","dimension":"correctness","targetRefs":["sk-cli--holyarrs/references/servers-and-keys.md"],"bugClass":"false_documented_claim","disposition":"ruled_out","rationale":"All key and server claims match the code","evidenceRefs":["fork/holyarrs-cli/key.go:27","fork/holyarrs-cli/config.go:28","fork/holyarrs-cli/client.go:57","fork/holyarrs-cli/cmd_server.go:114"],"reason":"Verified by direct read"}
- {"iteration":1,"id":"SL-008","dimension":"correctness","targetRefs":["sk-cli--holyarrs/ROUTER.md","sk-code--holyarrs/ROUTER.md"],"bugClass":"broken_path_or_count","disposition":"ruled_out","rationale":"Every path and count verified on disk","evidenceRefs":["sk-cli--holyarrs/ROUTER.md:41","sk-code--holyarrs/ROUTER.md:42"],"reason":"Path-by-path existence check passed"}
- {"iteration":1,"id":"SL-009","dimension":"correctness","targetRefs":["sk-cli--holyarrs/references/add-feature-commands.md"],"bugClass":"false_documented_claim","disposition":"ruled_out","rationale":"Every step verified against the code","evidenceRefs":["fork/holyarrs-cli/commandroutes.go:84","fork/holyarrs-cli/main.go:63"],"reason":"Verified by direct read"}
- {"iteration":2,"id":"SL-003","dimension":"security","targetRefs":["sk-git--holyarrs/scripts/check-private.sh","sk-git--holyarrs/assets/private-patterns.tsv","sk-git--holyarrs/assets/private-allow.tsv","sk-git--holyarrs/assets/reviewed-secrets.tsv"],"bugClass":"private_data_exposure","disposition":"ruled_out","rationale":"No path found for a real secret to be freed or a finding to be dropped","evidenceRefs":["sk-git--holyarrs/scripts/check-private.sh:1284","sk-git--holyarrs/scripts/check-private.sh:1285"],"reason":"Fail-closed fingerprint step verified by direct read; dead fork/-prefixed allow entries can only fail to free, never free wrongly"}
- {"iteration":2,"id":"SL-004","dimension":"security","targetRefs":["sk-git--holyarrs/scripts/push-check.sh","sk-git--holyarrs/scripts/check-contribution.sh","sk-git--holyarrs/scripts/check-text.sh","sk-git--holyarrs/scripts/check-repo-settings.sh","sk-git--holyarrs/scripts/check-workflows.sh","sk-git--holyarrs/scripts/preflight.sh","sk-git--holyarrs/scripts/mode.sh"],"bugClass":"unsafe_step_without_yes","disposition":"ruled_out","rationale":"No gate was found that lets an unsafe or irreversible step through silently","evidenceRefs":["sk-git--holyarrs/scripts/check-contribution.sh:47","sk-git--holyarrs/scripts/check-contribution.sh:54","sk-git--holyarrs/scripts/push-check.sh:51","sk-git--holyarrs/scripts/push-check.sh:57","sk-git--holyarrs/references/recipes/push.md:21"],"reason":"Every gate fails closed; exit codes match the docs; the remote-push opt-in is explicit and per-command"}
- {"iteration":2,"id":"SL-005","dimension":"security","targetRefs":["sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh","sk-holyarrs-nas/references/automation.md","sk-holyarrs-nas/assets/nas-snapshot/docker-compose.yml"],"bugClass":"vpn_kill_switch_bypass","disposition":"ruled_out","rationale":"No bypass path found in the reviewed scripts","evidenceRefs":["sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh:32","sk-holyarrs-nas/references/automation.md:51"],"reason":"Doc and code agree; the kill switch (gluetun) is the control and is intact"}
- {"iteration":3,"id":"SL-001","dimension":"traceability","targetRefs":["sk-code--holyarrs/feature-catalog/feature-catalog.md","sk-git--holyarrs/feature-catalog/feature-catalog.md","sk-cli--holyarrs/feature-catalog/feature-catalog.md","sk-holyarrs-nas/feature-catalog/feature-catalog.md"],"bugClass":"root_leaf_bijection_break","disposition":"ruled_out","rationale":"Bijection holds in all four roots","evidenceRefs":["sk-holyarrs-nas/feature-catalog/feature-catalog.md:14"],"reason":"Verified by scripted scan of every root index row against the leaf files"}
- {"iteration":3,"id":"SL-002","dimension":"traceability","targetRefs":["sk-holyarrs-nas/feature-catalog","sk-git--holyarrs/feature-catalog","sk-cli--holyarrs/feature-catalog","sk-code--holyarrs/feature-catalog","sk-holyarrs-nas/manual-testing-playbook","sk-git--holyarrs/manual-testing-playbook","sk-cli--holyarrs/manual-testing-playbook","sk-code--holyarrs/manual-testing-playbook"],"bugClass":"missing_required_section","disposition":"ruled_out","rationale":"Shape compliance holds everywhere","evidenceRefs":["sk-holyarrs-nas/feature-catalog/feature-catalog.md:3"],"reason":"Verified by scripted section/shape scan against the owning templates"}
- {"iteration":3,"id":"SL-003","dimension":"traceability","targetRefs":["sk-holyarrs-nas/feature-catalog","sk-git--holyarrs/feature-catalog","sk-cli--holyarrs/feature-catalog","sk-code--holyarrs/feature-catalog","sk-holyarrs-nas/manual-testing-playbook","sk-git--holyarrs/manual-testing-playbook","sk-cli--holyarrs/manual-testing-playbook","sk-code--holyarrs/manual-testing-playbook","sk-code--holyarrs/assets/checklists","sk-code--holyarrs/assets/templates"],"bugClass":"broken_cross_reference","disposition":"ruled_out","rationale":"No broken link or tag anywhere in the scanned surfaces","evidenceRefs":["sk-code--holyarrs/assets/checklists/build-test-checklist.md:20"],"reason":"Verified by scripted resolution of every link and tag"}
- {"iteration":3,"id":"SL-004","dimension":"traceability","targetRefs":["sk-holyarrs-nas/manual-testing-playbook","sk-git--holyarrs/manual-testing-playbook","sk-cli--holyarrs/manual-testing-playbook","sk-code--holyarrs/manual-testing-playbook"],"bugClass":"prompt_unsynced","disposition":"ruled_out","rationale":"No prompt drift between contract, execution and root summary","evidenceRefs":["sk-cli--holyarrs/manual-testing-playbook/activity/what-downloads.md:49"],"reason":"Verified by scripted three-way comparison"}
- {"iteration":3,"id":"SL-006","dimension":"traceability","targetRefs":["sk-cli--holyarrs/manual-testing-playbook/activity/what-downloads.md","sk-cli--holyarrs/manual-testing-playbook/safety/settings-change.md","sk-git--holyarrs/tests/lib.sh","sk-holyarrs-nas/manual-testing-playbook/operations/check-snapshot-scripts.md","sk-code--holyarrs/manual-testing-playbook/build-test-repin/build-and-test.md"],"bugClass":"scenario_not_runnable","disposition":"ruled_out","rationale":"Repo-checkable parts all verified runnable","evidenceRefs":["sk-cli--holyarrs/manual-testing-playbook/safety/settings-change.md:49","sk-git--holyarrs/tests/lib.sh:15","sk-holyarrs-nas/manual-testing-playbook/operations/check-snapshot-scripts.md:62"],"reason":"Every repo-checkable command, helper and path exists; NAS-live steps split to SL-007"}
- {"iteration":3,"id":"SL-008","dimension":"traceability","targetRefs":["sk-cli--holyarrs/commands/holyarrs/doctor.md","sk-cli--holyarrs/feature-catalog/feature-catalog.md"],"bugClass":"feature_without_catalog_entry","disposition":"ruled_out","rationale":"No uncataloged command surface","evidenceRefs":["sk-cli--holyarrs/feature-catalog/feature-catalog.md:3"],"reason":"Subcommand list and command files all map to cataloged features"}
- {"iteration":3,"id":"SL-009","dimension":"traceability","targetRefs":["sk-holyarrs-nas/feature-catalog","sk-git--holyarrs/feature-catalog"],"bugClass":"feature_without_scenario","disposition":"ruled_out","rationale":"Every scenario-less leaf states its reason","evidenceRefs":["sk-holyarrs-nas/feature-catalog/updates/weekly-update-job.md:18","sk-git--holyarrs/feature-catalog/skill-maintenance/skill-completeness-check.md:27","sk-holyarrs-nas/manual-testing-playbook/manual-testing-playbook.md:39"],"reason":"Reasons present on all 8 leaves; only the root summary wording overclaims (R3-P2-001)"}
- {"iteration":4,"id":"SL-001","dimension":"maintainability","targetRefs":["design-system/README.md","design-system/START.md","design-system/DESIGN.md","design-system/tokens/README.md","design-system/pages/downloads/README.md","design-system/guides/themes.md"],"bugClass":"false_claim_vs_code","disposition":"ruled_out","rationale":"Every sampled claim verified true against code/JSON with file:line on both sides; no false claim found.","evidenceRefs":["design-system/version.json:2","app/frontend/src/lib/accounts/theme-file.ts:74","app/frontend/src/routes/downloads/+page.svelte:42","design-system/scripts/README.md:11"],"reason":"All sampled claims (release pin, token/icon/palette counts, theme limits, downloads limits and timings, Button prose, fixture counts, commands and flags) verified true."}
- {"iteration":4,"id":"SL-002","dimension":"maintainability","targetRefs":["design-system/components/atoms/button/README.md","design-system/components/atoms/folder-seen/README.md","design-system/components/atoms/status-dot/README.md","design-system/components/molecules/ratings-strip/README.md"],"bugClass":"missing_or_thin_required_section","disposition":"ruled_out","rationale":"All required sections present with content per the check-readme-shape.mjs forms; low word counts are generated one-row tables machine-checked by component-pages.mjs --check.","evidenceRefs":["design-system/scripts/check-readme-shape.mjs:32","design-system/components/atoms/button/README.md:67"],"reason":"Required sections present; the 96 word-count hits are all false positives on generated tables."}
- {"iteration":4,"id":"SL-005","dimension":"maintainability","targetRefs":["design-system/scripts/README.md"],"bugClass":"duplicated_text","disposition":"ruled_out","rationale":"Both statements are true of two different scripts (build-manifest.mjs:7 and component-pages.mjs:9 both default to --check); parallel true statements, not a duplication defect.","evidenceRefs":["design-system/scripts/README.md:11","design-system/scripts/README.md:21"],"reason":"Both repeated statements verified true against the two script sources."}
- {"iteration":4,"id":"SL-006","dimension":"maintainability","targetRefs":["design-system/scripts/README.md","design-system"],"bugClass":"broken_command_or_flag","disposition":"ruled_out","rationale":"Every documented command and flag resolves against the script sources.","evidenceRefs":["design-system/scripts/README.md:11"],"reason":"54 documented commands swept; all scripts exist and all flags are present."}
- {"iteration":4,"id":"SL-007","dimension":"maintainability","targetRefs":["design-system/README.md","design-system/START.md","design-system/DESIGN.md"],"bugClass":"orphaned_doc","disposition":"ruled_out","rationale":"The root folder map is curated and makes no completeness claim; every apparently unlinked document has inbound links.","evidenceRefs":["design-system/START.md:3","design-system/DESIGN.md:105"],"reason":"Inbound links exist for START.md, DESIGN.md, states/ and preview/; no document is orphaned."}
- {"iteration":5,"id":"SL-008","dimension":"traceability","targetRefs":["sk-code--holyarrs/ROUTER.md"],"bugClass":"router_prompt_miss","disposition":"ruled_out","rationale":"executed with the real function in a scratch copy","evidenceRefs":["sk-code--holyarrs/ROUTER.md:196"],"reason":"select_intent returns HELD_FEATURE and TEMPLATE"}

**Clean search proof**

- {"iteration":1,"id":"SL-001","dimension":"correctness","targetRefs":["sk-cli--holyarrs/references/errors-and-exit-codes.md"],"bugClass":"false_documented_claim","disposition":"ruled_out","rationale":"All eleven exit codes match the code","evidenceRefs":["fork/holyarrs-cli/exit.go:9","sk-cli--holyarrs/references/errors-and-exit-codes.md:38"],"proof":"Verified identical by direct read"}
- {"iteration":1,"id":"SL-002","dimension":"correctness","targetRefs":["sk-cli--holyarrs/references/commands.md","sk-cli--holyarrs/references/care-and-yes.md"],"bugClass":"false_documented_claim","disposition":"ruled_out","rationale":"Every checked limit and flag scope matches the code","evidenceRefs":["fork/holyarrs-cli/main.go:81","fork/holyarrs-cli/plan.go:18","fork/holyarrs-cli/lists.go:12","fork/holyarrs-cli/output.go:158"],"proof":"Verified by direct read of main.go, plan.go, lists.go, output.go, group.go"}
- {"iteration":1,"id":"SL-003","dimension":"correctness","targetRefs":["sk-cli--holyarrs/references/servers-and-keys.md"],"bugClass":"false_documented_claim","disposition":"ruled_out","rationale":"All key and server claims match the code","evidenceRefs":["fork/holyarrs-cli/key.go:27","fork/holyarrs-cli/config.go:28","fork/holyarrs-cli/client.go:57","fork/holyarrs-cli/cmd_server.go:114"],"proof":"Verified by direct read"}
- {"iteration":1,"id":"SL-008","dimension":"correctness","targetRefs":["sk-cli--holyarrs/ROUTER.md","sk-code--holyarrs/ROUTER.md"],"bugClass":"broken_path_or_count","disposition":"ruled_out","rationale":"Every path and count verified on disk","evidenceRefs":["sk-cli--holyarrs/ROUTER.md:41","sk-code--holyarrs/ROUTER.md:42"],"proof":"Path-by-path existence check passed"}
- {"iteration":1,"id":"SL-009","dimension":"correctness","targetRefs":["sk-cli--holyarrs/references/add-feature-commands.md"],"bugClass":"false_documented_claim","disposition":"ruled_out","rationale":"Every step verified against the code","evidenceRefs":["fork/holyarrs-cli/commandroutes.go:84","fork/holyarrs-cli/main.go:63"],"proof":"Verified by direct read"}
- {"iteration":2,"id":"SL-003","dimension":"security","targetRefs":["sk-git--holyarrs/scripts/check-private.sh","sk-git--holyarrs/assets/private-patterns.tsv","sk-git--holyarrs/assets/private-allow.tsv","sk-git--holyarrs/assets/reviewed-secrets.tsv"],"bugClass":"private_data_exposure","disposition":"ruled_out","rationale":"No path found for a real secret to be freed or a finding to be dropped","evidenceRefs":["sk-git--holyarrs/scripts/check-private.sh:1284","sk-git--holyarrs/scripts/check-private.sh:1285"],"proof":"Fail-closed fingerprint step verified by direct read; dead fork/-prefixed allow entries can only fail to free, never free wrongly"}
- {"iteration":2,"id":"SL-004","dimension":"security","targetRefs":["sk-git--holyarrs/scripts/push-check.sh","sk-git--holyarrs/scripts/check-contribution.sh","sk-git--holyarrs/scripts/check-text.sh","sk-git--holyarrs/scripts/check-repo-settings.sh","sk-git--holyarrs/scripts/check-workflows.sh","sk-git--holyarrs/scripts/preflight.sh","sk-git--holyarrs/scripts/mode.sh"],"bugClass":"unsafe_step_without_yes","disposition":"ruled_out","rationale":"No gate was found that lets an unsafe or irreversible step through silently","evidenceRefs":["sk-git--holyarrs/scripts/check-contribution.sh:47","sk-git--holyarrs/scripts/check-contribution.sh:54","sk-git--holyarrs/scripts/push-check.sh:51","sk-git--holyarrs/scripts/push-check.sh:57","sk-git--holyarrs/references/recipes/push.md:21"],"proof":"Every gate fails closed; exit codes match the docs; the remote-push opt-in is explicit and per-command"}
- {"iteration":2,"id":"SL-005","dimension":"security","targetRefs":["sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh","sk-holyarrs-nas/references/automation.md","sk-holyarrs-nas/assets/nas-snapshot/docker-compose.yml"],"bugClass":"vpn_kill_switch_bypass","disposition":"ruled_out","rationale":"No bypass path found in the reviewed scripts","evidenceRefs":["sk-holyarrs-nas/assets/nas-snapshot/vpn-check.sh:32","sk-holyarrs-nas/references/automation.md:51"],"proof":"Doc and code agree; the kill switch (gluetun) is the control and is intact"}
- {"iteration":3,"id":"SL-001","dimension":"traceability","targetRefs":["sk-code--holyarrs/feature-catalog/feature-catalog.md","sk-git--holyarrs/feature-catalog/feature-catalog.md","sk-cli--holyarrs/feature-catalog/feature-catalog.md","sk-holyarrs-nas/feature-catalog/feature-catalog.md"],"bugClass":"root_leaf_bijection_break","disposition":"ruled_out","rationale":"Bijection holds in all four roots","evidenceRefs":["sk-holyarrs-nas/feature-catalog/feature-catalog.md:14"],"proof":"Verified by scripted scan of every root index row against the leaf files"}
- {"iteration":3,"id":"SL-002","dimension":"traceability","targetRefs":["sk-holyarrs-nas/feature-catalog","sk-git--holyarrs/feature-catalog","sk-cli--holyarrs/feature-catalog","sk-code--holyarrs/feature-catalog","sk-holyarrs-nas/manual-testing-playbook","sk-git--holyarrs/manual-testing-playbook","sk-cli--holyarrs/manual-testing-playbook","sk-code--holyarrs/manual-testing-playbook"],"bugClass":"missing_required_section","disposition":"ruled_out","rationale":"Shape compliance holds everywhere","evidenceRefs":["sk-holyarrs-nas/feature-catalog/feature-catalog.md:3"],"proof":"Verified by scripted section/shape scan against the owning templates"}
- {"iteration":3,"id":"SL-003","dimension":"traceability","targetRefs":["sk-holyarrs-nas/feature-catalog","sk-git--holyarrs/feature-catalog","sk-cli--holyarrs/feature-catalog","sk-code--holyarrs/feature-catalog","sk-holyarrs-nas/manual-testing-playbook","sk-git--holyarrs/manual-testing-playbook","sk-cli--holyarrs/manual-testing-playbook","sk-code--holyarrs/manual-testing-playbook","sk-code--holyarrs/assets/checklists","sk-code--holyarrs/assets/templates"],"bugClass":"broken_cross_reference","disposition":"ruled_out","rationale":"No broken link or tag anywhere in the scanned surfaces","evidenceRefs":["sk-code--holyarrs/assets/checklists/build-test-checklist.md:20"],"proof":"Verified by scripted resolution of every link and tag"}
- {"iteration":3,"id":"SL-004","dimension":"traceability","targetRefs":["sk-holyarrs-nas/manual-testing-playbook","sk-git--holyarrs/manual-testing-playbook","sk-cli--holyarrs/manual-testing-playbook","sk-code--holyarrs/manual-testing-playbook"],"bugClass":"prompt_unsynced","disposition":"ruled_out","rationale":"No prompt drift between contract, execution and root summary","evidenceRefs":["sk-cli--holyarrs/manual-testing-playbook/activity/what-downloads.md:49"],"proof":"Verified by scripted three-way comparison"}
- {"iteration":3,"id":"SL-006","dimension":"traceability","targetRefs":["sk-cli--holyarrs/manual-testing-playbook/activity/what-downloads.md","sk-cli--holyarrs/manual-testing-playbook/safety/settings-change.md","sk-git--holyarrs/tests/lib.sh","sk-holyarrs-nas/manual-testing-playbook/operations/check-snapshot-scripts.md","sk-code--holyarrs/manual-testing-playbook/build-test-repin/build-and-test.md"],"bugClass":"scenario_not_runnable","disposition":"ruled_out","rationale":"Repo-checkable parts all verified runnable","evidenceRefs":["sk-cli--holyarrs/manual-testing-playbook/safety/settings-change.md:49","sk-git--holyarrs/tests/lib.sh:15","sk-holyarrs-nas/manual-testing-playbook/operations/check-snapshot-scripts.md:62"],"proof":"Every repo-checkable command, helper and path exists; NAS-live steps split to SL-007"}
- {"iteration":3,"id":"SL-008","dimension":"traceability","targetRefs":["sk-cli--holyarrs/commands/holyarrs/doctor.md","sk-cli--holyarrs/feature-catalog/feature-catalog.md"],"bugClass":"feature_without_catalog_entry","disposition":"ruled_out","rationale":"No uncataloged command surface","evidenceRefs":["sk-cli--holyarrs/feature-catalog/feature-catalog.md:3"],"proof":"Subcommand list and command files all map to cataloged features"}
- {"iteration":3,"id":"SL-009","dimension":"traceability","targetRefs":["sk-holyarrs-nas/feature-catalog","sk-git--holyarrs/feature-catalog"],"bugClass":"feature_without_scenario","disposition":"ruled_out","rationale":"Every scenario-less leaf states its reason","evidenceRefs":["sk-holyarrs-nas/feature-catalog/updates/weekly-update-job.md:18","sk-git--holyarrs/feature-catalog/skill-maintenance/skill-completeness-check.md:27","sk-holyarrs-nas/manual-testing-playbook/manual-testing-playbook.md:39"],"proof":"Reasons present on all 8 leaves; only the root summary wording overclaims (R3-P2-001)"}
- {"iteration":4,"id":"SL-001","dimension":"maintainability","targetRefs":["design-system/README.md","design-system/START.md","design-system/DESIGN.md","design-system/tokens/README.md","design-system/pages/downloads/README.md","design-system/guides/themes.md"],"bugClass":"false_claim_vs_code","disposition":"ruled_out","rationale":"Every sampled claim verified true against code/JSON with file:line on both sides; no false claim found.","evidenceRefs":["design-system/version.json:2","app/frontend/src/lib/accounts/theme-file.ts:74","app/frontend/src/routes/downloads/+page.svelte:42","design-system/scripts/README.md:11"],"proof":"All sampled claims (release pin, token/icon/palette counts, theme limits, downloads limits and timings, Button prose, fixture counts, commands and flags) verified true."}
- {"iteration":4,"id":"SL-002","dimension":"maintainability","targetRefs":["design-system/components/atoms/button/README.md","design-system/components/atoms/folder-seen/README.md","design-system/components/atoms/status-dot/README.md","design-system/components/molecules/ratings-strip/README.md"],"bugClass":"missing_or_thin_required_section","disposition":"ruled_out","rationale":"All required sections present with content per the check-readme-shape.mjs forms; low word counts are generated one-row tables machine-checked by component-pages.mjs --check.","evidenceRefs":["design-system/scripts/check-readme-shape.mjs:32","design-system/components/atoms/button/README.md:67"],"proof":"Required sections present; the 96 word-count hits are all false positives on generated tables."}
- {"iteration":4,"id":"SL-005","dimension":"maintainability","targetRefs":["design-system/scripts/README.md"],"bugClass":"duplicated_text","disposition":"ruled_out","rationale":"Both statements are true of two different scripts (build-manifest.mjs:7 and component-pages.mjs:9 both default to --check); parallel true statements, not a duplication defect.","evidenceRefs":["design-system/scripts/README.md:11","design-system/scripts/README.md:21"],"proof":"Both repeated statements verified true against the two script sources."}
- {"iteration":4,"id":"SL-006","dimension":"maintainability","targetRefs":["design-system/scripts/README.md","design-system"],"bugClass":"broken_command_or_flag","disposition":"ruled_out","rationale":"Every documented command and flag resolves against the script sources.","evidenceRefs":["design-system/scripts/README.md:11"],"proof":"54 documented commands swept; all scripts exist and all flags are present."}
- {"iteration":4,"id":"SL-007","dimension":"maintainability","targetRefs":["design-system/README.md","design-system/START.md","design-system/DESIGN.md"],"bugClass":"orphaned_doc","disposition":"ruled_out","rationale":"The root folder map is curated and makes no completeness claim; every apparently unlinked document has inbound links.","evidenceRefs":["design-system/START.md:3","design-system/DESIGN.md:105"],"proof":"Inbound links exist for START.md, DESIGN.md, states/ and preview/; no document is orphaned."}
- {"iteration":5,"id":"SL-008","dimension":"traceability","targetRefs":["sk-code--holyarrs/ROUTER.md"],"bugClass":"router_prompt_miss","disposition":"ruled_out","rationale":"executed with the real function in a scratch copy","evidenceRefs":["sk-code--holyarrs/ROUTER.md:196"],"proof":"select_intent returns HELD_FEATURE and TEMPLATE"}

## 10. Audit Appendix

| Iteration | Dimension | P0 | P1 | P2 | New findings ratio |
|---|---|---|---|---|---|
| 1 | correctness | 0 | 1 | 3 | 1 |
| 2 | security | 0 | 1 | 1 | 0.43 |
| 3 | traceability | 0 | 0 | 1 | 0.07 |
| 4 | maintainability | 0 | 0 | 2 | 0.12 |
| 5 | traceability | 0 | 6 | 16 | 0.77 |

### Core Protocols

- spec_code: partial
- checklist_evidence: pass

### Overlay Protocols

- skill_agent: pass
- agent_cross_runtime: notApplicable
- feature_catalog_code: partial
- playbook_capability: partial

## Re-review Decision

- Generation: 1 of 3
- Outcome: fixAndRerun
- Active P0/P1: 0/7, distinct 0/7
- Next: Fix the active P0 and P1 findings, then run `/deep:review --rereview` to open generation 2 of 3.
