---
title: "SettingsLinks"
description: "A boxed list of links to related settings pages."
layer: "molecules"
component: "SettingsLinks"
file: "app/frontend/src/lib/ui/SettingsLinks.svelte"
---

# SettingsLinks

A boxed list of links to related settings pages, each with an optional note and a status chip.

![SettingsLinks gallery](settings-links.png)

![SettingsLinks states](../../../states/molecules/settings-links-states.png)

The states picture shows rest and hover, with three chip tones on their own rows.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Single part |
| Svelte component | `SettingsLinks` |
| Code | `../../../../app/frontend/src/lib/ui/SettingsLinks.svelte` |
| Follows | Own design |

## When to use it

Use it at the end of a settings page to point at the pages that belong with it. Each link can carry a note and a status word.

## Anatomy

The part is a boxed list of links. Each link holds a label, an optional note, an optional status chip and a chevron.

## States

- Hover paints the link row with the surface color.
- A tone of `ok` reads OK, `wait` reads Check, and any other tone reads Problem.
- Rows after the first carry a divider line.

## Behaviour

The list takes the label Related pages unless a label is passed. Links run through the app path helper, so they keep the base path.

## Keyboard and screen reader

The links are native anchors, so Tab and Enter work with no own key handling. The list carries its label as an accessible name, and the chevron is decorative.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `links` | `{ href: string; label: string; note?: string; tone?: string }[]` | Yes | none |
| `label` | `string` | No | `t('ui.settingsLinks.relatedPages')` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--r-btn` | `calc(10px * var(--radius-scale))` | `calc(10px * var(--radius-scale))` |
| `--r-panel` | `calc(16px * var(--radius-scale))` | `calc(16px * var(--radius-scale))` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--t-headline` | `600 1rem / 1.35 var(--font-ui)` | `600 1rem / 1.35 var(--font-ui)` |
| `--t-subhead` | `500 .8125rem / 1.35 var(--font-ui)` | `500 .8125rem / 1.35 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/routes/settings/parts/+page.svelte`
- `app/frontend/src/routes/settings/sign-in/+page.svelte`
<!-- component-pages:where-used:end -->
