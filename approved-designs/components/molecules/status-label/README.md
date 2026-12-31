# StatusLabel

The state of one row, such as an episode, with its own words.

![StatusLabel, dark](status-label-dark.jpg)

![StatusLabel, light](status-label-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Molecule |
| Code | [StatusLabel.svelte](../../../source/watch-page/app/lib/ui/StatusLabel.svelte) |
| In the app today | [Released form](../../../../design-system/components/molecules/status-label/README.md) |

## When to use it

- A row that picks its own words for a state.
- A state of a whole title is a [StatusPill](../status-pill/README.md).

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `tone` | `string` | Yes | none |
| `children` | `Snippet` | Yes | none |
