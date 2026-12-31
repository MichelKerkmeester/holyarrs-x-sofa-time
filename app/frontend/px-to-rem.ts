// Sizes on the page are in rem, so they follow the text size a person set in the browser.
// Many styles still say px. This build step rewrites them: 16px is 1rem.
// Lines stay in px, because a line should be as thin as the screen can draw it: borders,
// outlines, rings, strokes and everything of 1px or less. Corners stay in px too, and so do
// the widths in media and container queries, because the scripts compare those with the window.

import type { AtRule, Declaration, PluginCreator } from 'postcss';

const LINES = /^(border(?!-spacing)|outline(?!-offset)|column-rule|stroke|-webkit-text-stroke|text-decoration)|radius|-corner-/;
// A custom property that holds a line width or a corner.
const LINE_VARS = /^--(r|border-w)$|^--r-|-(r|radius|border-w)$|^--radius/;
const KEEP = /url\([^)]*\)|"[^"]*"|'[^']*'/;
// A shadow without offset and blur is a ring, so a line.
const RING = /(?<![\d.])0(?:px)? 0(?:px)? 0(?:px)? -?[\d.]+px/;
const TOKEN = new RegExp(`${KEEP.source}|${RING.source}|(?<![\\w.#-])-?(?:\\d+\\.?\\d*|\\.\\d+)px\\b`, 'g');
const SIZE = /^-?[\d.]+px$/;

const rem = (n: number) => `${String(Number((n / 16).toFixed(5))).replace(/^(-?)0\./, '$1.')}rem`;

/** The value of one property with its sizes in rem. */
export function toRem(prop: string, value: string): string {
	if (!value.includes('px') || LINES.test(prop) || LINE_VARS.test(prop)) return value;
	const shadow = prop === 'box-shadow' || prop.startsWith('--');
	return value.replace(TOKEN, (hit) => {
		if (hit.startsWith('url(') || hit.startsWith('"') || hit.startsWith("'")) return hit;
		if (!SIZE.test(hit)) return shadow ? hit : hit.replace(/-?[\d.]+px/g, (one) => toRem(prop, one));
		const n = parseFloat(hit);
		return Math.abs(n) <= 1 ? hit : rem(n);
	});
}

export const pxToRem: PluginCreator<void> = () => ({
	postcssPlugin: 'holyarrs-px-to-rem',
	Once(root) {
		root.walkDecls((d: Declaration) => {
			// The first value of a registered property may not depend on a font size.
			if ((d.parent as AtRule | undefined)?.name === 'property') return;
			d.value = toRem(d.prop, d.value);
		});
	}
});
pxToRem.postcss = true;
