# NextAction

The one button for the next episode of a show.

![NextAction, dark](next-action-dark.webp)

![NextAction, light](next-action-light.webp)

| Fact | Value |
| --- | --- |
| Layer | Molecule |
| Code | [NextAction.svelte](../../../approved/watch-page/source/app/lib/mediafiles/NextAction.svelte) |

## When to use it

- The list row and the poster card share it, so both say and do the same.
- It fills the width it gets.

## States

| State of the episode | Button |
| --- | --- |
| Not on the server | Download |
| Looking for it | Searching, with a menu |
| Coming in | Downloading, with a menu |
| Held back | Waiting, with a menu |
| Stuck | Stalled, with a menu |
| On the server | Watch |

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `show` | `UpNextShow` | Yes | none |
| `canDownload` | `boolean` | No | `false` |
| `searching` | `boolean` | No | `false` |
| `ondownload` | `(show: UpNextShow) => Promise<void> \| void` | No | none |
| `watchHref` | `string` | No | none |
| `onact` | `(show: UpNextShow, act: RowAct) => void` | No | none |

## Where it is used

- [Show row](../../organisms/show-row/README.md), an organism
- [Poster card](../../organisms/poster-card/README.md), an organism
