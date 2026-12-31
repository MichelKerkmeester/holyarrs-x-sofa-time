---
title: "SettingGroup"
description: "A named group of rows inside a settings box."
layer: "molecules"
component: "SettingGroup"
file: "app/frontend/src/lib/ui/SettingGroup.svelte"
---

# SettingGroup

A fieldset with a legend that groups rows inside a settings card or side panel.

![SettingGroup gallery](setting-group.png)

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Single part |
| Svelte component | `SettingGroup` |
| Code | `../../../../app/frontend/src/lib/ui/SettingGroup.svelte` |
| Follows | Own design |

## When to use it

Use it to group related rows inside one settings card. A titled section over a card uses [settings-group](../settings-group/README.md), and one row uses [setting-row](../setting-row/README.md).

## Anatomy

The part is a fieldset with a legend and the grouped content. The legend carries the group label.

## States

The part is not interactive, so it has no states of its own. It only groups what is inside.

## Keyboard and screen reader

A fieldset and legend give the group its name for screen readers. A `tabindex` of minus one keeps the group out of the tab order, but a page can still focus it.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `label` | `string` | Yes | none |
| `id` | `string` | No | none |
| `testid` | `string` | No | none |
| `children` | `Snippet` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
This part uses no tokens.
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/downloads/AfterDownload.svelte`
- `app/frontend/src/routes/settings/downloaders/+page.svelte`
- `app/frontend/src/routes/settings/sources/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

The look comes from the shared settings content styles, not from this file.
