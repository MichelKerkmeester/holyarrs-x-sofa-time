---
title: "Private surface setup"
description: "How the private local-sk-code--holyarrs skill is set up: the folder, the git-ignored link, SPECKIT_PRIVATE_SKILL_ROOTS, the detection metadata and the skill's own checks."
trigger_phrases:
  - "holyarrs private skill setup"
  - "local-sk-code--holyarrs link"
  - "SPECKIT_PRIVATE_SKILL_ROOTS holyarrs"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Private surface setup

Open this file when the private skill surface is set up or repaired. This skill is a private `local-*` surface of the `sk-code` hub, and its folder is `sk-code--holyarrs` beside the HolyArrs source [SOURCE: specs/context/decisions/review-notes.md:14].

---

## 1. OVERVIEW

### Purpose

The file states how the folder, the git-ignored link, the detection metadata and the skill's own checks are set up, so a broken surface is repaired against the real files.

### When to Use

- A workspace must detect the HOLYARRS surface.
- The skill link is missing or broken.
- A probe prints `null` or skips.

---

## 2. THE FOLDER AND THE LINK

- The skill folder is `sk-code--holyarrs` [SOURCE: specs/context/decisions/review-notes.md:14].
- The link `.skilled/skills/local-sk-code--holyarrs` points at `sk-code--holyarrs` and is never committed [SOURCE: specs/context/decisions/review-notes.md:14]. Git ignores the link [SOURCE: specs/context/decisions/review-notes.md:14].
- `fork/` is a plain folder in the one public repository. It has no repository of its own [SOURCE: specs/context/decisions/shared-decisions.md:187]. Code, tools and specs stand together on branch `sofa-time` [SOURCE: specs/context/decisions/shared-decisions.md:219].

---

## 3. SPECKIT_PRIVATE_SKILL_ROOTS

The link target stands outside `.skilled/skills/`. A symlink target outside `.skilled/skills/` needs a containing folder in `SPECKIT_PRIVATE_SKILL_ROOTS` [SOURCE: fork/AGENTS.md:130]. The folder name stands in that variable next to the git-ignored link [SOURCE: specs/context/decisions/review-notes.md:14]. For advisor processes in a session, set `SPECKIT_PRIVATE_SKILL_ROOTS` to the root of the repository, the folder that contains the link target [SOURCE: fork/AGENTS.md:130].

---

## 4. THE DETECTION METADATA

`graph-metadata.json` declares `"family": "sk-code"` [SOURCE: sk-code--holyarrs/graph-metadata.json:4]. It declares a top-level `surface_detection` block [SOURCE: sk-code--holyarrs/graph-metadata.json:6] with `"role": "specific"` [SOURCE: sk-code--holyarrs/graph-metadata.json:8], a non-blank `label` of `HOLYARRS` [SOURCE: sk-code--holyarrs/graph-metadata.json:7] and marker arrays. The arrays are `pathMarkers` [SOURCE: sk-code--holyarrs/graph-metadata.json:9], `fileMarkers` [SOURCE: sk-code--holyarrs/graph-metadata.json:15] and `contentMarkers` [SOURCE: sk-code--holyarrs/graph-metadata.json:19]. All three arrays hold entries, and the hub detects the surface from them [SOURCE: sk-code--holyarrs/references/feature-catalog/features--routing-references-and-checks.md:90].

---

## 5. THE FILE LABEL ROW

One regression row in `file-labels.json` names `app/frontend/package.json` and requires the `HOLYARRS` label for it [SOURCE: sk-code--holyarrs/file-labels.json:2-5]. The root metadata contract allows no extra key in `graph-metadata.json`, so the rows live in their own file next to it. The named file stands in the repository [SOURCE: app/frontend/package.json:1].

---

## 6. THE SKILL'S OWN CHECKS

- `scripts/detect-workspace-surface.cjs` reads the `surface_detection` block from `graph-metadata.json` [SOURCE: sk-code--holyarrs/scripts/detect-workspace-surface.cjs:29-31]. It prints the label when a path or file marker exists in the project, and `null` otherwise [SOURCE: sk-code--holyarrs/scripts/detect-workspace-surface.cjs:45]. It refuses to run when `SKILLED_ROOT` is not set [SOURCE: sk-code--holyarrs/scripts/detect-workspace-surface.cjs:25-26].
- `scripts/check-file-labels.cjs` reads the regression rows from `file-labels.json` [SOURCE: sk-code--holyarrs/scripts/check-file-labels.cjs:22-24]. It prints one JSON line per named file with the labels it gets [SOURCE: sk-code--holyarrs/scripts/check-file-labels.cjs:65]. It refuses to run when `SKILLED_ROOT` is not set [SOURCE: sk-code--holyarrs/scripts/check-file-labels.cjs:14-15].

Run both from the root of the repository:

```sh
SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .
SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .
```

The first prints `HOLYARRS`. The second prints a JSON line per file and exits non-zero when a required label is missing.

---

## 7. WHAT RUNS AND WHAT NEVER RUNS

No `--fix` script and no hub guard runs in `.skilled` for this skill [SOURCE: sk-code--holyarrs/sk-code-app/SKILL.md:84]. The reason is that git ignores `.skilled/`, so a `--fix` run there drops files that git cannot restore.

The leaf manifest does run. `bash fork/check-skills.sh --write sk-code--holyarrs` writes `leaf-manifest.json` [SOURCE: fork/check-skills.sh:9-11]. A hub carries no `leaf-aliases.json`, so the script skips it [SOURCE: fork/check-skills.sh:72-74]. The generator runs on a throwaway copy of the skill, never in `.skilled` [SOURCE: fork/check-skills.sh:37-40]. Never edit `leaf-manifest.json` by hand [SOURCE: sk-code--holyarrs/changelog/v0.1.9.0.md:39-40].

The skill's own scripts check it, and `bash fork/check-skills.sh` runs the strict skill checks [SOURCE: specs/context/decisions/shared-decisions.md:236-237].
