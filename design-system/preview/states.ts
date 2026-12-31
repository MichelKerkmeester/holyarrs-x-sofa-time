// Renders the states table of one part for the capture: one row per variant
// and one states row per main variant, each cell holding the part mounted
// with the props that show that row and column. The capture reads
// window.__statesMeta for the row names and props and measures the cells.
// Address: /design-system/preview/?part=Button&theme=dark&states=1
import { mount } from '/app/frontend/node_modules/svelte/src/index-client.js';

// The merge order for one cell's props, from the bottom up: the fixture's
// own props, then the row's, then the column's, then the cell's override.
// buildProps from main.ts puts the fixture's own values underneath.
export async function renderStates({ component, fixture, mod, target, buildProps, recordError }) {
	const spec = fixture.states;
	if (!spec) {
		recordError(`no states fixture for ${component.name}`);
		return;
	}
	// The capture names the view in the context it creates, and the page
	// reads the same media the part reads, so a phone context renders the
	// phone form.
	const phone = window.matchMedia('(pointer: coarse)').matches;
	// A column shows on a phone unless it says otherwise. Hover and press
	// come from a mouse, so they default to desktop only.
	const columns = [{ name: 'rest' }, ...(spec.columns ?? []).filter((c) => c.name !== 'rest')].filter((c) => {
		if (c.phone !== undefined) return c.phone;
		if (c.pseudo || c.press) return !phone;
		return true;
	});
	const colOf = (name) => columns.find((c) => c.name === name) ?? { name };
	const rows = [];
	for (const row of spec.rows ?? []) rows.push({ ...row, kind: 'variant', columnNames: ['rest'] });
	for (const row of spec.stateRows ?? []) {
		const names = row.columns ?? columns.map((c) => c.name);
		rows.push({ ...row, kind: 'states', columnNames: names.filter((n) => columns.some((c) => c.name === n)) });
	}
	const wrap = document.createElement('div');
	wrap.id = 'states';
	const meta = { rows: [] };
	rows.forEach((row, index) => {
		const rowEl = document.createElement('div');
		rowEl.className = 'st-row';
		rowEl.dataset.row = String(index);
		rowEl.dataset.kind = row.kind;
		const cellMeta = [];
		for (const name of row.columnNames) {
			const col = colOf(name);
			const cell = document.createElement('div');
			cell.className = 'st-cell';
			cell.dataset.column = name;
			const box = document.createElement('div');
			// A row that belongs on a picture draws its own backdrop, so the
			// glass look is never judged on the page surface.
			box.className = row.backdrop ? 'st-box backdrop' : 'st-box';
			if (row.width) {
				box.style.boxSizing = 'border-box';
				box.style.width = `${row.width}px`;
				// The capture measures every box at max-content first. A row
				// that asks for a width, such as a progress track that grows
				// to fill its parent, keeps it through that measure.
				box.dataset.fixed = '1';
			}
			cell.appendChild(box);
			rowEl.appendChild(cell);
			const override = row.cells?.[name] ?? {};
			const props = { ...(row.props ?? {}), ...(col.props ?? {}), ...(override.props ?? {}) };
			const snippets = { ...(row.snippets ?? {}), ...(override.snippets ?? {}) };
			try {
				mount(mod.default, { target: box, props: buildProps({ props, snippets }, box) });
			} catch (err) {
				recordError(`mount ${component.name} ${row.name} ${name}: ${err.message}`);
			}
			// The full props the cell mounted with, so the check can see which
			// variant values the table actually shows.
			cellMeta.push({ column: name, props: { ...(fixture.props ?? {}), ...props } });
		}
		wrap.appendChild(rowEl);
		meta.rows.push({
			index,
			name: row.kind === 'states' ? `states, ${row.name}` : String(row.name ?? ''),
			kind: row.kind,
			props: { ...(fixture.props ?? {}), ...(row.props ?? {}) },
			cells: cellMeta
		});
	});
	target.appendChild(wrap);
	window.__statesMeta = meta;
}
