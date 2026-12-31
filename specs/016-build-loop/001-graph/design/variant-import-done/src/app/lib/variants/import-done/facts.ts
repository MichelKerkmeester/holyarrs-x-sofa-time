// The facts of one run, shared by every variant of the done view, so all five
// say the same words with the same numbers.
import { t, pluralKey, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
import type { ImportRun, ImportRunPart } from '#lib/historyimport/historyimport.ts';

export const num = (n: number) => n.toLocaleString(appLocale());

// A counted line with the right plural form and a formatted number.
export const counted = (base: string, n: number, vars: Record<string, string | number> = {}) => t(pluralKey(base, n), { n: num(n), ...vars });

export const isFailed = (run: ImportRun) => run.state === 'failed';
export const isUndone = (run: ImportRun) => run.state === 'undone';

// The order the concept draws the parts in.
const order = ['episodes', 'movies', 'ratings', 'lists', 'watchlist', 'favourites', 'dropped'] as const;

// The parts a finished run shows: chosen, and on a failed run only what came across.
export function tilesOf(run: ImportRun): ImportRunPart[] {
	const failed = isFailed(run);
	return order
		.map((p) => run.parts.find((x) => x.part === p))
		.filter((p): p is ImportRunPart => !!p && p.state !== 'skipped' && (!failed || p.imported + p.skipped > 0));
}

// A stopped run shows what came across, including a part mid read when the stop landed.
export function stoppedTilesOf(run: ImportRun): ImportRunPart[] {
	return order
		.map((p) => run.parts.find((x) => x.part === p))
		.filter((p): p is ImportRunPart => !!p && p.imported + p.skipped > 0);
}

export const somethingIn = (run: ImportRun) => run.parts.some((p) => p.imported + p.skipped > 0);
export const partErrorsOf = (run: ImportRun) => run.parts.filter((p) => p.state === 'failed' && p.error);
export const undatedOf = (run: ImportRun) => run.parts.reduce((n, p) => n + p.undated, 0);

export const partLabel = (p: ImportRunPart) => t(`historyimport.part${p.part.charAt(0).toUpperCase()}${p.part.slice(1)}`);

// What came across in a part, imported and skipped together.
export const partCount = (p: ImportRunPart) => num(p.imported + p.skipped);

// The small grammar line of a part, in its own words.
export function partWords(p: ImportRunPart): string {
	const n = p.imported + p.skipped;
	if (p.part === 'episodes') return counted('historyimport.tileEpisodesOf', p.total, { total: num(p.total) });
	if (p.part === 'movies') return counted('historyimport.tileMoviesOf', p.total, { total: num(p.total) });
	if (p.part === 'ratings') return counted('historyimport.tileRatings', n);
	if (p.part === 'lists') return counted('historyimport.tileLists', n);
	if (p.part === 'watchlist') return t('historyimport.tileWatchlist', { n: num(n) });
	if (p.part === 'favourites') return counted('historyimport.tileFavourites', n);
	return counted('historyimport.tileDropped', n);
}

// The count of a part as one line, number and words together.
export const partLine = (p: ImportRunPart) => `${partCount(p)} ${partWords(p)}`;

// The done sentence, which names the missing titles when the run chose to download them.
export function doneSentence(run: ImportRun, canManage: boolean): string {
	return run.download_missing ? (canManage ? t('historyimport.done.noteDownload') : t('historyimport.done.noteAsked')) : t('historyimport.doneLine');
}
