# Poster card

One show as a poster, with the same words, bar and button as the list row.

![Poster card, dark](poster-card-dark.webp)

![Poster card, light](poster-card-light.webp)

![Poster card, phone, dark](poster-card-phone-dark.webp)

![Poster card, phone, light](poster-card-phone-light.webp)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [PosterCard.svelte](../../../approved/watch-page/source/app/lib/variants/poster-cell/F.svelte) |

## When to use it

- The poster view of the Watch page.
- The list view uses the [Show row](../show-row/README.md).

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
