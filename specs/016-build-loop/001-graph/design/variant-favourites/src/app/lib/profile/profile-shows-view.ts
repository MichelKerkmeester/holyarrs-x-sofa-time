// Filter, sort, counts and the words of one show on the My TV shows page (phase 013/012).
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { airDate, episodeCode, type MyShow } from './profile-shows.ts';

export type ShowGroup = 'all' | 'in_progress' | 'waiting' | 'finished' | 'dropped';
export type ShowSort = 'last' | 'name' | 'left';

export const groups: ShowGroup[] = ['all', 'in_progress', 'waiting', 'finished', 'dropped'];
export const sorts: ShowSort[] = ['last', 'name', 'left'];

export function readGroup(v: string | null): ShowGroup {
	return (groups as string[]).includes(v ?? '') ? (v as ShowGroup) : 'all';
}

export function readSort(v: string | null): ShowSort {
	return (sorts as string[]).includes(v ?? '') ? (v as ShowSort) : 'last';
}

// The chip counts cover every show, dropped ones included, and never change with the sort.
export function countGroups(shows: MyShow[]): Record<ShowGroup, number> {
	const out: Record<ShowGroup, number> = { all: shows.length, in_progress: 0, waiting: 0, finished: 0, dropped: 0 };
	for (const s of shows) out[s.group] += 1;
	return out;
}

export function filterAndSort(shows: MyShow[], group: ShowGroup, sort: ShowSort): MyShow[] {
	const list = group === 'all' ? [...shows] : shows.filter((s) => s.group === group);
	const byName = (a: MyShow, b: MyShow) => a.name.localeCompare(b.name);
	if (sort === 'name') return list.sort(byName);
	if (sort === 'left') {
		// A show whose lookup failed (total 0) sorts last.
		return list.sort((a, b) => (a.total === 0 ? 1 : b.total === 0 ? -1 : a.left - b.left) || byName(a, b));
	}
	return list.sort((a, b) => (b.last_watched_at ?? '').localeCompare(a.last_watched_at ?? '') || byName(a, b));
}

// Days from today in the zone of the browser. An air day is a day, not a moment.
function dayDiff(day: string): number {
	const now = new Date();
	const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
	const [y, m, d] = day.split('-').map(Number);
	return Math.round((Date.UTC(y, m - 1, d) - today) / 86400000);
}

// The air line of a waiting show: the episode code and the day it airs, or No date yet.
export function airWords(s: MyShow): string {
	const up = s.upcoming;
	if (!up?.air_day) return t('profile.myShows.noDate');
	const code = episodeCode(up.season, up.episode, s.seasons);
	const diff = dayDiff(up.air_day);
	if (diff === 0) return `${code} ${t('profile.myShows.airsToday')}`;
	if (diff === 1) return `${code} ${t('profile.myShows.airsTomorrow')}`;
	return `${code} ${t('profile.myShows.airs', { date: airDate(up.air_day) })}`;
}

// The next episode line of an in progress show: the code, then the episodes left after it.
// With left 1 the line is the episode code alone.
export function leftWords(s: MyShow): string {
	if (!s.next || s.total <= 0) return '';
	const code = episodeCode(s.next.season, s.next.episode, s.seasons);
	const after = s.left - 1;
	return after <= 0 ? t('profile.myShows.leftLast', { code }) : t('profile.myShows.left', { code, n: after });
}
