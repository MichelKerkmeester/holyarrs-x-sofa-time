---
title: "Confirm"
description: "A gate that asks for the password again before a sensitive action."
layer: "organisms"
component: "Confirm"
file: "app/frontend/src/lib/ui/Confirm.svelte"
---

# Confirm

A gate around sensitive content: it asks for the password again before the action, and shows the content otherwise.

![Confirm gallery](confirm.png)

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `Confirm` |
| Code | `../../../../app/frontend/src/lib/ui/Confirm.svelte` |
| Follows | Own design |

## When to use it

Use it around a danger zone or a secret that needs a fresh sign-in. It is a password prompt, not a yes or no question.

## Anatomy

- A hint line explains why the proof is needed.
- A password field with a visible label, plus a two-factor code field when the account has one.
- An error line appears under the fields when the check fails.
- A confirm button and an optional cancel button sit at the end.
- Without a needed proof, the part renders its children and nothing else.

## Variants

- A visit that skipped sign-in shows a link to the sign-in page instead of a field.
- An account without a password offers signing in again with its outside provider.
- The common case shows the password form.

## States

- The confirm button stays disabled until the password field has text.
- The typed password and code are cleared whether the check passes or fails.
- A failure shows the error line with the role alert.
- Success pushes an ok toast that says the sign-in is confirmed.

## Behaviour

The prompt scrolls into view when it opens away from its button. Set reveal to false to keep a prompt still that loads with the page.

## Keyboard and screen reader

- The password field has a visible label and points at the hint with aria-describedby.
- The error line carries role alert, so it is announced when it appears.
- A hidden username field helps password managers fill the form.
- The part adds no keys of its own. Enter submits the form.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `action` | `Sensitive` | Yes | none |
| `onCancel` | `() => void` | No | none |
| `reveal` | `boolean` | No | `true` |
| `children` | `Snippet` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
This part uses no tokens.
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/Account.svelte`
- `app/frontend/src/lib/accounts/AccountSecurity.svelte`
- `app/frontend/src/lib/accounts/MediaServerLink.svelte`
- `app/frontend/src/lib/accounts/SsoCard.svelte`
- `app/frontend/src/lib/arrapi/ApiKeysCard.svelte`
- `app/frontend/src/lib/downloads/DlTabsView.svelte`
- `app/frontend/src/lib/sources/ConnectBridge.svelte`
- `app/frontend/src/lib/updates/InApp.svelte`
- `app/frontend/src/routes/ai/+page.svelte`
- `app/frontend/src/routes/login/+page.svelte`
- `app/frontend/src/routes/settings/+layout.svelte`
- `app/frontend/src/routes/welcome/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- This part is a password prompt. Yes or no questions use ask and choose from `ask.svelte.ts`, which the frame draws.
- A finished action reports through the toasts of `toasts.svelte.ts`. An action that can be taken back carries its Undo button there.
- In Settings the same gate appears in a Sheet pop-up after a pressed button. It also stands in place of a page that could not load.
