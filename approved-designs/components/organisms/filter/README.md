# Filter

A button with the choices that make a list of shows shorter, and the choices that are on.

![Filter, dark](filter-dark.jpg)

![Filter, light](filter-light.jpg)

![Filter, phone, dark](filter-phone-dark.jpg)

![Filter, phone, light](filter-phone-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [WatchFilter.svelte](../../../source/watch-page/app/lib/mediafiles/WatchFilter.svelte) |

## When to use it

- Beside the sort and the view of a list.
- One choice per group. Each choice shows how many shows it leaves, and a choice that leaves none cannot be picked.
- The choices that are on stand under the heading, each with its own cross.

## Forms

| Screen | Looks like |
| --- | --- |
| Wide | A panel with a search field. It is as wide as its longest text, and never over 20rem |
| Low | With too little room over and under the button, the panel opens beside it and keeps its height |
| Phone | A sheet with groups that fold open. A closed group still says what is picked. It closes like the sheet of a [Menu](../menu/README.md) |

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `part` | `'button' \| 'chosen'` | Yes | none |
| `shows` | `UpNextShow[]` | Yes | none |
| `filter` | `FilterPick` | No | `$bindable()` |
| `listNames` | `Record<string, string>` | No | `{}` |
| `wide` | `boolean` | No | `true` |
| `onopen` | `() => void` | No | none |
| `open` | `boolean` | No | `$bindable(false)` |
| `button` | `boolean` | No | `true` |
