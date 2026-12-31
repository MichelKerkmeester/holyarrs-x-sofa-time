---
title: "FolderPopup"
description: "The setup folder browser as a pop-up dialog."
layer: "organisms"
component: "FolderPopup"
file: "app/frontend/src/lib/ui/FolderPopup.svelte"
---

# FolderPopup

The folder browser as a modal pop-up: focus moves in, Tab stays in, Escape closes and focus returns to the opener.

![FolderPopup gallery](folder-popup.png)

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `FolderPopup` |
| Code | `../../../../app/frontend/src/lib/ui/FolderPopup.svelte` |
| Follows | Own design |

## When to use it

Use it when a folder field needs the browser without leaving the form.

## Anatomy

- A fixed overlay with a dimmed, blurred backdrop button.
- A glass panel holds the FolderBrowse inside.

## States

The backdrop dims and blurs the page behind the panel. A press on it closes the pop-up.

## Keyboard and screen reader

- The overlay is a dialog with aria-modal and the title as its label.
- Focus moves to the first control on open and returns to the opener on close.
- Tab and Shift+Tab cycle inside the pop-up. Escape closes it.
- The trap skips the backdrop button, which stays out of the tab order.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `title` | `string` | Yes | none |
| `hint` | `string` | No | `''` |
| `names` | `string[]` | No | `[]` |
| `current` | `string` | No | `''` |
| `onpick` | `(path: string) => void` | Yes | none |
| `onclose` | `() => void` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--radius-scale` | `1` | `1` |
| `--shade` | `#000` | `#000` |
| `--surface-1` | `#ffffff` | `#161618` |

Set in the part or at run time: `--g-line`, `--surface-1-solid`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/migrate/SetupChoose.svelte`
- `app/frontend/src/lib/ui/FolderField.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Pick Sheet for a modal step that is not a folder browser.
- The focus trap is local to this part, not shared.
