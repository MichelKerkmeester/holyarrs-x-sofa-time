---
title: "SegmentedControl"
description: "A radio group shown as a pill with a sliding thumb."
layer: "molecules"
component: "SegmentedControl"
file: "app/frontend/src/lib/ui/SegmentedControl.svelte"
---

# SegmentedControl

A radio group drawn as one pill with a thumb that slides to the chosen option.

![SegmentedControl gallery](segmented-control.png)

![SegmentedControl states](../../../states/molecules/segmented-control-states.png)

The states picture shows rest, hover, focused, chosen and disabled, with the small, wrap and fit forms on their own rows.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Single part |
| Svelte component | `SegmentedControl` |
| Code | `../../../../app/frontend/src/lib/ui/SegmentedControl.svelte` |
| Follows | Own design |

## When to use it

Use it for a two to four way switch like a density or a layout pick. A longer list of named options uses [choice-bar](../choice-bar/README.md), and one toggle uses [chip](../chip/README.md).

## Anatomy

The part is one pill bar with a thumb that slides under the chosen segment. Each segment is a radio button with an optional icon.

## Variants

- The `wrap` prop lets long name sets wrap onto more rows, and the thumb hides.
- The `fit` prop sizes each segment to its label, and the bar can scroll sideways.
- The default bar gives every segment an equal column.

## Sizes

- The `sm` size drops the segment height from 30 to 28 pixels.
- Touch screens raise the segments to 38 pixels, and 34 for `sm`.
- Phones with touch also grow an invisible hit area of 44 pixels.

## States

- The chosen segment turns bold and dark, and the thumb sits under it.
- A disabled segment fades and cannot be picked.
- When the value matches no option, the thumb hides and the first segment takes the tab stop.
- Hover lightens an unchosen segment on devices with a mouse.

## Behaviour

The thumb slides with a spring and re-measures when the bar resizes or the fonts load. Labels reserve their bold width, so picking never shifts the columns. In right-to-left the thumb slide follows the writing direction.

## Keyboard and screen reader

The bar is a radiogroup named by the `label` prop, and each segment is a radio. Only the chosen segment is in the tab order, or the first when no value matches.

Arrow keys move the pick and wrap around, Home and End jump to the ends, and disabled segments are skipped. Focus follows the pick.

The `announce` prop writes the chosen word into a polite live region.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `options` | `{ value: T; label: string; icon?: IconName; disabled?: boolean }[]` | Yes | none |
| `value` | `T` | No | `$bindable()` |
| `label` | `string` | Yes | none |
| `size` | `'sm' \| 'md'` | No | `'md'` |
| `testid` | `string` | No | none |
| `wrap` | `boolean` | No | `false` |
| `fit` | `boolean` | No | `false` |
| `announce` | `(label: string) => string` | No | none |
| `onchange` | `(v: T) => void` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--dur` | `240ms` | `240ms` |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--ease-spring` | `var(--ease-out)` | `var(--ease-out)` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--r-btn` | `calc(10px * var(--radius-scale))` | `calc(10px * var(--radius-scale))` |
| `--seg-thumb` | `var(--surface-1)` | `#5a5a5f` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--t-subhead` | `500 .8125rem / 1.35 var(--font-ui)` | `500 .8125rem / 1.35 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |

Set in the part or at run time: `--dir`, `--i`, `--n`, `--seg-hit`, `--seg-pad`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/Account.svelte`
- `app/frontend/src/lib/accounts/ThemeAddSheet.svelte`
- `app/frontend/src/lib/accounts/ThemeEditor.svelte`
- `app/frontend/src/lib/accounts/ThemeOptions.svelte`
- `app/frontend/src/lib/accounts/options/background/BgOptions.svelte`
- `app/frontend/src/lib/accounts/options/effects/EffectsOptions.svelte`
- `app/frontend/src/lib/accounts/options/logo/LogoOptions.svelte`
- `app/frontend/src/lib/discover/HideSheet.svelte`
- `app/frontend/src/lib/downloads/HistoryFilterWin.svelte`
- `app/frontend/src/lib/downloads/OwnTraits.svelte`
- `app/frontend/src/lib/health/LogsView.svelte`
- `app/frontend/src/lib/mediafiles/LibraryCards.svelte`
- `app/frontend/src/lib/mediafiles/LibrarySortFilter.svelte`
- `app/frontend/src/lib/mediafiles/StorageGroups.svelte`
- `app/frontend/src/lib/mediaservers/PlexPlayback.svelte`
- `app/frontend/src/lib/migrate/BeforeSheet.svelte`
- `app/frontend/src/lib/migrate/ItemsSheet.svelte`
- `app/frontend/src/lib/sources/ConnectBridge.svelte`
- `app/frontend/src/lib/sources/SuggestedSites.svelte`
- `app/frontend/src/lib/updates/InApp.svelte`
- `app/frontend/src/routes/(home)/+page.svelte`
- `app/frontend/src/routes/(home)/DemoHome.svelte`
- `app/frontend/src/routes/+layout.svelte`
- `app/frontend/src/routes/calendar/+page.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/downloads/history/+page.svelte`
- `app/frontend/src/routes/explore/+page.svelte`
- `app/frontend/src/routes/library/deleted/+page.svelte`
- `app/frontend/src/routes/library/import-files/+page.svelte`
- `app/frontend/src/routes/library/stats/+page.svelte`
- `app/frontend/src/routes/people/[id]/+page.svelte`
- `app/frontend/src/routes/popular/+page.svelte`
- `app/frontend/src/routes/search/+page.svelte`
- `app/frontend/src/routes/search/SearchTypes.svelte`
- `app/frontend/src/routes/settings/appearance/+page.svelte`
- `app/frontend/src/routes/settings/downloaders/+page.svelte`
- `app/frontend/src/routes/settings/pick-rules/+page.svelte`
- `app/frontend/src/routes/settings/pick-rules/[id]/+page.svelte`
- `app/frontend/src/routes/settings/users/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

The value is bindable, so a parent can read the pick without the `onchange` callback.
