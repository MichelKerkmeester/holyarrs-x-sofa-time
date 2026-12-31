// The facts every variant shows, in one place, so no variant drops one.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import type { DownloadRow } from '#lib/core/types.ts';
import type { PanelShow } from './types.ts';

export const posterOf = (row: DownloadRow, shows: PanelShow[]): string | null =>
	shows.find((s) => s.title_id === row.title_id)?.poster ?? null;

export const seasonOf = (row: DownloadRow): number => row.episodes?.[0]?.season ?? 0;

export const countOf = (row: DownloadRow): number => row.episodes?.length ?? 0;

export const percentOf = (row: DownloadRow): number => Math.round(row.progress * 100);

// The row says a percent while it downloads and a word in every other phase.
export const isPercent = (row: DownloadRow): boolean => row.phase === 'downloading';

export const progressWord = (row: DownloadRow): string => (isPercent(row) ? `${percentOf(row)}%` : row.label);

// The season and episode count. A row without episodes shows its own label.
export const seasonLine = (row: DownloadRow): string => {
	const n = countOf(row);
	if (n === 0) return row.label;
	return t(n === 1 ? 'watch.panel.season.one' : 'watch.panel.season.other', { s: seasonOf(row), n });
};

// The colour a phase carries: waiting amber, stalled red, the rest info blue.
// Red stays for the one row that is broken, never for a whole list.
export type PhaseTone = 'info' | 'wait' | 'fail';

export const phaseTone = (row: DownloadRow): PhaseTone => {
	if (row.phase === 'stalled') return 'fail';
	if (row.phase === 'waiting' || row.phase === 'paused' || row.phase === 'waiting_to_import') return 'wait';
	return 'info';
};

export const toneVar = (tone: PhaseTone): string => `var(--${tone})`;
