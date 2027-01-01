# Library parts guide

This guide shows where each redrawn part comes from and how to bring in the next one. The parts are a design today. They join the approved components when the owner approves them, and the app when its page is built.

## When to use it

Read this guide before you redraw a shared part or take a form from Untitled UI or HeroUI. The [visual language guide](../design-system/guides/visual-language.md) explains why these two are the base.

## Where things stand

- The design files stand in `specs/016-build-loop/001-graph/design/variant-up-next-hero/src/app/lib/` on the design branch.
- They have the same paths as the files in `app/frontend/src/lib/`, so each one can replace its released file.
- Each approved part has a folder in [components/](components/README.md), with a README, its pictures and a link to its code.
- Untitled UI was read at commit `f5d49de` of `untitleduico/react`.
- HeroUI was read at version 3.2.9, commit `ed313eb` of `heroui-inc/heroui`.

## Part map

Paths of Untitled UI start in `components/`. Paths of HeroUI start in `packages/styles/components/`.

| Our part | Untitled UI | HeroUI | What we took |
|----------|-------------|--------|--------------|
| `Button` | `base/buttons/button.tsx` | `button.css` | Order of the variants, sizes, pill and soft button |
| `IconButton`, `ActionButton` | `base/buttons/button.tsx` | `button.css` | Same height as the button beside it, round form |
| `Popover`, `Menu` | `base/dropdown/dropdown.tsx` | `dropdown.css`, `menu-item.css` | Even inset, round panel and rows, rose row for taking away |
| `Filter` | `base/dropdown/dropdown.tsx` | `dropdown.css` | Search field above a long list, round checks, a foot with the number of shows |
| `SegmentedControl` | `base/button-group/button-group.tsx` | `tabs.css`, `button-group.css` | See-through track with a raised pill. `icons` shows icons alone, `look="bright"` marks the picked one with a solid circle |
| `.ui-bar` | `base/button-group/button-group.tsx` | `button-group.css` | Sort and view on one line with a hairline between them |
| `StateButton` | `base/buttons/button.tsx`, `base/badges/badges.tsx` | `button.css`, `chip.css` | The state of a title as a button, in the soft colour of its label |
| `TitleTabs` | `application/tabs/tabs.tsx` | `tabs.css` | Count beside the word, pill tabs |
| `StatusPill`, `StatusLabel` | `base/badges/badges.tsx` | `chip.css` | Dot with words, soft field in the same hue |
| `ProgressBar` | `base/progress-indicators/progress-indicators.tsx` | `progress-bar.css` | Two heights, round ends |

## The three layers

1. `core/tokens.css` holds every raw colour. Each hue has a base, a `-fill`, a `-soft` and a `-text` form.
2. `ui/controls.css` turns tokens into control values, such as `--ctl-fill` and `--ctl-track`. It also maps `data-hue` to one hue.
3. A part reads only control values and the hue. It never names a raw colour.

A row over a picture sets `data-on="art"`. The control values turn to glass there, so no part needs a second form.

## Sizes

The sizes come from Untitled UI, in rem. They stand in one table at the top of `controls.css`, and every control reads them there.

| Size | Height | Side | Gap | Icon | Words |
|------|--------|------|-----|------|-------|
| `xl` | 3rem | 1.375rem | .5rem | 1.25rem | 1rem |
| `lg` | 2.75rem | 1.25rem | .5rem | 1.25rem | 1rem |
| `md` | 2.25rem | 1rem | .375rem | 1.25rem | .875rem |
| `sm` | 2rem | .875rem | .375rem | 1rem | .875rem |

The side is .125rem wider than theirs, because our ends are round.

Menus, tabs, the switch and status pills take their insets and gaps from the same source. The picture tool names a button whose icon stands too close to its words.

## Colour meanings

| Hue | Token | Meaning | Not for |
|-----|-------|---------|---------|
| Red | `--accent` | Gets something | Failures or deleting |
| White, black on a light page | `--inverse` | The picked one of a few, such as the view | Download, watch it now |
| Green | `--ok` | Done, on the server or watch it now | Something still running |
| Blue | `--info` | Running now | Links |
| Amber | `--wait` | Waits for something | Failures |
| Violet | `--soon` | Not out yet | Decoration |
| Rose | `--fail` | Went wrong or takes something away | Download |

