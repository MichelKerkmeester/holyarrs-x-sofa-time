---
title: "VersionRoutingFields"
description: "Where one version's downloads go: its downloader and category."
layer: "molecules"
component: "VersionRoutingFields"
file: "app/frontend/src/lib/ui/VersionRoutingFields.svelte"
---

# VersionRoutingFields

Two optional fields that say which downloader and category a version's downloads go to.

![VersionRoutingFields gallery](version-routing-fields.png)

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Single part |
| Svelte component | `VersionRoutingFields` |
| Code | `../../../../app/frontend/src/lib/ui/VersionRoutingFields.svelte` |
| Follows | Own design |

## When to use it

Use it in a version edit form under the version name. The version list itself comes from [version-rows](../version-rows/README.md).

## Anatomy

The part holds two labelled fields. The first is a select for the downloader, and the second is a text input for the category. Each field carries a hint line under it.

## States

- The downloader value zero reads Automatic and uses the normal routing.
- A downloader that was removed falls back to zero when the fields load.
- An empty category leaves the downloader's own category in charge.

## Behaviour

The downloader list is read from the server each time the dialog opens. The category input caps at 64 characters and turns off autocomplete, capitalization and spellcheck.

## Keyboard and screen reader

Both fields are native labelled controls, so Tab and the arrow keys work with no own key handling. Each label is tied to its control with a for and id pair built from the `id` prop.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `id` | `string` | Yes | none |
| `downloader` | `number` | No | `$bindable(0)` |
| `category` | `string` | No | `$bindable('')` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
This part uses no tokens.
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/movies/MovieVersions.svelte`
- `app/frontend/src/lib/shows/ShowVersions.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

Call the exported `load` function when the dialog opens, after setting both values. Both props are bindable.
