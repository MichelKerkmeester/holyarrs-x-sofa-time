# Show in the other views

One show in the compact, small poster, picture or shelf view.

![Show in the other views, dark](watch-item-dark.jpg)

![Show in the other views, light](watch-item-light.jpg)

![Show in the other views, phone, dark](watch-item-phone-dark.jpg)

![Show in the other views, phone, light](watch-item-phone-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [WatchItem.svelte](../../../source/watch-page/app/lib/mediafiles/WatchItem.svelte) |

## When to use it

- The list uses the [Show row](../show-row/README.md) and the posters use the [Poster card](../poster-card/README.md). The other four views use this one.

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `kind` | `Exclude<ExtraView, 'shelves'>` | Yes | none |
| `show` | `UpNextShow` | Yes | none |
| `canDownload` | `boolean` | No | `false` |
| `searching` | `boolean` | No | `false` |
| `ondownload` | `(show: UpNextShow) => Promise<void> \| void` | No | none |
| `pending` | `boolean` | No | `false` |
| `ontick` | `(show: UpNextShow, episodes: PlayEpisode[]) => void` | No | none |
| `ondrop` | `(show: UpNextShow) => void` | No | none |
| `dropping` | `boolean` | No | `false` |
