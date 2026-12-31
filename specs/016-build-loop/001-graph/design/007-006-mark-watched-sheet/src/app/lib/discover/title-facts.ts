// The facts line under the hero: one line of what the title is.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { countryName, statusWord } from './title-words.ts';
import { runtimeWords } from '#lib/ui/TitleHero.svelte';
import type { TitleDetails } from '#lib/metadata/index.ts';

// One season as the facts line reads it.
export type FactSeason = { number: number; episodes?: number; aired?: number };

// "6 seasons, 55 aired episodes" while episodes are still to come,
// "6 seasons, 60 episodes" once all have aired. Without aired counts the
// line names the seasons only.
export function seasonsPhrase(seasons: FactSeason[] | undefined, seasonCount?: number): string {
	const regular = (seasons ?? []).filter((s) => s.number > 0);
	const n = regular.length || seasonCount || 0;
	if (!n) return '';
	const word = t(n === 1 ? 'home.season' : 'home.seasons', { n });
	if (!regular.length || !regular.every((s) => typeof s.aired === 'number' && typeof s.episodes === 'number')) return word;
	const aired = regular.reduce((m, s) => m + (s.aired ?? 0), 0);
	const total = regular.reduce((m, s) => m + (s.episodes ?? 0), 0);
	if (!total) return word;
	const eps = aired < total ? t('discover.titleFacts.airedEpisodes', { n: aired }) : t('discover.titleFacts.episodes', { n: total });
	return `${word}, ${eps}`;
}

// A show's facts line: year, country, status, network, seasons and episodes.
export function showFacts(d: TitleDetails, seasons: FactSeason[] | undefined): string[] {
	return [d.year ? String(d.year) : '', (d.originCountry ?? []).map(countryName).join(', '), statusWord(d.status), d.network ?? '', seasonsPhrase(seasons, d.seasonCount)].filter(Boolean);
}

// A movie's facts line: year, run time, and In cinemas while it is in
// cinemas only.
export function movieFacts(d: TitleDetails, now: number): string[] {
	const parts = [d.year ? String(d.year) : '', runtimeWords(d.runtime)].filter(Boolean);
	if (inCinemasOnly(d, now)) parts.push(t('discover.titleFacts.inCinemas'));
	return parts;
}

// In cinemas only: the cinema date has passed and no digital or disc date has.
export function inCinemasOnly(d: TitleDetails, now: number): boolean {
	const m = d.movie;
	if (!m) return false;
	const at = (v?: string) => (v ? Date.parse(v) : NaN);
	const cinema = at(m.cinema_date);
	const home = [at(m.digital_date), at(m.physical_date)].filter((n) => Number.isFinite(n));
	return Number.isFinite(cinema) && cinema <= now && !home.some((n) => n <= now);
}
