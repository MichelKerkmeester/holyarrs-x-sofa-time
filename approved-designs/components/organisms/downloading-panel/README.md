# Downloading panel

The running downloads of the shows on the page, with a bar for each.

![Downloading panel, dark](downloading-panel-dark.jpg)

![Downloading panel, light](downloading-panel-light.jpg)

![Downloading panel, phone, dark](downloading-panel-phone-dark.jpg)

![Downloading panel, phone, light](downloading-panel-phone-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [DownloadingPanel.svelte](../../../source/watch-page/app/lib/mediafiles/DownloadingPanel.svelte) |

## When to use it

- Beside the list on a wide screen.
- On a phone it stands under the large card. Set `compact` there, which shows two downloads and puts the link beside the heading.

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `rows` | `DownloadRow[]` | Yes | none |
| `shows` | `UpNextShow[]` | Yes | none |
| `compact` | `boolean` | No | `false` |
