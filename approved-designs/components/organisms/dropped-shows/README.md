# Dropped shows

The shows you stopped watching, each with a button to bring it back.

![Dropped shows, dark](dropped-shows-dark.jpg)

![Dropped shows, light](dropped-shows-light.jpg)

![Dropped shows, phone, dark](dropped-shows-phone-dark.jpg)

![Dropped shows, phone, light](dropped-shows-phone-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [DroppedShows.svelte](../../../source/watch-page/app/lib/mediafiles/DroppedShows.svelte) |

## When to use it

- The Watch page, when at least one show is dropped.
- On a desktop set `panel`. It stands beside the list in a [Side panel](../side-panel/README.md) with the last two shows.
- On a phone it is a card above the list. View opens all of them in a sheet.

## All of them

| What | How |
| --- | --- |
| Order | By month, the newest first |
| Search | By title or month, from seven shows on |

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `panel` | `boolean` | No | `false` |
| `titles` | `Row[]` | Yes | none |
| `count` | `number` | Yes | none |
| `failed` | `boolean` | No | `false` |
| `onback` | `(title: DroppedTitle) => void` | Yes | none |
| `onretry` | `() => void` | No | none |
