# StateButton

The state of a title as a button, in the colour of that state.

![StateButton, dark](state-button-dark.jpg)

![StateButton, light](state-button-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Atom |
| Code | [StateButton.svelte](../../../source/watch-page/app/lib/ui/StateButton.svelte) |

## When to use it

- A state in a list where a press can do something.
- Use a [StatusPill](../../molecules/status-pill/README.md) where a press does nothing.

## Variants

| Set | What a press does |
| --- | --- |
| `items` | Opens a menu, such as Pause and Cancel |
| `watch` and `href` | Plays the title |
| `href` | Opens the title |

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `kind` | `StatusKind` | Yes | none |
| `label` | `string` | No | none |
| `aria` | `string` | No | none |
| `title` | `string` | No | none |
| `sub` | `string` | No | none |
| `items` | `MenuItem[]` | No | `[]` |
| `watch` | `boolean` | No | `false` |
| `href` | `string` | No | none |
| `target` | `'_blank'` | No | none |
| `size` | `'sm' \| 'md'` | No | `'sm'` |

## Where it is used

- [NextAction](../../molecules/next-action/README.md), a molecule
