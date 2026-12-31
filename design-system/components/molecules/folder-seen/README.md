---
title: "FolderSeen"
description: "What the app sees in a setup folder, or that it cannot see it."
layer: "molecules"
component: "FolderSeen"
file: "app/frontend/src/lib/ui/FolderSeen.svelte"
---

# FolderSeen

A live line that says how many title folders a setup folder holds, or that the app cannot see it.

![FolderSeen gallery](folder-seen.png)

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Single part |
| Svelte component | `FolderSeen` |
| Code | `../../../../app/frontend/src/lib/ui/FolderSeen.svelte` |
| Follows | Own design |

## When to use it

Use it under a folder field during setup, so a typo shows at once. It answers what the app sees in the folder, not what the folder should hold.

## Anatomy

The part is one line with a small icon and a count of found folders. When the app cannot see the folder, a longer missing message replaces the count.

## States

- While the answer is pending, nothing renders.
- A path that is not absolute renders nothing either.
- A found folder shows a check icon and the count in the ok color.
- An unreadable folder shows the missing message in the fail color.

## Behaviour

The part waits 350 milliseconds after the path stops changing, then asks the server. Only the newest answer counts, and an answer for an older path stays hidden.

The count word follows the `kind` prop, so a movie folder reads movies found.

## Keyboard and screen reader

There is nothing to focus here, and no key does anything. The line carries the status role, so a screen reader announces the answer when it arrives.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `path` | `string` | Yes | none |
| `kind` | `string` | No | `''` |
| `id` | `string` | No | `''` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--fail-text` | `#b3000f` | `var(--fail)` |
| `--ok-text` | `#1a6e2e` | `#55b074` |
| `--t-footnote` | `500 .75rem / 1.3 var(--font-ui)` | `500 .75rem / 1.3 var(--font-ui)` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/ui/FolderField.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

It calls `/migrate/folders` with the path and an empty names list. The `id` prop prefixes the test ids, seen and missing.
