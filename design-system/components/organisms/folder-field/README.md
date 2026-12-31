---
title: "FolderField"
description: "A folder field of setup with a live check of what the app sees."
layer: "organisms"
component: "FolderField"
file: "app/frontend/src/lib/ui/FolderField.svelte"
---

# FolderField

A folder input that a person can type or pick in the browser, with a live check of what the app sees.

![FolderField gallery](folder-field.png)

![FolderField states](../../../states/organisms/folder-field-states.png)

The states picture shows rest, hover, focused, disabled and error on the folder field. The phone views show all but hover.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `FolderField` |
| Code | `../../../../app/frontend/src/lib/ui/FolderField.svelte` |
| Follows | Own design |

## When to use it

Use it for each folder row of the setup folders step.

## Anatomy

- One box holds the text input and up to three small buttons.
- The buttons browse, save and cancel, each with a label and a title.
- Under the box sits a live check of what the app sees at the path.

## States

- The box takes a bad border and an error line when the error prop is set.
- The save button stays disabled until the field has text.
- Focus within the box shows the focus ring on the box.

## Behaviour

The browse button opens a FolderPopup. A picked path fills the field and fires the input callback.

## Keyboard and screen reader

- Enter saves and Escape cancels when those callbacks exist.
- The input carries aria-invalid and aria-describedby when there is an error.
- The error line has the role alert.
- The input is labelled with the folder word and the row label.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `id` | `string` | Yes | none |
| `label` | `string` | Yes | none |
| `kind` | `string` | No | `''` |
| `hint` | `string` | No | `''` |
| `value` | `string` | No | `$bindable('')` |
| `error` | `string` | No | `''` |
| `disabled` | `boolean` | No | `false` |
| `oninput` | `() => void` | No | none |
| `onsave` | `() => void` | No | none |
| `oncancel` | `() => void` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--line-strong` | `rgb(0 0 0 / 16%)` | `rgb(255 255 255 / 18%)` |
| `--ok-text` | `#1a6e2e` | `#55b074` |
| `--r-card` | `calc(12px * var(--radius-scale))` | `calc(12px * var(--radius-scale))` |
| `--radius-scale` | `1` | `1` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |

Set in the part or at run time: `--bad-text`, `--g-bg`, `--g-line`, `--g-line-hover`, `--ink-ph`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/migrate/SetupChoose.svelte`
- `app/frontend/src/lib/setup/FolderParts.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The live check is the FolderSeen part under the box.
- Paths read left-to-right even in a right-to-left page.
