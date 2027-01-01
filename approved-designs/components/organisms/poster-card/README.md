# Poster card

One show as a poster, with the same words, bar and button as the list row.

![Poster card, dark](poster-card-dark.jpg)

![Poster card, light](poster-card-light.jpg)

![Poster card, phone, dark](poster-card-phone-dark.jpg)

![Poster card, phone, light](poster-card-phone-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [PosterCard.svelte](../../../source/watch-page/app/lib/variants/poster-cell/F.svelte) |

## When to use it

- The poster view of the Watch page.
- The list view uses the [Show row](../show-row/README.md).
- Its frame, [Frame.svelte](../../../source/watch-page/app/lib/variants/poster-cell/Frame.svelte), is shared with the [Movie card](../movie-card/README.md).

## The check on the poster

| State | Looks like |
| --- | --- |
| Not set | A ring in half white, with a slight blur inside |
| Set | A solid white circle |

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `show` | `UpNextShow` | Yes | none |
| `canDownload` | `boolean` | No | `false` |
| `searching` | `boolean` | No | `false` |
| `ondownload` | `(show: UpNextShow) => Promise<void> \| void` | No | none |
| `pending` | `boolean` | No | `false` |
| `ontick` | `(show: UpNextShow, episodes: PlayEpisode[]) => void` | No | none |
| `ondrop` | `(show: UpNextShow) => void` | No | none |
| `dropping` | `boolean` | No | `false` |
| `watchHref` | `string` | No | none |
| `onact` | `(show: UpNextShow, act: RowAct) => void` | No | none |
