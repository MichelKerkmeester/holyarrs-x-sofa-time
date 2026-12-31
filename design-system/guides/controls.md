# Controls guide

This guide explains the shared controls and their real states. It covers buttons, picks, fields, focus, press scaling, the control looks, questions and toasts.

## When to use it

Read this guide before a change touches a control or a message. Use the shared part instead of a new control. Every part page lists the props, so this guide states the rules behind them.

## Buttons

[Button](../components/atoms/button/README.md) is the one action control. It renders as a link when given an `href` while enabled.

| Fact | Button |
| --- | --- |
| Variants | `primary`, `secondary`, `plain`, `destructive` |
| Default variant | `secondary` |
| Sizes | `lg`, `md`, `sm` |
| Default size | `md` |
| Icons | `icon` and `iconAfter` take an icon name |
| Busy | `busy` shows a spinner and sets `aria-busy` |
| Width | `full` stretches to the full width |

`primary` fills with `--accent-fill`. `secondary` fills with `--surface-2`. `plain` draws no fill. `destructive` lays a `--fail` tint behind `--fail-text`, so reserve it for actions that lose something.

[IconButton](../components/atoms/icon-button/README.md) takes an `icon` and a `label`, and both are required. The label reads aloud and shows as a tooltip.

| Fact | IconButton |
| --- | --- |
| Variants | `plain`, `tinted`, `filled`, `glass` |
| Default variant | `plain` |
| Sizes | `sm`, `md`, `lg` |
| Default size | `md` |
| Extras | `badge` shows a count, `href` renders a link |

One icon alone uses IconButton. A floating glass action uses [ActionButton](../components/atoms/action-button/README.md).

## Picks and filters

[Chip](../components/molecules/chip/README.md) is a pill toggle with an optional count, note and remove button. It sets `aria-pressed` when it takes a selected state.

[SegmentedControl](../components/molecules/segmented-control/README.md) shows one choice among options as a segmented row. Arrow keys wrap around, Home and End jump to the ends, and segments that cannot be picked are stepped over.

[ChoiceBar](../components/molecules/choice-bar/README.md) shows radio pills in a `radiogroup`. It swaps the arrow keys in right-to-left text, so the keys follow what the eye sees.

[FilterChips](../components/molecules/filter-chips/README.md) shows a filter pill group. Each pill sets `aria-pressed`, so a screen reader hears the filter state.

## Fields

[Field](../components/atoms/field/README.md) wraps a label, an input slot, a hint, an error and a unit. The label links to the input by its `id`, so clicking the label focuses the field. A required field shows a star that screen readers skip.

`.input` in `app/frontend/src/app.css` styles text fields. `.input[aria-invalid='true']` marks a field with an error. `.switch` styles a toggle from a hidden input and a `.sw` track.

A coarse pointer raises the minimum height of `.input` to the tap size that `--tap` holds. This lets a finger land on the field.

## Focus and disabled

One shared focus ring serves every control. `app.css` draws it with the `--focus-ring` token on `:focus-visible` for links, buttons, inputs, selects, textareas, summaries and tab stops.

The ring follows the keyboard. `app/frontend/src/routes/(frame)/focus.ts` sets `data-input` to `keyboard` or `pointer` on the root element. `app.css` hides the ring while the last move was a pointer, because a clicked field already shows focus.

A disabled control dims with the `--disabled-opacity` token. Each mode sets its own value, so the dim stays readable in light and dark.

## Press and control looks

The `press` action in `app/frontend/src/lib/core/motion.ts` scales a control down while it is held. It sets `data-press` and `data-pressed` plus an inline scale per kind. The kinds are `button`, `round`, `card` and `row`.

A pointer press and the Space or Enter key both press a control. Release comes on pointer up, pointer leave, pointer cancel, key up or blur.

This way a lost pointer never leaves a control stuck down.

The tokens `--press`, `--press-round` and `--press-card` hold the press scales. The CSS falls back to `--press` when the action set no inline scale. Reduced motion removes the press scale, so nothing shrinks.

The `data-controls` blocks in `tokens.css` switch the control look. Modern sets no flag, so nothing changes.

Square sets `data-controls` and zeroes the radii for flat square controls with crisp edges.

Classic sets `data-controls='classic'` and adds the old desktop set on top. It adds bevels, hard offset shadows that press in, and a dotted focus outline for keyboard users.

Edges are rings or recoloured borders, so no size moves.

## Questions

`app/frontend/src/lib/ui/ask.svelte.ts` asks a yes or no question inside the app, in place of the browser confirm box. Use it for Remove, Restore, Stop and similar actions.

`ask(message, opts)` resolves true for yes and false for cancel or close. `choose` also resolves null when the sheet closed, so neither button ran.

The `yes` option names the action on the button, such as Remove or Restore. Name the button with the action itself, so the person reads what will happen.

The `no` option names the second button. The `danger` option paints the yes button red for actions that lose something. Use red only when the action loses data, so red keeps its warning meaning.

## Toasts

`app/frontend/src/lib/core/toasts.svelte.ts` shows short pop-up messages and keeps a history for the alerts panel. The frame draws them in `app/frontend/src/routes/(frame)/ToastList.svelte`.

The tones are `ok`, `fail`, `info` and `warn`. An action such as Undo rides on the toast as a label and a run function.

A toast stays 6000ms by default. A failure stays for the longer of 8000ms and 3000ms plus 60ms per character, so long text can be read.

At most two toasts show on screen, six wait behind them and fifty stay in the panel. A repeat of a toast on screen only bumps its count and restarts its timer.

Hover or focus holds the timer, and the toast lets go only when neither holds it. This gives the person time to read and to reach an action.

The list reads out politely. `ToastList.svelte` sets `role="status"` and `aria-live="polite"` on the toast area, so a screen reader announces each toast without interrupting.

An `href` on a toast opens a path from its row in the alerts list. The pop-up itself shows no button for it, so the pop-up stays short.

## Rules

- Use the shared part instead of a new control, so states stay consistent.
- Name a yes button with the action itself, so the person reads what will happen.
- Paint a button red only when the action loses data, so red keeps its meaning.
- Hold a toast on hover or focus, so reading never races the timer.

## Related

- [The visual language guide](visual-language.md) explains tokens, themes and flags.
- [The sizes guide](sizes-and-zoom.md) explains type, space and zoom.
- [START.md](../START.md) leads to the right part for a change.
- [The icon list](../assets/icons.md) lists every icon name a control may take.
