// The bar with the clock on a phone stands outside the page, so the dark layer behind a sheet does not reach it.
// While a sheet is open the bar gets the colour the page has under that layer, and no bright strip is left above it.

type Colour = [number, number, number, number];

/** Reads a computed colour, such as rgb(0 0 0 / 0.65) or rgba(0, 0, 0, 0.65). */
export function readColour(text: string): Colour | null {
	const n = /^rgba?\(([^)]*)\)$/.exec(text.trim())?.[1].split(/[\s,/]+/).map(Number);
	return n && n.length >= 3 && n.every(Number.isFinite) ? [n[0], n[1], n[2], n[3] ?? 1] : null;
}

/** The colour of `page` seen through `layer`, or null when one of them cannot be read. */
export function dimmed(page: string, layer: string): string | null {
	const p = readColour(page);
	const l = readColour(layer);
	if (!p || !l) return null;
	return `rgb(${[0, 1, 2].map((i) => Math.round(l[i] * l[3] + p[i] * (1 - l[3]))).join(', ')})`;
}

let open = 0;
let was = '';
let set = '';

/** Darkens the bar for one open sheet. Call the answer once when it closes: the last sheet gives the colour back. */
export function dimStatusBar(sheet: HTMLElement): () => void {
	const meta = document.querySelector<HTMLMetaElement>('meta[name=theme-color]');
	const colour = dimmed(getComputedStyle(document.body).backgroundColor, getComputedStyle(sheet, '::backdrop').backgroundColor);
	if (!meta || !colour) return () => {};
	if (!open++) {
		was = meta.content;
		meta.content = colour;
		set = meta.content;
	}
	return () => {
		// A theme picked in the meantime has set its own colour, and that one stays.
		if (!--open && meta.content === set) meta.content = was;
	};
}
