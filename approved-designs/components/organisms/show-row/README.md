# Show row

One show in the Watch list, with its next episode, how far you are and one button.

![Show row, dark](show-row-dark.jpg)

![Show row, light](show-row-light.jpg)

![Show row, phone, dark](show-row-phone-dark.jpg)

![Show row, phone, light](show-row-phone-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [UpNextRow.svelte](../../../source/watch-page/app/lib/mediafiles/UpNextRow.svelte) |

## When to use it

- The list view of the Watch page.
- The poster view uses the [Poster card](../poster-card/README.md).
- Its frame, [TitleRow.svelte](../../../source/watch-page/app/lib/mediafiles/TitleRow.svelte), is shared with the [Dropped shows](../dropped-shows/README.md).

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
