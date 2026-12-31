---
title: "ConnectHelp"
description: "A link to the Connect page row that explains a failed test."
layer: "atoms"
component: "ConnectHelp"
file: "app/frontend/src/lib/ui/ConnectHelp.svelte"
---

# ConnectHelp

A small link that opens the Connect page row explaining why a test failed.

![ConnectHelp gallery](connect-help.png)

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `ConnectHelp` |
| Code | `../../../../app/frontend/src/lib/ui/ConnectHelp.svelte` |
| Follows | Own design |

## When to use it

Use it next to a test result that failed, so the reader can look up the cause.

## Anatomy

The part is one small link with the words `How to fix it`. It sits right of the failing line with a small gap.

## States

- No matching help row means the part renders nothing.
- A matching line yields a link to the docs page.

## Behaviour

The link opens the Connect guide section on fixing a failed test. A text fragment scrolls that page to the row for the failed name.

## Keyboard and screen reader

Tab reaches the link and Enter opens it. It opens a new tab with `rel` set to noopener. Its link text comes from the message files.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `text` | `string \| null` | No | `''` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
This part uses no tokens.
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/sources/SourceCheck.svelte`
- `app/frontend/src/routes/settings/downloaders/+page.svelte`
- `app/frontend/src/routes/settings/media-servers/+page.svelte`
- `app/frontend/src/routes/settings/sources/+page.svelte`
- `app/frontend/src/routes/settings/sources/[id]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Only address lines with a clear failure get a link.
- The helper matches the failed name and picks the row.
