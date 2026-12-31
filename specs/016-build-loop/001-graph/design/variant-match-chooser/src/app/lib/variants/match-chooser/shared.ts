// The words and labels every variant draws the same way, so all five agree.
import { t, pluralKey, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
import type { ImportMatch, MatchCandidate } from '#lib/historyimport/historyimport.ts';

const num = (n: number) => n.toLocaleString(appLocale());
// A counted line with the right plural form and a formatted number.
export const counted = (base: string, n: number) => t(pluralKey(base, n), { n: num(n) });

// The country name of a candidate, from the region code the answer sends.
export const region = (code: string) => {
	try {
		return new Intl.DisplayNames([appLocale()], { type: 'region' }).of(code) ?? code;
	} catch {
		return code;
	}
};

// A show is told apart by country and year, a movie by its year alone.
export const candidateLabel = (m: ImportMatch, c: MatchCandidate) => (m.kind === 'show' && c.country ? `${region(c.country)}, ${c.year}` : `${c.year}`);

// Candidates that share their label also show their own title under it.
export const sharedLabel = (m: ImportMatch, c: MatchCandidate) => m.candidates.filter((x) => candidateLabel(m, x) === candidateLabel(m, c)).length > 1;

export const countLine = (m: ImportMatch) => (m.kind === 'show' ? counted('historyimport.match.episodes', m.episodes) : t('historyimport.match.movie'));

// How many titles hold a pick, the number the save button promises.
export const pickedCount = (matches: ImportMatch[] | null, picks: Record<number, string>) => (matches ? matches.filter((m) => picks[m.match_id]).length : 0);
