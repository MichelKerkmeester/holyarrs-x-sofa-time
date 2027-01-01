# ProgressBar

A thin bar that shows how far something is.

![ProgressBar, dark](progress-bar-dark.jpg)

![ProgressBar, light](progress-bar-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Atom |
| Code | [ProgressBar.svelte](../../../source/watch-page/app/lib/ui/ProgressBar.svelte) |
| In the app today | [Released form](../../../../design-system/components/atoms/progress-bar/README.md) |

## When to use it

- How much of a show you watched, in white or black.
- How far a download is, in blue.
- The bar ends in a check at 100 percent.

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `value` | `number` | Yes | none |
| `label` | `string` | Yes | none |
| `showValue` | `boolean` | No | `false` |
| `size` | `'sm' \| 'md'` | No | `'md'` |
| `tone` | `'accent' \| 'info' \| 'ok' \| 'neutral'` | No | `'accent'` |
| `on` | `'surface' \| 'art'` | No | `'surface'` |

## Where it is used

- [Show row](../../organisms/show-row/README.md), an organism
- [Dropped shows](../../organisms/dropped-shows/README.md), an organism
- [Downloading panel](../../organisms/downloading-panel/README.md), an organism
- [Poster card](../../organisms/poster-card/README.md), an organism
- [Large card](../../organisms/watch-hero/README.md), an organism
