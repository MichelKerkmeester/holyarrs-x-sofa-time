import { describe, expect, it } from 'vitest';
import { dimmed, readColour } from './sheet-status-bar.ts';

describe('the status bar over a sheet', () => {
	it('mixes the page with the layer over it', () => {
		expect(dimmed('rgb(255, 255, 255)', 'rgba(0, 0, 0, 0.6)')).toBe('rgb(102, 102, 102)');
		expect(dimmed('rgb(10, 10, 20)', 'rgb(0 0 0 / 0.5)')).toBe('rgb(5, 5, 10)');
	});
	it('leaves the bar alone when a colour cannot be read', () => {
		expect(readColour('color(srgb 1 1 1)')).toBe(null);
		expect(dimmed('rgb(255, 255, 255)', 'none')).toBe(null);
	});
});
