# Library pills

The way through Library on the phone: Watch, Movies, TV shows, Music, Calendar and Lists.

![Library pills, phone, dark](library-pills-phone-dark.jpg)

![Library pills, phone, light](library-pills-phone-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [LibraryNav.svelte](../../../source/watch-page/app/routes/%28frame%29/LibraryNav.svelte) |

## When to use it

- The top of every page under Library.
- Over the picture of Watch the pills are [Glass](../../tokens/glass/README.md). On the other pages they are solid.

## Sizes

| What | Size |
| --- | --- |
| The pill you see | 2rem high |
| The tap area | 3rem high. It touches the next one, so there is no dead space between two pills |

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `items` | `NavItem[]` | Yes | none |
| `path` | `string` | Yes | none |
| `link` | `(href: string) => string` | Yes | none |
| `lists` | `boolean` | Yes | none |
