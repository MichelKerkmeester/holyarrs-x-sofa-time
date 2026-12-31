// The Up next list: the answer of GET /api/v1/my/up-next, its sorts and the row helpers.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { views } from '#lib/core/views.svelte.ts';

export interface UpNextEpisode {
	item_id: number;
	season: number;
	episode: number;
	tmdb_season?: number;
	tmdb_episode?: number;
	name?: string;
	air_date?: string | null;
	state: string;
	keep_up_to_date?: boolean;
}

export interface UpNextShow {
	title_id: number;
	tmdb_id?: string;
	ref?: string;
	name: string;
	year?: number;
	poster?: string | null;
	backdrop?: string | null;
	logo?: string | null;
	genres?: string[];
	single_season?: boolean;
	next: UpNextEpisode;
	left: number;
	watched: number;
	total: number;
	last_watched_at?: string | null;
}

export interface UpNextAnswer {
	enabled: boolean;
	linked: boolean;
	days: number;
	shows: UpNextShow[];
}

export type WatchSort = 'last' | 'last-asc' | 'name' | 'name-desc';

// The server states grouped for the row: on the server, being fetched, or missing.
export type NextKind = 'on_server' | 'getting' | 'missing';

const ON_SERVER = new Set(['in_library', 'better_wanted']);
const GETTING = new Set(['searching', 'held', 'chosen', 'downloading', 'stalled', 'importing']);

export function nextKind(state: string | undefined): NextKind {
	if (state && ON_SERVER.has(state)) return 'on_server';
	if (state && GETTING.has(state)) return 'getting';
	return 'missing';
}

export function onServer(show: UpNextShow): boolean {
	return nextKind(show.next.state) === 'on_server';
}

export function isMissingNext(show: UpNextShow): boolean {
	return nextKind(show.next.state) === 'missing';
}

// The message key of the server state word a row shows. Held and chosen both read Waiting.
export function stateKey(state: string | undefined): string {
	const kind = nextKind(state);
	if (kind === 'on_server') return 'watch.state.onServer';
	if (kind === 'missing') return 'watch.state.missing';
	if (state === 'held' || state === 'chosen') return 'watch.state.held';
	if (state === 'failed') return 'watch.state.failed';
	if (state === 'needs_a_decision') return 'watch.state.needsDecision';
	return `watch.state.${state ?? ''}`;
}

// Newest last watched first; a show with no date stays after every dated one, in both directions.
export function sortShows(shows: UpNextShow[], sort: WatchSort): UpNextShow[] {
	const byName = (a: UpNextShow, b: UpNextShow) => a.name.localeCompare(b.name) || a.title_id - b.title_id;
	const byLast = (a: UpNextShow, b: UpNextShow) => {
		if (!a.last_watched_at && !b.last_watched_at) return byName(a, b);
		if (!a.last_watched_at) return 1;
		if (!b.last_watched_at) return -1;
		return b.last_watched_at.localeCompare(a.last_watched_at) || byName(a, b);
	};
	const byLastAsc = (a: UpNextShow, b: UpNextShow) => {
		if (!a.last_watched_at && !b.last_watched_at) return byName(a, b);
		if (!a.last_watched_at) return 1;
		if (!b.last_watched_at) return -1;
		return a.last_watched_at.localeCompare(b.last_watched_at) || byName(a, b);
	};
	const out = [...shows];
	if (sort === 'name') out.sort(byName);
	else if (sort === 'name-desc') out.sort((a, b) => byName(b, a));
	else if (sort === 'last-asc') out.sort(byLastAsc);
	else out.sort(byLast);
	return out;
}

const sortKey = 'holyarrs.watch-sort';
const isSort = (v: unknown): v is WatchSort => v === 'last' || v === 'last-asc' || v === 'name' || v === 'name-desc';

// The sort picked earlier: the one saved to the account, else this tab's, if any.
export function readSort(store: Pick<Storage, 'getItem'> | undefined = globalThis.sessionStorage, saved: unknown = views.get('watch.sort')): WatchSort | null {
	if (isSort(saved)) return saved;
	try {
		const v = store?.getItem(sortKey);
		return isSort(v) ? v : null;
	} catch {
		return null;
	}
}

// Keeps the sort for the session and saves it to the account; a private window may refuse the session copy.
// Named saveWatchSort: lib/mediafiles/table.ts already exports a saveSort for the Library's sort memory.
export function saveWatchSort(v: WatchSort, store: Pick<Storage, 'setItem'> | undefined = globalThis.sessionStorage) {
	try {
		store?.setItem(sortKey, v);
	} catch {
		// Not kept here; the account copy still saves.
	}
	views.set('watch.sort', v);
}

// The sort to open on: the address (?sort=), else the saved one, else Last watched newest first.
export function startSort(address: string | null | undefined, store?: Pick<Storage, 'getItem'>, saved?: unknown): WatchSort {
	if (isSort(address)) return address;
	return readSort(store, saved) ?? 'last';
}

// The watched share of the aired episodes, 0 to 100.
export function progressPercent(watched: number, total: number): number {
	if (total <= 0) return 0;
	return Math.max(0, Math.min(100, (watched / total) * 100));
}

// Episodes left after the next one; the row shows the words only above 0.
export function leftAfterNext(show: UpNextShow): number {
	return Math.max(0, show.left - 1);
}

// The next episode's code: E3 for a single-season show, else S2 E4.
export function watchCode(show: UpNextShow): string {
	const n = show.next;
	return show.single_season ? t('watch.codeShort', { e: n.episode }) : t('watch.code', { s: n.season, e: n.episode });
}

export type WatchView = 'list' | 'grid';

