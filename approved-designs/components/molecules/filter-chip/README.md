# FilterChip

A small label for a filter that is on, with a cross that takes it off.

![FilterChip, dark](filter-chip-dark.jpg)

![FilterChip, light](filter-chip-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Molecule |
| Code | [FilterChip.svelte](../../../source/watch-page/app/lib/ui/FilterChip.svelte) |

## When to use it

- Above a list, one for each filter that is on.
- The tap area is larger than the label.

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `label` | `string` | Yes | none |
| `onremove` | `() => void` | Yes | none |

## Where it is used

- [Filter](../../organisms/filter/README.md), an organism
