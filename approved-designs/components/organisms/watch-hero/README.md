# Large card

The show you watched last, on a picture that runs to the edges of the page.

![Large card, dark](watch-hero-dark.jpg)

![Large card, light](watch-hero-light.jpg)

![Large card, phone, dark](watch-hero-phone-dark.jpg)

![Large card, phone, light](watch-hero-phone-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [UpNextHero.svelte](../../../source/watch-page/app/lib/mediafiles/UpNextHero.svelte) |

## When to use it

- The top of the Watch page, once.
- Download leads. When the episode is on the server, Watch now leads.

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `show` | `UpNextShow` | Yes | none |
| `actions` | `Snippet<[UpNextShow]>` | No | none |
| `more` | `Snippet<[UpNextShow]>` | No | none |
| `pending` | `boolean` | No | `false` |
| `ontick` | `(show: UpNextShow, episodes: PlayEpisode[]) => void` | No | none |
| `ondrop` | `(show: UpNextShow) => void` | No | none |
| `dropping` | `boolean` | No | `false` |
