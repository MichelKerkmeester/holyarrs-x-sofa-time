// The pure rules of the Watched history page: local days, counts, the cut
// behind Show earlier, the next episode and the season totals. No state here.
import type { HistoryEntryView, PlayEpisode } from './plays.ts';
import { isAired } from './plays.ts';

// The local day of a play in the viewer's zone, as YYYY-MM-DD.
export function localDay(watchedAt: string, timeZone: string): string {
	const parts = new Intl.DateTimeFormat('en-CA', {
		timeZone,
		year: 'numeric',
		month: '2-digit',
		day: '2-digit'
	}).format(new Date(watchedAt));
	return parts;
}

export interface DayGroup {
	day: string;
	entries: HistoryEntryView[];
	episodes: number;
	movies: number;
}

// Groups the dated entries by their local day, newest day first. A play
// without a date never enters a day group.
export function groupByLocalDay(entries: HistoryEntryView[], timeZone: string): DayGroup[] {
	const groups = new Map<string, DayGroup>();
	for (const e of entries) {
		if (!e.watched_at) continue;
		const day = localDay(e.watched_at, timeZone);
		let g = groups.get(day);
		if (!g) {
			g = { day, entries: [], episodes: 0, movies: 0 };
			groups.set(day, g);
		}
		g.entries.push(e);
		if (e.kind === 'show') g.episodes++;
		else g.movies++;
	}
	return [...groups.values()].sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0));
}

export function monthCounts(entries: HistoryEntryView[]): { episodes: number; movies: number } {
	let episodes = 0;
	let movies = 0;
	for (const e of entries) {
		if (e.kind === 'show') episodes++;
		else movies++;
	}
	return { episodes, movies };
}

export type KindFilter = 'all' | 'show' | 'movie';

export function filterKind(entries: HistoryEntryView[], kind: KindFilter): HistoryEntryView[] {
	if (kind === 'all') return entries;
	return entries.filter((e) => e.kind === kind);
}

// The newest whole days that hold at least `min` entries. The rest of the
// month waits behind the Show earlier button.
export function firstDays(groups: DayGroup[], min = 10): DayGroup[] {
	const out: DayGroup[] = [];
	let count = 0;
	for (const g of groups) {
		if (count >= min) break;
		out.push(g);
		count += g.entries.length;
	}
	return out;
}

// The next episode of a show: the first aired unwatched episode after the
// furthest watched one, outside the specials, else the first aired unwatched.
export function nextEpisode(episodes: PlayEpisode[], watched: (e: PlayEpisode) => boolean, today: string): PlayEpisode | null {
	const aired = episodes.filter((e) => e.season > 0 && isAired(e.air_day, today)).sort((a, b) => a.season - b.season || a.episode - b.episode);
	const watchedAired = aired.filter(watched);
	const furthest = watchedAired[watchedAired.length - 1];
	if (furthest) {
		const after = aired.find((e) => (e.season > furthest.season || (e.season === furthest.season && e.episode > furthest.episode)) && !watched(e));
		if (after) return after;
	}
	return aired.find((e) => !watched(e)) ?? null;
}

// The watched and total counts of aired episodes outside the specials, for
// the whole show or for one season when the season is given.
export function seasonTotals(episodes: PlayEpisode[], watched: (e: PlayEpisode) => boolean, today: string, season = 0): { watched: number; total: number } {
	const aired = episodes.filter((e) => e.season > 0 && (season === 0 || e.season === season) && isAired(e.air_day, today));
	return { watched: aired.filter(watched).length, total: aired.length };
}
