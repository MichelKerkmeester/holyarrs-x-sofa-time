# Part preview

The preview mounts one part from `components.json` on a plain page, so a capture can photograph it without the app. The address names the part, the theme and the mode, such as `?part=Button&theme=dark&states=1`.

## Galleries

A fixture in `fixtures/<layer>.ts` holds the sample props of one part. `--apply --parts` photographs every part into `components/<layer>/<gallery>/<gallery>.png`. See `../scripts/README.md` for the capture.

## States tables

A part whose code shows states or variants can name a second picture. The fixture field `states` describes a labelled table. One row holds each variant. One states row holds each main variant, with one column per state.

- `views` is `all` for four views or `modes` when the phone form equals the desktop form.
- `columns` names the states, rest excepted. A column takes `pseudo`, `press`, `focus` or `props`, and optional `margin`, `wait`, `phone` and `control`.
- `rows` names the variants, each with `props` and optional `backdrop` and `width`.
- `stateRows` names the states rows. Each takes `props` and optional `columns`, `cells`, `backdrop` and `width`.
- `excuses` maps `state:<name>` or `value:<prop>=<value>` to a reason, for what no picture can show.

The props of one cell merge from the fixture, then the row, then the column, then the cell. Hover, pressed and focused come from a real pointer and keyboard. The other states come from real props.

A row that belongs on art draws its own backdrop, and a row can ask for a width.

### Worked example

The Button fixture names five state columns and six variant rows:

```ts
states: {
	views: 'all',
	columns: [
		{ name: 'hover', pseudo: 'hover' },
		{ name: 'pressed', press: true },
		{ name: 'focused', focus: true },
		{ name: 'disabled', props: { disabled: true } },
		{ name: 'busy', props: { busy: true } }
	],
	rows: [
		{ name: 'primary', props: { variant: 'primary', size: 'md' } },
		{ name: 'secondary', props: { variant: 'secondary', size: 'md' } }
	],
	stateRows: [{ name: 'primary', props: { variant: 'primary', size: 'md' } }]
}
```

The capture photographs each cell and joins the sheet, with a sidecar that records the rows, the props and the cell rectangles. The sheet stands at `states/<layer>/<gallery>-states.png`, outside `components/`, so the gallery count stays one picture per part.

## The check

`--check` fails when the code shows a state or a value that neither the picture lists nor the fixture excuses. A state cell equal to its rest cell, pixel for pixel, fails too.

Parts without a table yet are listed as still to do. `--strict` fails on them, so one layer can land before the next.

## Pictures of real works

A part that shows a title or a person uses a real public work. Its picture is a local file under `art/`, so a capture never asks the outside. The block on outside requests stays on during every capture.

The atoms name Dune: Part Two and Timothée Chalamet, with their poster and profile picture.
