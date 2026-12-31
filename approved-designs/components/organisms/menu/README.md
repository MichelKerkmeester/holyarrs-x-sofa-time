# Menu

A list of actions or choices that opens from a button.

![Menu, dark](menu-dark.jpg)

![Menu, light](menu-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [Menu.svelte](../../../source/watch-page/app/lib/ui/Menu.svelte) |
| In the app today | [Released form](../../../../design-system/components/organisms/menu/README.md) |

## When to use it

- Actions that are used less often.
- An entry that takes something away is rose and stands last.

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `label` | `string` | Yes | none |
| `short` | `string` | No | none |
| `items` | `MenuItem[]` | Yes | none |
| `icon` | `IconName` | No | none |
| `text` | `string` | No | none |
| `trigger` | `Snippet` | No | none |
| `variant` | `'icon' \| 'button' \| 'row'` | No | `'icon'` |
| `raised` | `boolean` | No | `false` |
| `hue` | `'get' \| 'ok' \| 'info' \| 'wait' \| 'soon' \| 'fail'` | No | none |
| `size` | `'sm' \| 'md'` | No | none |
| `align` | `'start' \| 'end'` | No | `'end'` |
| `placement` | `'below' \| 'above'` | No | `'below'` |
| `width` | `number` | No | `220` |
| `open` | `boolean` | No | `$bindable(false)` |
| `tabindex` | `number` | No | none |
| `portal` | `boolean` | No | `true` |
| `panelClass` | `string` | No | `''` |
| `head` | `Snippet` | No | none |

## Where it is used

- [StateButton](../../atoms/state-button/README.md), an atom
- [Show row](../../organisms/show-row/README.md), an organism
- [Poster card](../../organisms/poster-card/README.md), an organism
- [Large card](../../organisms/watch-hero/README.md), an organism
