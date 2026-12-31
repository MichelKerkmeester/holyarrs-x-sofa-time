// The Up next list: the answer of GET /api/v1/my/up-next, its sorts and the row helpers.
import type { StatusKind } from '#lib/ui/StatusPill.svelte';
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
	/** True while the person watches a finished show again; the row reads Watching again. */
	again?: boolean;
	/** Client-only flag while a mark for this show is in flight. Never stored or sent. */
	pending?: boolean;
}

export interface UpNextAnswer {
	enabled: boolean;
	linked: boolean;
	days: number;
	shows: UpNextShow[];
	/** How many titles the person has dropped; the Watch page links to them above 0. */
	dropped?: number;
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

// The status pill of a server state: green on the server, amber waiting, rose stuck, blue while something runs.
export function pillKind(state: string | undefined): StatusKind {
	const kind = nextKind(state);
	if (kind === 'on_server') return 'in_library';
	if (kind === 'missing') return 'missing';
	if (state === 'held' || state === 'chosen') return 'requested';
	return state === 'stalled' ? 'failed' : 'downloading';
}

// The message key of the server state word a row shows. Held and chosen both read Waiting.
export function stateKey(state: string | undefined): string {
	const kind = nextKind(state);
	if (kind === 'on_server') return 'watch.state.onServer';
	if (kind === 'missing') return 'watch.state.missing';
	if (state === 'held' || state === 'chosen') return 'watch.state.held';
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

// The raw TMDB numbers of the next episode, falling back to the display numbers.
export function rawEpisode(next: UpNextEpisode): { season: number; episode: number } {
	return { season: next.tmdb_season ?? next.season, episode: next.tmdb_episode ?? next.episode };
}

// The ticked row moves to the top under the Last watched order.
export function moveRowToTop(rows: UpNextShow[], titleId: number): UpNextShow[] {
	const i = rows.findIndex((r) => r.title_id === titleId);
	if (i <= 0) return rows;
	const out = [...rows];
	const [row] = out.splice(i, 1);
	out.unshift(row);
	return out;
}

export type WatchView = 'list' | 'grid';

export const watchViewKey = 'holyarrs.watch-view';
export const defaultView: WatchView = 'list';

const isView = (v: unknown): v is WatchView => v === 'list' || v === 'grid';

// The view named in the address, if any.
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

// The view to open on: the address (?view=), else the remembered one, else the default.
export function startView(address: string | null | undefined, remembered?: WatchView | null): WatchView {
	return viewFromAddress(address) ?? remembered ?? defaultView;
}

export interface WatchSplit {
	hero: UpNextShow | null;
	recent: UpNextShow[];
	away: UpNextShow[];
}

// The hero is the show with the newest readable last date and stays in its own
// group. Recent means watched at or after now minus the split days; older,
// missing or unreadable dates go to away. The input order is kept.
export function splitWatch(shows: UpNextShow[], days: number, now: number = Date.now()): WatchSplit {
	const at = (s: UpNextShow): number | null => {
		const v = s.last_watched_at ? Date.parse(s.last_watched_at) : NaN;
		return Number.isFinite(v) ? v : null;
	};
	let hero: UpNextShow | null = null;
	let newest = -Infinity;
	for (const s of shows) {
		const v = at(s);
		if (v !== null && v > newest) {
			hero = s;
			newest = v;
		}
	}
	const edge = now - days * 86_400_000;
	const recent: UpNextShow[] = [];
	const away: UpNextShow[] = [];
	for (const s of shows) {
		const v = at(s);
		if (v !== null && v >= edge) recent.push(s);
		else away.push(s);
	}
	return { hero, recent, away };
}

const MOVING = new Set(['waiting', 'downloading', 'stalled', 'paused', 'waiting_to_import', 'importing']);

// The download rows that are moving and belong to one of the page's shows.
export function inProgressDownloads<T extends { phase: string; title_id?: number }>(rows: T[], titleIds: Iterable<number>): T[] {
	const ids = new Set(titleIds);
	return rows.filter((r) => MOVING.has(r.phase) && r.title_id !== undefined && ids.has(r.title_id));
}

export interface WatchFilter {
	query?: string;
	server?: 'all' | 'on_server' | 'not_on_server';
	genre?: string;
	/** Map from `show:{tmdb_id}` (or `show:{ref}`) to the list names the show is on. */
	listNames?: Record<string, string>;
	/** One list name; only shows on that list stay. */
	list?: string;
}

// The shows that match the search words, the server state, the genre and the list.
// not_on_server also holds the episodes that are being fetched.
export function filterShows(shows: UpNextShow[], { query = '', server = 'all', genre = '', listNames, list = '' }: WatchFilter = {}): UpNextShow[] {
	const q = query.trim().toLowerCase();
	return shows.filter((show) => {
		if (server === 'on_server' && !onServer(show)) return false;
		if (server === 'not_on_server' && onServer(show)) return false;
		if (genre && !(show.genres ?? []).includes(genre)) return false;
		const names = listNames?.[`show:${show.tmdb_id ?? show.ref ?? show.title_id}`] ?? '';
		if (list && !names.split('; ').includes(list)) return false;
		if (!q) return true;
		return (
			show.name.toLowerCase().includes(q) ||
			(show.genres ?? []).some((g) => g.toLowerCase().includes(q)) ||
			String(show.year ?? '').includes(q) ||
			names.toLowerCase().includes(q)
		);
	});
}
