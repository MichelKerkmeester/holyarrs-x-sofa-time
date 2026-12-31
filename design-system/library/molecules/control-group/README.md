# ControlGroup

A row of buttons that belong together, with one height and one gap.

![ControlGroup, dark](control-group-dark.webp)

![ControlGroup, light](control-group-light.webp)

| Fact | Value |
| --- | --- |
| Layer | Molecule |
| Code | [ControlGroup.svelte](../../../approved/watch-page/source/app/lib/ui/ControlGroup.svelte) |

## When to use it

- The main actions of a title.
- Set `labels` to put one word under each icon.
- Set `lead` to let the first button fill the row on a phone.

## Variants

| Set | Looks like |
| --- | --- |
| `on="art"` | Glass, for a row over a picture |
| `labels` | See-through icons with a word under them |

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `on` | `'page' \| 'art'` | No | `'page'` |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | No | `'md'` |
| `align` | `'start' \| 'center' \| 'end'` | No | `'start'` |
| `lead` | `boolean` | No | `false` |
| `labels` | `boolean` | No | `false` |
| `children` | `Snippet` | Yes | none |

## Where it is used

- [Large card](../../organisms/watch-hero/README.md), an organism
