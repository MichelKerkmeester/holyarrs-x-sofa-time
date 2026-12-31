---
title: "Isolated"
description: "A sentence whose path parts render left to right inside right-to-left text."
layer: "atoms"
component: "Isolated"
file: "app/frontend/src/lib/ui/Isolated.svelte"
---

# Isolated

Text that keeps paths and file names left to right, each in its own bdi element, inside right-to-left sentences.

![Isolated gallery](isolated.png)

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `Isolated` |
| Code | `../../../../app/frontend/src/lib/ui/Isolated.svelte` |
| Follows | Own design |

## When to use it

Use it for any sentence that embeds a folder path or a file name.

## Anatomy

The part splits the text at invisible isolate marks. Each marked run renders inside its own left-to-right element. The rest of the sentence stays as plain text.

## States

It takes no input of its own. It only changes how a sentence renders.

## Keyboard and screen reader

Keys find nothing to do here. The isolated runs keep their left-to-right order for readers. This keeps slashes and dots of a path in place in right-to-left text.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `text` | `string` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
This part uses no tokens.
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/mediafiles/FileCheck.svelte`
- `app/frontend/src/lib/mediafiles/TidyFolders.svelte`
- `app/frontend/src/lib/ui/Sheet.svelte`
- `app/frontend/src/routes/library/import-files/+page.svelte`
- `app/frontend/src/routes/library/import/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The marks are the unicode isolates U+2066 and U+2069.