The hues share one lightness and one strength in OKLCH, so no hue shouts over another. A new hue takes the same two values:

- Solid: lightness 0.50 with strength 0.115. Red may be stronger, because it leads.
- Base on dark: lightness 0.72 with strength 0.11. Words on dark: lightness 0.82 with strength 0.075.
- Amber is the exception. It is a light gold with dark words, because a dark amber turns brown.

Download is solid red (`variant="primary"`) in every place. Its icon shows in the large card only, a list has the word alone.

Watch it now is soft green with a solid play icon (`variant="watch"`), in the look of the label On server.

## The state of a title

A list shows a state as a button, never as a label beside buttons. Use `StateButton` for that. It takes the colour from the same table as `StatusPill`.

| What a press can do | Set | Looks like |
|---------------------|-----|------------|
| Choose, such as pause or cancel | `items` | Soft button with an arrow down |
| Play the title | `watch` and `href` | Soft green with a solid play icon |
| Open the title | `href` | Soft button with the word alone |

- A menu entry that stops something has `destructive`. It is rose and stands last.
- Give the buttons of one list the same width, so they stand in line.
- Keep the word short: Stalled, not Download stalled. `aria` holds the full sentence.
- Keep `StatusPill` for a place where a press does nothing.
- `Menu` takes `hue` and `size` too, for another coloured button with a menu.

## Icons with a word

`ControlGroup` with `labels` gives every icon button in it a second form: see-through, with one word under the icon. Its base is the action row of Disney+.

- The first button leads and keeps its own form. On a phone it fills the row and the icons share the row under it.
- `ActionButton`, `IconButton`, `Popover` and `Menu` take the form by themselves. Set `short` to one word, such as Plex or Watched.
- The full label stays for screen readers.
- The icons stand close to the leading button. The empty sides of an icon field are the space between the icons, so the row adds almost none.
- The look stands once, as `.ui-stack` in `controls.css`. It covers the mouse, the keyboard, a press, switched on, busy and off.
- Use it for the main actions of a title. Keep round icon buttons in list rows.

## Icons

Every icon is from Phosphor, in the app and in the designs. [The icon list](../design-system/assets/icons.md) maps each name and says how to add one.

A thing that is not set is an outline in the bold weight. A thing that is set has the fill weight, such as a favourite, a list or a watched title.

The star of a rating is filled too, and so is the play icon on every button, such as Plex and Trailer.

Watched is a check in a circle, so it can fill. It stays white when it is set. Download is a cloud with an arrow.

In a round button, Watched starts as a plain check. It turns into the filled check in a circle when it is set. So a circle never stands inside a circle.

## Add or redraw a part

1. Look for a part of ours that already does the job. Add a variant there before you make a new part.
2. Read the form in both libraries at the commits above. Take structure and spacing, never code or raw colours.
3. Keep the name and the props of our part. Add an optional prop with a default when you need more.
4. Use control values only. Add a new one to `controls.css` when two parts need it.
5. Show it before and after on the part sheet, in light and dark, on desktop and phone.
6. Check that words reach a contrast of 4.5 to 1 on their field, with the mouse on it too.
7. Wait for the yes of the owner. Then give the part its folder in `components/`, in the same commit as the approved source.
8. Move the file into the app when its page is built, and change its part page there too.

## What to check when the parts move into the app

- `ActionButton` with `primary` is red now. Callers that get nothing need `watch` or `pill`, such as Trailer, In library, Open artist and Filmography.
- The classic and tint themes hold their own rules for `.ui-btn` and `.ui-act`.
- A theme that sets `--fail` or `--ok` keeps its own colour, and the soft forms follow it.
- `PillButton`, `Chip` and `FilterChips` still have the old form. Redraw them before the pages that use them.

## Related

- [The visual language guide](../design-system/guides/visual-language.md) explains modes, tiers and flags.
- [The controls guide](../design-system/guides/controls.md) explains the released controls.
- [The token guide](../design-system/guides/tokens.md) explains tiers, aliases and overrides.
