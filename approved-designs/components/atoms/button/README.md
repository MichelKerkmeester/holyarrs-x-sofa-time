# Button

A button with words, with or without an icon.

![Button, dark](button-dark.jpg)

![Button, light](button-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Atom |
| Code | [Button.svelte](../../../source/watch-page/app/lib/ui/Button.svelte) |
| In the app today | [Released form](../../../../design-system/components/atoms/button/README.md) |

## When to use it

- An action that needs a word, such as Download.
- A state of a title is a [StateButton](../state-button/README.md).
- An action over a picture is an [ActionButton](../action-button/README.md).

## Variants

| Variant | Looks like | Use it for |
| --- | --- | --- |
| `primary` | Solid red | Getting something |
| `watch` | Soft green, filled play icon | Watching now |
| `secondary` | Quiet field | The normal action |
| `soft` | Soft field in the colour of `hue` | An action with a meaning |
| `plain` | No field | Cancel |
| `destructive` | Soft rose | Taking something away |

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `variant` | `'primary' \| 'watch' \| 'soft' \| 'secondary' \| 'plain' \| 'destructive'` | No | `'secondary'` |
| `hue` | `Hue` | No | `'get'` |
| `size` | `'xl' \| 'lg' \| 'md' \| 'sm'` | No | `'md'` |
| `href` | `string` | No | none |
| `target` | `string` | No | none |
| `rel` | `string` | No | none |
| `icon` | `IconName` | No | none |
| `iconAfter` | `IconName` | No | none |
| `busy` | `boolean` | No | `false` |
| `full` | `boolean` | No | `false` |
| `type` | inherited | No | `'button'` |
| `disabled` | inherited | No | none |
| `children` | `Snippet` | Yes | none |
| `class` | inherited | No | `''` |

## Where it is used

- [NextAction](../../molecules/next-action/README.md), a molecule
- [Show row](../../organisms/show-row/README.md), an organism
- [Movies to watch](../../organisms/movies-to-watch/README.md), an organism
- [Dropped shows](../../organisms/dropped-shows/README.md), an organism
- [Large card](../../organisms/watch-hero/README.md), an organism
