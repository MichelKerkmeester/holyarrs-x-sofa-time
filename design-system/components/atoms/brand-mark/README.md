---
title: "BrandMark"
description: "The HolyArrs mark drawn inline, so it takes the theme's logo colours."
layer: "atoms"
component: "BrandMark"
file: "app/frontend/src/lib/ui/BrandMark.svelte"
---

# BrandMark

The app mark drawn as inline SVG, so every theme colours it and a decoration can sit on it.

![BrandMark gallery](brand-mark.png)

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `BrandMark` |
| Code | `../../../../app/frontend/src/lib/ui/BrandMark.svelte` |
| Follows | Own design |

## When to use it

Use it in the sidebar, the loading screen or the theme editor preview.

## Anatomy

The mark is an inline svg with a diamond edge, angled fields and a star. Theme tokens colour every part of it. A hat and a personal decoration can sit on top.

## Variants

- `edge` draws or omits the diamond outline.
- `logo` overrides the theme hat for one mark.
- `at` chooses where a personal decoration may show.

## States

- Pointer and keys pass the mark by.
- The theme flag on the html element shows the hat.
- Reduced motion swaps the hat for a still picture.

## Keyboard and screen reader

There is no key handling in the mark. The svg is always hidden from readers. The mark is decorative, so a nearby word must name the app.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `size` | `number` | No | `28` |
| `edge` | `boolean` | No | `true` |
| `logo` | `string` | No | none |
| `at` | `'sidebar' \| 'loading' \| 'always'` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--logo-base` | `#1c1d21` | `#1c1d21` |
| `--logo-edge` | `rgb(58 61 68 / 0%)` | `#3a3d44` |
| `--logo-grey` | `#55585e` | `#55585e` |
| `--logo-red` | `#f23a2e` | `#f23a2e` |
| `--logo-star` | `#ffffff` | `#ffffff` |

Set in the part or at run time: `--logo-deco`, `--logo-deco-loading`, `--logo-deco-rot`, `--logo-deco-sidebar`, `--logo-deco-size`, `--logo-deco-x`, `--logo-deco-y`, `--logo-hat`, `--logo-hat-still`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/SigninBrand.svelte`
- `app/frontend/src/lib/accounts/options/logo/LogoMarks.svelte`
- `app/frontend/src/lib/accounts/options/logo/Prev.svelte`
- `app/frontend/src/lib/setup/ChooseArt.svelte`
- `app/frontend/src/lib/ui/OrbitMark.svelte`
- `app/frontend/src/routes/(frame)/Sidebar.svelte`
- `app/frontend/src/routes/+layout.svelte`
- `app/frontend/src/routes/invite/[token]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Each mark clips its fields with its own generated id.
- The decoration is a background picture, never inline svg.
