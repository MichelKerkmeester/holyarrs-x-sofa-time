# Popover

A button that opens a panel beside it.

![Popover, dark](popover-dark.jpg)

![Popover, light](popover-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [Popover.svelte](../../../source/watch-page/app/lib/ui/Popover.svelte) |
| In the app today | [Released form](../../../../design-system/components/organisms/popover/README.md) |

## When to use it

- A panel with words or a form.
- For a list of actions, use a [Menu](../menu/README.md).

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `label` | `string` | Yes | none |
| `short` | `string` | No | none |
| `icon` | `IconName` | No | none |
| `on` | `boolean` | No | `false` |
| `text` | `string` | No | none |
| `trigger` | `Snippet` | No | none |
| `variant` | `'icon' \| 'button' \| 'row'` | No | `'icon'` |
| `raised` | `boolean` | No | `false` |
| `hue` | `'get' \| 'ok' \| 'info' \| 'wait' \| 'soon' \| 'fail'` | No | none |
| `size` | `'sm' \| 'md'` | No | `'md'` |
| `align` | `'start' \| 'end'` | No | `'start'` |
| `placement` | `'below' \| 'above'` | No | `'below'` |
| `open` | `boolean` | No | `$bindable(false)` |
| `haspopup` | `'dialog' \| 'menu' \| 'listbox'` | No | `'dialog'` |
| `panelRole` | `'dialog' \| 'menu' \| 'none'` | No | `'dialog'` |
| `width` | `number` | No | `240` |
| `children` | `Snippet<[() => void]>` | Yes | none |
| `onopen` | `(panel: HTMLElement) => void` | No | none |
| `ontriggerkey` | `(e: KeyboardEvent) => void` | No | none |
| `tabindex` | `number` | No | none |
| `portal` | `boolean` | No | `false` |
| `panelClass` | `string` | No | `''` |
| `room` | `number` | No | `0` |
| `beside` | `() => HTMLElement \| null \| undefined` | No | none |
| `sheet` | `Snippet` | No | none |

## Where it is used

- [Menu](../../organisms/menu/README.md), an organism
- [Filter](../../organisms/filter/README.md), an organism
- [Mark as watched](../../organisms/mark-as-watched/README.md), an organism
