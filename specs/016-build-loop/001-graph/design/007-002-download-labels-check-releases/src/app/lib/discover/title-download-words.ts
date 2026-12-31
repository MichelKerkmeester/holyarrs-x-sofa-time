// Words of the title page Download button: the missing seasons of an owned
// show, and Download or Download when released for a movie outside the Library.
import { t } from '#lib/core/i18n/i18n.svelte.ts';

// One season of the show record the Library page already has.
export type SeasonFacts = {
	number: number;
	aired?: number;
	in_library?: number;
	downloading?: number;
	dropped?: boolean;
};

// The regular seasons still missing: number above 0, not dropped, and more
// episodes aired than the Library has or is already downloading. Specials
// (number 0) never count.
export function missingSeasons(seasons: SeasonFacts[] | undefined): number[] {
	return (seasons ?? [])
		.filter((s) => s.number > 0 && !s.dropped && (s.aired ?? 0) > (s.in_library ?? 0) + (s.downloading ?? 0))
		.map((s) => s.number)
		.sort((a, b) => a - b);
}

// "4 to 6" for one run, "1, 2 and 4" for separated runs.
function runsWord(numbers: number[]): string {
	const runs: number[][] = [];
	for (const n of numbers) {
		const last = runs[runs.length - 1];
		if (last && n === last[last.length - 1] + 1) last.push(n);
		else runs.push([n]);
	}
	if (runs.length === 1) {
		const r = runs[0];
		return r.length === 1 ? String(r[0]) : `${r[0]} to ${r[r.length - 1]}`;
	}
	const flat = runs.flat();
	return flat.length === 2 ? `${flat[0]} and ${flat[1]}` : `${flat.slice(0, -1).join(', ')} and ${flat[flat.length - 1]}`;
}

// The button label of an owned show: Download season 6, Download seasons 4 to 6
// or Download seasons 1, 2 and 4. Empty when no season is missing.
export function downloadSeasonsWord(numbers: number[]): string {
	if (!numbers.length) return '';
	if (numbers.length === 1) return t('discover.titleDownload.season', { n: numbers[0] });
	return t('discover.titleDownload.seasons', { list: runsWord(numbers) });
}

// A movie outside the Library: Download once a digital or disc date has passed,
// Download when released while every one of them is still to come or unknown.
export function movieReleaseWord(dates: { digital_date?: string | null; physical_date?: string | null }, now: number): string {
	const at = [dates.digital_date, dates.physical_date]
		.filter((d): d is string => typeof d === 'string' && !!d)
		.map((d) => Date.parse(d))
		.filter((n) => Number.isFinite(n));
	const out = at.length > 0 && Math.min(...at) <= now;
	return t(out ? 'discover.titleDownload.download' : 'discover.titleDownload.downloadWhenReleased');
}
