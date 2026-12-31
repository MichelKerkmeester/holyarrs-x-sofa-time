# TitleTabs

The tabs of a title page.

![TitleTabs, dark](title-tabs-dark.jpg)

![TitleTabs, light](title-tabs-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Molecule |
| Code | [TitleTabs.svelte](../../../source/watch-page/app/lib/ui/TitleTabs.svelte) |
| In the app today | [Released form](../../../../design-system/components/molecules/title-tabs/README.md) |

## When to use it

- Moving between the parts of one title.
- A tab can show a count beside its word.

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `tabs` | `TitleTabItem[]` | Yes | none |
| `value` | `TitleTab` | Yes | none |
| `onchange` | `(v: TitleTab) => void` | Yes | none |
| `fallback` | `TitleTab` | No | `'overview'` |
| `landing` | `(node: HTMLElement) => void \| { destroy: () => void }` | No | none |
| `testid` | `string` | No | `'own-tabs'` |
| `label` | `string` | No | none |
