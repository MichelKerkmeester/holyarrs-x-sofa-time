---
title: "TitleCast"
description: "A cast and crew shelf for a title page, with a full list sheet."
layer: "organisms"
component: "TitleCast"
file: "app/frontend/src/lib/ui/TitleCast.svelte"
---

# TitleCast

A shelf of cast and crew for a title page that opens a sheet with the full list.

![TitleCast gallery](title-cast.png)

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `TitleCast` |
| Code | `../../../../app/frontend/src/lib/ui/TitleCast.svelte` |
| Follows | Own design |

## When to use it

Use it in the cast block of a movie or show page.

## Anatomy

- A shelf of person circles, twelve at most, each with a name and a role line.
- A see-all button opens a sheet with the full list in a grid.
- Actors show their characters. Crew show their job roles.

## States

- While loading, a busy section shows a row of circle placeholders.
- An empty answer shows a short note instead of the shelf.
- A failed answer shows nothing at all.
- A live update keeps the old cast until the new answer arrives.

## Behaviour

The list loads once per title and drops answers that arrive late. The sheet lists everyone, while the shelf stops at twelve.

## Keyboard and screen reader

- The loading section carries aria-busy and a loading label.
- Each circle is a link to the person page, named by the person.
- The shelf and the sheet handle their own keys. This part adds none.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `titleId` | `number` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
This part uses no tokens.
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/shows/ShowPage.svelte`
- `app/frontend/src/routes/library/[id]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Person circles come from `PersonCircle.svelte`. The type lives in `people.ts`.
