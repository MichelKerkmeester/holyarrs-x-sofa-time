# Mark as watched

The Watched button, which asks what you watched and when, and later holds what you can still change.

![Mark as watched, dark](mark-as-watched-dark.jpg)

![Mark as watched, light](mark-as-watched-light.jpg)

![Mark as watched, phone, dark](mark-as-watched-phone-dark.jpg)

![Mark as watched, phone, light](mark-as-watched-phone-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [MarkAsWatched.svelte](../../../source/watch-page/app/lib/variants/mark-sheet/MarkAs.svelte) |

## When to use it

- The actions of a show or a movie.
- A check on a row or a poster marks one episode at once and does not use it.
- The days to pick stand in [Calendar.svelte](../../../source/watch-page/app/lib/variants/mark-sheet/Calendar.svelte).

## Steps

| Step | What it shows |
| --- | --- |
| Before marking | The next episode, the season or the whole show, then just now, the release date or a day you pick. The button names what it will mark |
| A movie | Only the question when |
| Marked | The icon is filled. Change date, Watched again and Not watched |
| Not watched | A question first, which names the date you lose |
| A show with episodes left | The first question again, for the next episode |

## Forms

| Screen | Looks like |
| --- | --- |
| Wide | A panel under the button |
| Phone | A sheet that closes like the sheet of a [Menu](../menu/README.md) |

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `name` | `string` | Yes | none |
| `film` | `boolean` | No | `false` |
| `pending` | `boolean` | No | `false` |

## Where it is used

- [Large card](../../organisms/watch-hero/README.md), an organism
