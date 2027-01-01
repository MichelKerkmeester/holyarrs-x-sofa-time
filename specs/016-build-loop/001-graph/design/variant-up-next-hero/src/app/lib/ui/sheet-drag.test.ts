import { describe, expect, it } from 'vitest';
import { dragOffset, dragShuts, dragSpeed, dragStarts } from './sheet-drag.ts';

describe('sheet drag', () => {
	it('shuts past 30% of the sheet height', () => {
		expect(dragShuts(150, 400, 0)).toBe(true);
		expect(dragShuts(100, 400, 0)).toBe(false);
	});
	it('shuts on a quick flick even when short, and not on a slip', () => {
		expect(dragShuts(40, 400, 0.8)).toBe(true);
		expect(dragShuts(40, 400, 0.2)).toBe(false);
		expect(dragShuts(10, 400, 2)).toBe(false);
	});
	it('stays open after a flick back up', () => {
		expect(dragShuts(300, 400, -0.8)).toBe(false);
		expect(dragShuts(-80, 400, 2)).toBe(false);
	});
	it('takes the speed of the last moment alone', () => {
		const slowThenFast = [{ y: 0, t: 0 }, { y: 10, t: 800 }, { y: 30, t: 950 }];
		expect(dragSpeed(slowThenFast, { y: 80, t: 1000 })).toBe(1);
		expect(dragSpeed(slowThenFast, { y: 30, t: 1500 })).toBe(0);
	});
	it('gives way from the content only for a pull down from its top', () => {
		expect(dragStarts(2, 10, false, true)).toBe(true);
		expect(dragStarts(2, 10, false, false)).toBe(false);
		expect(dragStarts(2, -10, false, true)).toBe(false);
		expect(dragStarts(20, 10, true, true)).toBe(false);
		expect(dragStarts(2, -10, true, false)).toBe(true);
	});
	it('follows the finger down and resists going up', () => {
		expect(dragOffset(120)).toBe(120);
		expect(dragOffset(-100)).toBeLessThan(0);
		expect(dragOffset(-100)).toBeGreaterThan(-20);
	});
});
