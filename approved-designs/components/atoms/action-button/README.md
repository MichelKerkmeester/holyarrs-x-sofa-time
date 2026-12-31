# ActionButton

A button for the actions of a title, made to stand on a picture.

![ActionButton, dark](action-button-dark.jpg)

![ActionButton, light](action-button-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Atom |
| Code | [ActionButton.svelte](../../../source/watch-page/app/lib/ui/ActionButton.svelte) |
| In the app today | [Released form](../../../../design-system/components/atoms/action-button/README.md) |

## When to use it

- The actions on the large picture of a title.
- Put several of them in a [ControlGroup](../../molecules/control-group/README.md).

## Forms

| Prop | Looks like | Use it for |
| --- | --- | --- |
| `primary` | Red | Getting something |
| `watch` | Soft green, filled play icon | Watching now |
| `pill` | Icon and words | The second action |
| None | Round icon | All other actions |
| `pressed` | White circle, filled icon | An action that is set |

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `icon` | `IconName` | Yes | none |
| `glyph` | `Snippet` | No | none |
| `tipAt` | `'below' \| 'above-start'` | No | `'below'` |
| `label` | `string` | Yes | none |
| `caption` | `string` | No | none |
| `short` | `string` | No | none |
| `href` | `string` | No | none |
| `target` | `'_blank'` | No | none |
| `primary` | `boolean` | No | `false` |
| `watch` | `boolean` | No | `false` |
| `pill` | `boolean` | No | `false` |
| `pressed` | `boolean` | No | none |
| `busy` | `boolean` | No | `false` |
| `type` | inherited | No | `'button'` |
| `class` | inherited | No | `''` |

## Where it is used

- [ControlGroup](../../molecules/control-group/README.md), a molecule
- [Large card](../../organisms/watch-hero/README.md), an organism
