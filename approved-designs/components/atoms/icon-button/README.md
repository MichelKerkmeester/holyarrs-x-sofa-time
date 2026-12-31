# IconButton

A round button with an icon alone.

![IconButton, dark](icon-button-dark.jpg)

![IconButton, light](icon-button-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Atom |
| Code | [IconButton.svelte](../../../source/watch-page/app/lib/ui/IconButton.svelte) |
| In the app today | [Released form](../../../../design-system/components/atoms/icon-button/README.md) |

## When to use it

- A common action beside a button with words.
- Always give it a `label`, which shows as a hint and is read aloud.

## States

| State | What changes |
| --- | --- |
| Not set | Icon as a bold outline |
| Set | The same icon, filled |
| Watched | A plain check turns into the filled check in a circle |

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `icon` | `IconName` | Yes | none |
| `label` | `string` | Yes | none |
| `short` | `string` | No | none |
| `variant` | `'plain' \| 'tinted' \| 'filled' \| 'glass'` | No | `'plain'` |
| `size` | `'sm' \| 'md' \| 'lg'` | No | `'md'` |
| `href` | `string` | No | none |
| `badge` | `number` | No | `0` |
| `tooltip` | `boolean` | No | `true` |
| `tipSide` | `'below' \| 'below-end' \| 'above' \| 'right'` | No | `'below'` |
| `type` | inherited | No | `'button'` |
| `class` | inherited | No | `''` |
| `node` | `HTMLElement` | No | `$bindable()` |

## Where it is used

- [ControlGroup](../../molecules/control-group/README.md), a molecule