export const watchViewKey = 'holyarrs.watch-view';
export const defaultView: WatchView = 'list';

const isView = (v: unknown): v is WatchView => v === 'list' || v === 'grid';

// The view named in the address (?view=), else null.
export function viewFromAddress(v: string | null | undefined): WatchView | null {
	return isView(v) ? v : null;
}

// The view picked earlier: the one saved to the account, else this tab's, if any.
export function readView(store: Pick<Storage, 'getItem'> | undefined = globalThis.sessionStorage, saved: unknown = views.get('watch.view')): WatchView | null {
	if (isView(saved)) return saved;
	try {
		const v = store?.getItem(watchViewKey);
		return isView(v) ? v : null;
	} catch {
		return null;
	}
}

// Keeps the view for the session and saves it to the account; a private window may refuse the session copy.
export function saveView(v: WatchView, store: Pick<Storage, 'setItem'> | undefined = globalThis.sessionStorage) {
	try {
		store?.setItem(watchViewKey, v);
	} catch {
		// Not kept here; the account copy still saves.
	}
	views.set('watch.view', v);
}

// The view to open on: the address (?view=), else the saved one, else the list.
export function startView(address: string | null | undefined, remembered: WatchView | null): WatchView {
	return viewFromAddress(address) ?? remembered ?? defaultView;
}

export interface WatchSplit {
	hero: UpNextShow | null;
	recent: UpNextShow[];
	away: UpNextShow[];
}

// The shows split by the saved days. The hero is the show with the newest last
// watched and stays in its group. A show exactly days old counts as recent.
// Older, missing or invalid dates join the away group. Input order is kept.
export function splitWatch(shows: UpNextShow[], days: number, now: Date | number = Date.now()): WatchSplit {
	const at = typeof now === 'number' ? now : now.getTime();
	const cutoff = at - days * 86_400_000;
	let hero: UpNextShow | null = null;
	let heroAt = -Infinity;
	const recent: UpNextShow[] = [];
	const away: UpNextShow[] = [];
	for (const show of shows) {
		const seen = show.last_watched_at ? Date.parse(show.last_watched_at) : NaN;
		if (Number.isFinite(seen) && seen > heroAt) {
			heroAt = seen;
			hero = show;
		}
		if (Number.isFinite(seen) && seen >= cutoff) recent.push(show);
		else away.push(show);
	}
	return { hero, recent, away };
}

// A whole number of days from 1 to 3650, else null.
export function parseSplitDays(value: string): number | null {
	const v = value.trim();
	if (!/^\d+$/.test(v)) return null;
	const n = Number(v);
	return n >= 1 && n <= 3650 ? n : null;
}

export interface WatchFilter {
	query?: string;
	server?: 'all' | 'on_server' | 'not_on_server';
	genre?: string;
	listNames?: Record<string, string>;
}

// The shows that match the search words, the server state and the genre.
// not_on_server also holds the episodes that are being fetched.
export function filterShows(shows: UpNextShow[], { query = '', server = 'all', genre = '', listNames }: WatchFilter = {}): UpNextShow[] {
	const q = query.trim().toLowerCase();
	return shows.filter((show) => {
		if (server === 'on_server' && !onServer(show)) return false;
		if (server === 'not_on_server' && onServer(show)) return false;
		if (genre && !(show.genres ?? []).includes(genre)) return false;
		if (!q) return true;
		const listName = listNames?.[`show:${show.tmdb_id ?? show.ref ?? show.title_id}`] ?? '';
		return (
			show.name.toLowerCase().includes(q) ||
			(show.genres ?? []).some((g) => g.toLowerCase().includes(q)) ||
			String(show.year ?? '').includes(q) ||
			listName.toLowerCase().includes(q)
		);
	});
}

// The shows whose next episode is missing and can be searched or asked for.
export function missingNextEpisodes(shows: UpNextShow[]): UpNextShow[] {
	return shows.filter((s) => nextKind(s.next.state) === 'missing' && s.next.item_id > 0);
}

// The ask body for one missing episode. The id follows the playTarget rule: a
// numeric tmdb that is not the tvdb or tvmaze id wins, else the first non-empty
// id in tvmaze, tvdb, imdb order. Null when no id exists or the episode is below 1.
export function askBody(show: UpNextShow, ids: Record<string, string> | null | undefined): Record<string, unknown> | null {
	const pick = (k: string) => (ids?.[k] ?? '').trim();
	let kind = '';
	let id = '';
	const tmdb = pick('tmdb');
	if (tmdb && /^\d+$/.test(tmdb) && tmdb !== pick('tvdb') && tmdb !== pick('tvmaze')) {
		kind = 'tmdb';
		id = tmdb;
	} else {
		for (const k of ['tvmaze', 'tvdb', 'imdb']) {
			const v = pick(k);
			if (v) {
				kind = k;
				id = v;
				break;
			}
		}
	}
	if (!kind || !id) return null;
	const season = show.next.tmdb_season ?? show.next.season;
	const episode = show.next.tmdb_episode ?? show.next.episode;
	if (season < 1 || episode < 1) return null;
	return { kind: 'show', id: `${kind}:${id}`, episodes: [{ season, episodes: [episode] }], follow: true };
}

// The moving phases of a download row.
const MOVING = new Set(['waiting', 'downloading', 'stalled', 'paused', 'waiting_to_import', 'importing']);

// The download rows that are moving and belong to one of the page's shows.
export function inProgressDownloads<T extends { phase: string; title_id?: number }>(rows: T[], titleIds: Iterable<number>): T[] {
	const ids = new Set(titleIds);
	return rows.filter((r) => MOVING.has(r.phase) && r.title_id !== undefined && ids.has(r.title_id));
}
