// The words of the header Download button: the seasons of a show whose aired
// episodes are not in the Library and not downloading now.
import { t } from '#lib/core/i18n/i18n.svelte.ts';

// One season of the show record the title read answers.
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

// The button label: Download season 6, Download seasons 4 to 6 or Download
// seasons 1, 2 and 4. Empty when no season is missing.
export function missingSeasonLabel(numbers: number[]): string {
	if (!numbers.length) return '';
	if (numbers.length === 1) return t('discover.titleDownload.season', { n: numbers[0] });
	return t('discover.titleDownload.seasons', { list: runsWord(numbers) });
}
