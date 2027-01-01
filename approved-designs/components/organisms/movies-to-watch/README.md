# Movies to watch

The first six movies of your Watchlist, each with one button or its state.

![Movies to watch, dark](movies-to-watch-dark.jpg)

![Movies to watch, light](movies-to-watch-light.jpg)

![Movies to watch, phone, dark](movies-to-watch-phone-dark.jpg)

![Movies to watch, phone, light](movies-to-watch-phone-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [MoviesToWatch.svelte](../../../source/watch-page/app/lib/requests/MoviesToWatch.svelte) |

## When to use it

- Under the Downloading panel on a wide screen, where it grows to the foot of the list.
- On a phone it is a row of posters that scrolls sideways.

## Forms

| Set | Looks like |
| --- | --- |
| `layout="panel"` | A card with small posters, as beside the list |
| `layout="row"` | Two [Movie cards](../movie-card/README.md) side by side, as on a phone |

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `layout` | `'panel' \| 'row'` | Yes | none |
| `limit` | `number` | No | `6` |
| `oncount` | `(n: number) => void` | No | none |
