# Movie card

One movie of your Watchlist as a poster, in the frame of the poster card.

![Movie card, dark](movie-card-dark.jpg)

![Movie card, light](movie-card-light.jpg)

![Movie card, phone, dark](movie-card-phone-dark.jpg)

![Movie card, phone, light](movie-card-phone-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [MovieCard.svelte](../../../source/watch-page/app/lib/variants/poster-cell/Movie.svelte) |

## When to use it

- The row of movies on a phone.
- It has no episode and no bar. A movie that is not out yet has no check.
- The dots hold the same actions as those of a show. Remove from Watchlist takes the place of Drop show.

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `item` | `ListItem` | Yes | none |
| `name` | `string` | Yes | none |
| `href` | `string` | No | none |
| `poster` | `string \| null` | No | none |
| `action` | `'download' \| 'request' \| null` | No | none |
| `onpress` | `(item: ListItem, action: 'download' \| 'request') => void` | No | none |
| `ontick` | `(item: ListItem) => void` | No | none |
| `onremove` | `(item: ListItem) => void` | No | none |
