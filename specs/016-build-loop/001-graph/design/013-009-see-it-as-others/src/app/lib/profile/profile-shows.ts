// The My TV shows read of /profile and the words of one show.
import { api } from '#lib/core/api.ts';
import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
import { detailPath } from '#lib/core/paths.ts';

export interface MyShow {
	key: string;
	tmdb_id: string;
	ref: string;
	title_id?: number;
	name: string;
	year?: number;
	poster?: string;
	group: 'in_progress' | 'waiting' | 'finished' | 'dropped';
	watched: number;
	total: number;
	left: number;
	seasons: number;
	next?: { season: number; episode: number; on_server: boolean; state: string };
	upcoming?: { season: number; episode: number; air_day: string };
	on_server: boolean;
	last_watched_at?: string;
}

export interface MyShowsAnswer {
	enabled: boolean;
	linked: boolean;
	shows: MyShow[];
}

// The zone of the browser decides which day is today, so the route takes it.
export async function loadMyShows(): Promise<MyShowsAnswer> {
	const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
	return api.get<MyShowsAnswer>(`/my/shows?tz=${encodeURIComponent(tz)}`);
}

// The link of a row: the Library title when there is one, else the page of the lookup.
export function showHref(s: MyShow): string | null {
	if (s.title_id) return `/library/${s.title_id}`;
	if (s.tmdb_id) return detailPath('show', s.tmdb_id);
	return null;
}

// S2 E4, or E4 when the show has one aired season.
export function episodeCode(season: number, episode: number, seasons: number): string {
	return seasons <= 1 ? t('profile.shows.codeOne', { episode }) : t('profile.shows.code', { season, episode });
}

// Days from today in the zone of the browser. An air day is a day, not a moment.
function dayDiff(day: string): number {
	const now = new Date();
	const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
	const [y, m, d] = day.split('-').map(Number);
	return Math.round((Date.UTC(y, m - 1, d) - today) / 86400000);
}

// date() of format.ts always carries the year. The air words show it only when the day is not in this year.
export function airDate(day: string): string {
	const d = new Date(`${day}T12:00:00`);
	const now = new Date();
	return d.toLocaleDateString(appLocale(), {
		day: 'numeric',
		month: 'short',
		...(d.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {})
	});
}

// The next words of a show. The number after + is the episodes left after the next one.
export function nextWords(s: MyShow, phone: boolean): string {
	if (s.total <= 0) return '';
	if (s.group === 'finished') return t('profile.shows.watched', { watched: s.watched, total: s.total });
	if (s.group === 'waiting') {
		const up = s.upcoming;
		if (!up?.air_day) return t('profile.shows.noDate');
		const code = episodeCode(up.season, up.episode, s.seasons);
		const diff = dayDiff(up.air_day);
		if (diff === 0) return t('profile.shows.airsToday', { code });
		if (diff === 1) return t('profile.shows.airsTomorrow', { code });
		return t('profile.shows.airs', { code, date: airDate(up.air_day) });
	}
	if (s.group !== 'in_progress' || !s.next) return '';
	const code = episodeCode(s.next.season, s.next.episode, s.seasons);
	const after = s.left - 1;
	if (after <= 0) return phone ? code : t('profile.shows.nextLast', { code });
	return phone ? t('profile.shows.left', { code, n: after }) : t('profile.shows.next', { code, n: after });
}

export type ServerLine = 'on' | 'nextMissing' | 'not';

// The server line. The state words of the up-next phase are not built yet,
// so only the on_server facts of the answer are read here.
export function serverLine(s: MyShow): ServerLine {
	if (s.group === 'in_progress' && s.total > 0) return s.next?.on_server ? 'on' : 'nextMissing';
	return s.on_server ? 'on' : 'not';
}

export function serverWords(s: MyShow): string {
	const line = serverLine(s);
	if (line === 'on') return t('profile.shows.onServer');
	if (line === 'nextMissing') return t('profile.shows.nextMissing');
	return t('profile.shows.notOnServer');
}
