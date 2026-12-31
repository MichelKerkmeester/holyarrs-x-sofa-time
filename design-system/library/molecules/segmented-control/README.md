# SegmentedControl

A switch between two to four choices.

![SegmentedControl, dark](segmented-control-dark.webp)

![SegmentedControl, light](segmented-control-light.webp)

| Fact | Value |
| --- | --- |
| Layer | Molecule |
| Code | [SegmentedControl.svelte](../../../approved/watch-page/source/app/lib/ui/SegmentedControl.svelte) |
| In the app today | [Released form](../../../components/molecules/segmented-control/README.md) |

## When to use it

- Changing the view, such as posters or a list.
- Use a [Menu](../../organisms/menu/README.md) for more than four choices.

## Looks

| Set | Looks like |
| --- | --- |
| Nothing | A raised pill in a sunk field |
| `icons` and `look="bright"` | Icons alone, the picked one in a solid circle |

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `options` | `{ value: T; label: string; icon?: IconName; disabled?: boolean }[]` | Yes | none |
| `value` | `T` | No | `$bindable()` |
| `label` | `string` | Yes | none |
| `size` | `'sm' \| 'md'` | No | `'md'` |
| `testid` | `string` | No | none |
| `wrap` | `boolean` | No | `false` |
| `fit` | `boolean` | No | `false` |
| `icons` | `boolean` | No | `false` |
| `look` | `'track' \| 'bright'` | No | `'track'` |
| `announce` | `(label: string) => string` | No | none |
| `onchange` | `(v: T) => void` | No | none |
