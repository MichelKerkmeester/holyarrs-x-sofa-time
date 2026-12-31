---
title: "StatusDot"
description: "The one status dot of a Library title."
layer: "atoms"
component: "StatusDot"
file: "app/frontend/src/lib/ui/StatusDot.svelte"
---

# StatusDot

A single colored dot for a title state: green for have, pulsing blue for downloading, red for failed, grey for missing.

![StatusDot gallery](status-dot.png)

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `StatusDot` |
| Code | `../../../../app/frontend/src/lib/ui/StatusDot.svelte` |
| Follows | Own design |

## When to use it

Use it where a row needs a state mark without words.

A state with a word uses [StatusPill](../../molecules/status-pill/README.md). A moving glyph uses [StatusIcon](../status-icon/README.md). A small chip uses [Badge](../badge/README.md).

## Anatomy

The dot is one 10px circle with a flat fill. The tone sets the colour. It carries no word of its own.

## Variants

- `have` fills green for a title you hold.
- `part` fills the wait colour for partial hold.
- `downloading` fills blue and pulses.
- `failed` fills red.
- Any other tone falls back to faint grey.

## States

- No input changes the dot.
- The downloading dot pulses while it waits.
- Reduced motion holds the dot still.

## Keyboard and screen reader

No key reaches the dot. Readers never hear the dot itself. A word next to it must carry the state.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `tone` | `string` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--fail` | `#d70015` | `#ff6961` |
| `--info` | `#0071e3` | `#409cff` |
| `--ok` | `#248a3d` | `#2d8449` |
| `--text-faint` | `#8e8e93` | `#7c7c80` |
| `--wait` | `#b25000` | `#ffb340` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/ui/StatusCard.svelte`
- `app/frontend/src/lib/ui/StatusLabel.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The source names the grey default as the missing state.
