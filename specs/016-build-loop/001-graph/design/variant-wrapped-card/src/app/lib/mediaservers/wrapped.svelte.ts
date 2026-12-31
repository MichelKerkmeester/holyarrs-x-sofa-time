// The Wrapped row data: the finished months and years of the signed-in person.
// The row stands on the viewing page, so this module belongs to the same layer.
import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
import { api } from '#lib/core/api.ts';
import { monthLabel, shiftMonth, type MonthSummary } from './month.svelte.ts';

export type WrappedMonth = { month: string; episodes: number; movies: number; backdrop: string };
export type WrappedYear = { year: number; episodes: number; movies: number; backdrop: string; ready: boolean };
export type WrappedAnswer = { months: WrappedMonth[]; years: WrappedYear[] };

export type YearAnswer = {
	year: number;
	totals: { plays: number; episodes: number; movies: number; watch_ms: number; estimated: boolean };
	summary: MonthSummary;
};

// Starts empty. The row draws its skeletons while the first read runs.
export const wrappedState = $state<{ answer: WrappedAnswer | null; loading: boolean; error: boolean }>({
	answer: null,
	loading: false,
	error: false,
});

export async function loadWrapped(tz: string): Promise<void> {
	wrappedState.loading = true;
	wrappedState.error = false;
	try {
		wrappedState.answer = await api.get<WrappedAnswer>(`/my/wrapped?tz=${encodeURIComponent(tz)}`);
	} catch {
		wrappedState.error = true;
	} finally {
		wrappedState.loading = false;
	}
}

export function loadYear(year: number, tz: string): Promise<YearAnswer> {
	return api.get<YearAnswer>(`/my/wrapped/${year}?tz=${encodeURIComponent(tz)}`);
}

export type RowCard = {
	key: string;
	kind: 'month' | 'year';
	period: string;
	name: string;
	counts: string;
	/** The two counts as numbers, for a form that draws them as figures. */
	episodes: number;
	movies: number;
	backdrop: string;
	open: boolean;
	isNew: boolean;
	testid: string;
	label: string;
};

// The counts line of a card or an earlier line: '21 episodes, 3 movies'.
export function wrappedCounts(episodes: number, movies: number): string {
	return t('mediaservers.month.wrappedRow.counts', {
		episodes: tn('mediaservers.month.episodeCount', episodes),
		movies: tn('mediaservers.month.movieCount', movies),
	});
}

// The cards of the row, in order: the two newest months, the year card third,
// the older months, then the other finished years newest first. The year card
// is the running year and stays locked, except in January, when the year that
// just ended opens in its place and the new year is left out.
export function rowCards(data: WrappedAnswer, today: string): RowCard[] {
	const year = Number(today.slice(0, 4));
	const january = today.endsWith('-01');
	const prev = shiftMonth(today, -1);
	const newWord = t('mediaservers.month.wrappedRow.new');
	const cards: RowCard[] = [];

	const monthCard = (m: WrappedMonth): RowCard => {
		const name = monthLabel(m.month);
		const c = wrappedCounts(m.episodes, m.movies);
		const isNew = m.month === prev;
		return {
			key: m.month,
			kind: 'month',
			period: m.month,
			name,
			counts: c,
			episodes: m.episodes,
			movies: m.movies,
			backdrop: m.backdrop,
			open: true,
			isNew,
			testid: `wrapped-card-${m.month}`,
			label: `${name}, ${c}${isNew ? `, ${newWord}` : ''}`,
		};
	};

	const yearCard = (y: WrappedYear, open: boolean, isNew: boolean): RowCard => {
		const name = t('mediaservers.month.wrappedRow.yourYear', { year: y.year });
		const c = wrappedCounts(y.episodes, y.movies);
		return {
			key: `year-${y.year}`,
			kind: 'year',
			period: String(y.year),
			name,
			counts: c,
			episodes: y.episodes,
			movies: y.movies,
			backdrop: y.backdrop,
			open,
			isNew,
			testid: `wrapped-card-year-${y.year}`,
			label: `${name}, ${c}${isNew ? `, ${newWord}` : ''}`,
		};
	};

	for (const m of data.months.slice(0, 2)) cards.push(monthCard(m));
	if (january) {
		const ended = data.years.find((y) => y.year === year - 1 && y.ready);
		if (ended) cards.push(yearCard(ended, true, true));
	} else {
		const running = data.years.find((y) => y.year === year);
		if (running) cards.push(yearCard(running, false, false));
	}
	for (const m of data.months.slice(2)) cards.push(monthCard(m));
	for (const y of data.years) {
		if (y.ready && !cards.some((c) => c.key === `year-${y.year}`)) cards.push(yearCard(y, true, false));
	}
	return cards;
}
