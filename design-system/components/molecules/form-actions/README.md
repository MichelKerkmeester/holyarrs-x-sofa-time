---
title: "FormActions"
description: "The one button row of every edit panel and side panel."
layer: "molecules"
component: "FormActions"
file: "app/frontend/src/lib/ui/FormActions.svelte"
---

# FormActions

The shared button row of edit panels: extra actions on the left, Cancel and the primary button on the right.

![FormActions gallery](form-actions.png)

![FormActions states](../../../states/molecules/form-actions-states.png)

The states picture shows rest, busy and disabled, with the danger form on its own row.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Compound part |
| Svelte component | `FormActions` |
| Code | `../../../../app/frontend/src/lib/ui/FormActions.svelte` |
| Follows | Own design |

## When to use it

Use it at the foot of every form, so the buttons sit in the same place everywhere. The buttons themselves come from [button](../../atoms/button/README.md).

## Anatomy

The part is one row with two ends. Extra actions sit on the left, and Cancel with the primary button sit on the right.

## Variants

- The `start` slot holds extra actions on the left, such as Test or Remove.
- The `children` slot adds buttons just before Cancel.
- The `primary` slot adds a last button that does not submit.
- Without a `save` label, the row keeps only the buttons it is given.

## States

- The save button disables when `disabled` or `busy` is set.
- The `danger` prop turns the save button into the destructive variant.

## Behaviour

- Inside a sheet footer the row drops its top margin and spans the width.
- On phones the end buttons share the row, with the primary button last.
- The right end uses a logical margin, so it flips in right-to-left.

## Keyboard and screen reader

No key handling lives here, because every control is a native button. The save button submits the surrounding form, or the one named by `form`. Cancel is a plain button and asks the `oncancel` callback.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `save` | `string` | No | none |
| `form` | `string` | No | none |
| `disabled` | `boolean` | No | `false` |
| `busy` | `boolean` | No | `false` |
| `danger` | `boolean` | No | `false` |
| `saveTestid` | `string` | No | none |
| `oncancel` | `() => void` | No | none |
| `cancelLabel` | `string` | No | none |
| `start` | `Snippet` | No | none |
| `primary` | `Snippet` | No | none |
| `children` | `Snippet` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--s-5` | `1.25rem` | `1.25rem` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/Account.svelte`
- `app/frontend/src/lib/accounts/NewPeopleCard.svelte`
- `app/frontend/src/lib/sources/SignInSheet.svelte`
- `app/frontend/src/routes/settings/ai/+page.svelte`
- `app/frontend/src/routes/settings/alerts/+page.svelte`
- `app/frontend/src/routes/settings/downloaders/+page.svelte`
- `app/frontend/src/routes/settings/library-folders/+page.svelte`
- `app/frontend/src/routes/settings/media-servers/+page.svelte`
- `app/frontend/src/routes/settings/move/+page.svelte`
- `app/frontend/src/routes/settings/outside-lists/+page.svelte`
- `app/frontend/src/routes/settings/pick-rules/+page.svelte`
- `app/frontend/src/routes/settings/schedules/+page.svelte`
- `app/frontend/src/routes/settings/sign-in/+page.svelte`
- `app/frontend/src/routes/settings/sources/+page.svelte`
- `app/frontend/src/routes/settings/users/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

The cancel word defaults to Cancel, and `cancelLabel` overrides it. The `saveTestid` prop marks the save button for tests.
