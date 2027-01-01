# Menu

A list of actions or choices that opens from a button.

![Menu, dark](menu-dark.jpg)

![Menu, light](menu-light.jpg)

![Menu, phone, dark](menu-phone-dark.jpg)

![Menu, phone, light](menu-phone-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [Menu.svelte](../../../source/watch-page/app/lib/ui/Menu.svelte) |
| In the app today | [Released form](../../../../design-system/components/organisms/menu/README.md) |

## When to use it

- Actions that are used less often.
- An entry that takes something away is rose and stands last.
- Set `title` and `sub` to name the title and the episode in the sheet of a phone.
- The sheet is [MenuSheet.svelte](../../../source/watch-page/app/lib/ui/MenuSheet.svelte). The menu opens it by itself.

## Forms

| Screen | Looks like |
| --- | --- |
| Wide | A panel under the button, with the rows, corners and round checks of the [Filter](../filter/README.md) |
| Phone | A sheet with the same entries and room for a thumb |

## A sheet on a phone

| What you do | What happens |
| --- | --- |
| Pull down on the handle, the title or the content | The sheet follows the finger. Past 30 percent of its height, or after a flick, it closes |
| Let go earlier | It springs back, and no entry is pressed |
| Pull down in a list that is scrolled | The list scrolls back first |
| Tap beside the sheet | It closes |
| Use a screen reader | A close button that does not show |
| Keep it open | The bar with the clock takes the dark colour of the page behind the sheet |

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `label` | `string` | Yes | none |
| `title` | `string` | No | none |
| `sub` | `string` | No | none |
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
- [Movie card](../../organisms/movie-card/README.md), an organism
- [Large card](../../organisms/watch-hero/README.md), an organism
