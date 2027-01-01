# Dropped shows

One line that names the shows you stopped watching, and folds open onto a row for each.

![Dropped shows, dark](dropped-shows-dark.jpg)

![Dropped shows, light](dropped-shows-light.jpg)

![Dropped shows, phone, dark](dropped-shows-phone-dark.jpg)

![Dropped shows, phone, light](dropped-shows-phone-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [DroppedShows.svelte](../../../source/watch-page/app/lib/variants/dropped-shows/F.svelte) |

## When to use it

- Under the Watch list, when at least one show is dropped.
- A row has the frame of the [Show row](../show-row/README.md), so bars and buttons of both lists stand in line.
- A row leaves out the bar or the episode when the server does not send them.

## Forms

| Screen | Looks like |
| --- | --- |
| Wide | Where you stopped and the date on one line |
| Narrow | Where you stopped on its own line above the date |
| Phone | Bring back fills the line |

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `titles` | `Row[]` | Yes | none |
| `count` | `number` | Yes | none |
| `failed` | `boolean` | No | `false` |
| `onback` | `(title: DroppedTitle) => void` | Yes | none |
| `onretry` | `() => void` | No | none |
