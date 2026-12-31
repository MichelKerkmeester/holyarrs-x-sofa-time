---
title: "MoreOptions"
description: "A collapsible section that hides rarely used settings."
layer: "molecules"
component: "MoreOptions"
file: "app/frontend/src/lib/ui/MoreOptions.svelte"
---

# MoreOptions

A details section that keeps rarely used settings out of the way until opened.

![MoreOptions gallery](more-options.png)

![MoreOptions states](../../../states/molecules/more-options-states.png)

The states picture shows rest and hover for the options fold.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Single part |
| Svelte component | `MoreOptions` |
| Code | `../../../../app/frontend/src/lib/ui/MoreOptions.svelte` |
| Follows | Own design |

## When to use it

Use it at the bottom of a settings card for the options most people never change. A group that is always visible uses [setting-group](../setting-group/README.md).

## Anatomy

The part is a details element with a summary and a body. The summary holds a chevron and the label, and the body holds the hidden content.

## States

- The section starts closed.
- The chevron turns down while the section is open.
- Hover darkens the label.

## Behaviour

Reduced motion removes the chevron transition. The `id` prop lands on the details element.

## Keyboard and screen reader

The summary is natively focusable, so Tab reaches it and Enter or Space toggles the section. The chevron flips in a right-to-left language, and the label carries the name.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `children` | `Snippet` | Yes | none |
| `label` | `string` | No | `t('ui.moreOptions.label')` |
| `id` | `string` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--t-headline` | `600 16px / 1.35 var(--font-ui)` | `600 16px / 1.35 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/routes/settings/api/+page.svelte`
- `app/frontend/src/routes/settings/parts/+page.svelte`
- `app/frontend/src/routes/settings/sign-in/+page.svelte`
- `app/frontend/src/routes/settings/subtitles/+page.svelte`
- `app/frontend/src/routes/settings/this-app/+page.svelte`
- `app/frontend/src/routes/settings/users/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

The label defaults to the words More options, and `label` overrides them.
