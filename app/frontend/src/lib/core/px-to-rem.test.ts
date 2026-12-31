import { describe, expect, it } from 'vitest';
import { toRem } from '../../../px-to-rem.ts';

describe('sizes in rem', () => {
	it.each([
		['padding', '12px 16px', '.75rem 1rem'],
		['margin', '0 -8px 0 0', '0 -.5rem 0 0'],
		['font', '600 14px/1.2 var(--font-ui)', '600 .875rem/1.2 var(--font-ui)'],
		['width', 'calc(100% - 10px)', 'calc(100% - .625rem)'],
		['--s-4', '16px', '1rem'],
		['box-shadow', '0 8px 24px rgb(0 0 0 / 20%)', '0 .5rem 1.5rem rgb(0 0 0 / 20%)'],
		['margin', '0 0 0 10px', '0 0 0 .625rem'],
		['outline-offset', '2px', '.125rem']
	])('%s: %s', (prop, before, after) => expect(toRem(prop, before)).toBe(after));

	it.each([
		['border', '2px solid red'],
		['border-radius', '12px'],
		['--r-card', 'calc(12px * var(--radius-scale))'],
		['box-shadow', 'inset 0 0 0 2px var(--line)'],
		['height', '1px'],
		['background', 'url("a-16px.png")'],
		['padding-top', 'env(safe-area-inset-top, 0px)']
	])('keeps %s: %s', (prop, value) => expect(toRem(prop, value)).toBe(value));
});
