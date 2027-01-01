# Side panel

The card beside a list, with a heading, a count, rows and a link at the foot.

![Side panel, dark](side-panel-dark.jpg)

![Side panel, light](side-panel-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [SidePanel.svelte](../../../source/watch-page/app/lib/ui/SidePanel.svelte) |

## When to use it

- Every panel in the side column, so they look the same.
- A row is a [SidePanelRow](../../../source/watch-page/app/lib/ui/SidePanelRow.svelte), with a small poster, two lines and one button.

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `title` | `string` | Yes | none |
| `note` | `string` | Yes | none |
| `more` | `string` | Yes | none |
| `moreLabel` | `string` | No | none |
| `href` | `string` | No | none |
| `onmore` | `() => void` | No | none |
| `beside` | `boolean` | No | `false` |
| `grow` | `boolean` | No | `false` |
| `testid` | `string` | No | none |
| `children` | `Snippet` | No | none |
