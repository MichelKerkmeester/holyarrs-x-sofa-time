# View menu

One button that holds every view of a list.

![View menu, dark](view-switch-dark.jpg)

![View menu, light](view-switch-light.jpg)

![View menu, phone, dark](view-switch-phone-dark.jpg)

![View menu, phone, light](view-switch-phone-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [ViewSwitch.svelte](../../../source/watch-page/app/lib/mediafiles/ViewSwitch.svelte) |

## When to use it

- Beside the filter and the sort.
- Shelves is for a phone only.
- The choice stays on the account. Below the views stands what Watch opens with.

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `view` | `Any` | Yes | none |
| `options` | `Any[]` | Yes | none |
| `wide` | `boolean` | Yes | none |
| `onpick` | `(v: Any) => void` | Yes | none |
| `tail` | `MenuItem[]` | No | `[]` |
