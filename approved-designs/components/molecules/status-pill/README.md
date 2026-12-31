# StatusPill

A small label with a dot that names the state of a title.

![StatusPill, dark](status-pill-dark.jpg)

![StatusPill, light](status-pill-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Molecule |
| Code | [StatusPill.svelte](../../../source/watch-page/app/lib/ui/StatusPill.svelte) |
| In the app today | [Released form](../../../../design-system/components/molecules/status-pill/README.md) |

## When to use it

- A state in a place where a press does nothing.
- In a list, use a [StateButton](../../atoms/state-button/README.md).

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `kind` | `StatusKind` | Yes | none |
| `percent` | `number` | No | none |
| `label` | `string` | No | none |
| `on` | `'surface' \| 'art'` | No | `'surface'` |
| `compact` | `boolean` | No | `false` |
| `testid` | `string` | No | none |
