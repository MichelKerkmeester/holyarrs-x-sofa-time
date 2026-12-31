// Personal lists and the Watchlist: types, reads and the pure helpers the Lists page draws from.
// The routes are built by the phases of specs/009-f04-watchlist-and-lists; this mockup answers them itself.
import { api } from '#lib/core/api.ts';
import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';

export type ListKind = 'watchlist' | 'personal';
export type ServerState = 'on_server' | 'not_on_server' | 'not_out_yet';
export type ShelfSort = 'watched' | 'release' | 'list' | 'name';

export interface NextEpisode {
	season: number;
	episode: number;
	name: string;
	air_date: string;
}

export interface PersonalList {
	id: number;
	name: string;
	kind: ListKind;
	shared: boolean;
	sort: number;
	cover_kind: string;
	cover_tmdb_id: string;
	cover_ref: string;
	owner_id: number;
	owner_display_name: string;
	owner_avatar_url: string;
	watched?: number;
	total?: number;
	items_count: number;
	next_episode: NextEpisode | null;
	server_state: ServerState;
	history_off: boolean;
	server_count: number;
	not_out_count: number;
	missing_count: number;
	updated_at: string;
}

export interface ListItem {
	id: number;
	kind: 'movie' | 'show';
	tmdb_id: string;
	ref: string;
	title_id: number | null;
	position: number;
	seen_episodes: number;
	aired_episodes: number;
	watched: boolean;
	next_episode: NextEpisode | null;
	last_watched_at: string | null;
	server_state: ServerState;
	runtime_minutes: number;
	release_date: string;
	in_cinemas: boolean;
	aired_seasons: number;
}

export interface ListDetail {
	list: PersonalList;
	items: ListItem[];
}

// What a poster needs beyond the item row: name, year and pictures, read per title.
export interface ListDisplayItem {
	name: string;
	year: number;
	poster: string;
	backdrop: string;
}

export async function fetchLists(): Promise<PersonalList[]> {
	const r = await api.get<{ lists: PersonalList[] }>('/my/lists');
	return r.lists ?? [];
}

export async function fetchList(id: number): Promise<ListDetail> {
	return api.get<ListDetail>(`/my/lists/${id}`);
}

// The shown name of a list: the Watchlist is a message key, own or shared.
export function listName(list: PersonalList): string {
	return list.kind === 'watchlist' ? t('requests.personalLists.watchlist') : list.name;
}

// The person's own Watchlist, never one shared with them.
export function ownWatchlist(lists: PersonalList[]): PersonalList | null {
	return lists.find((l) => l.kind === 'watchlist' && l.owner_id === 0) ?? null;
}

// The featured list: the personal list with the newest updated_at, the lowest id when two are equal.
// A Watchlist is never featured, own or shared.
export function featuredList(lists: PersonalList[]): PersonalList | null {
	const personal = lists.filter((l) => l.kind === 'personal');
	if (!personal.length) return null;
	return personal.reduce((best, l) => (l.updated_at > best.updated_at || (l.updated_at === best.updated_at && l.id < best.id) ? l : best));
}

// The side cards: the other personal lists in saved order, then every Watchlist another person shares.
export function sideCards(lists: PersonalList[], featured: PersonalList | null): PersonalList[] {
	const others = lists.filter((l) => l.kind === 'personal' && l.id !== featured?.id).sort((a, b) => a.sort - b.sort || a.id - b.id);
	const shared = lists.filter((l) => l.kind === 'watchlist' && l.owner_id > 0).sort((a, b) => a.sort - b.sort || a.id - b.id);
	return [...others, ...shared];
}

// The tiles of the Covers view: every personal list in saved order, then every shared Watchlist.
export function coverTiles(lists: PersonalList[]): PersonalList[] {
	const personal = lists.filter((l) => l.kind === 'personal').sort((a, b) => a.sort - b.sort || a.id - b.id);
	const shared = lists.filter((l) => l.kind === 'watchlist' && l.owner_id > 0).sort((a, b) => a.sort - b.sort || a.id - b.id);
	return [...personal, ...shared];
}

// The items of one kind on a shelf, in the chosen sort. 'watched' puts the newest last_watched_at
// first and the never watched in list order; 'release' puts the newest release_date first, unknown last.
export function shelfItems(items: ListItem[], kind: 'movie' | 'show', sort: ShelfSort, nameOf: (it: ListItem) => string): ListItem[] {
	const of = items.filter((it) => it.kind === kind);
	const byList = [...of].sort((a, b) => a.position - b.position || a.id - b.id);
	if (sort === 'list') return byList;
	if (sort === 'name') return [...of].sort((a, b) => nameOf(a).localeCompare(nameOf(b)) || a.position - b.position);
	if (sort === 'release')
		return [...of].sort((a, b) => {
			if (!a.release_date && !b.release_date) return a.position - b.position;
			if (!a.release_date) return 1;
			if (!b.release_date) return -1;
			return b.release_date.localeCompare(a.release_date) || a.position - b.position;
		});
	// 'watched': newest last_watched_at first, then never watched in list order.
	const seen = byList.filter((it) => it.last_watched_at).sort((a, b) => (b.last_watched_at ?? '').localeCompare(a.last_watched_at ?? '') || a.position - b.position);
	const never = byList.filter((it) => !it.last_watched_at);
	return [...seen, ...never];
}

export interface ShelfCounts {
	total: number;
	onServer: number;
	notOut: number;
	missing: number;
	inCinemas: number;
}

// Counts over every item of the kind, not only the drawn ones. missing is what the download button sends.
export function shelfCounts(items: ListItem[], kind: 'movie' | 'show'): ShelfCounts {
	const of = items.filter((it) => it.kind === kind);
	return {
		total: of.length,
		onServer: of.filter((it) => it.server_state === 'on_server').length,
		notOut: of.filter((it) => it.server_state === 'not_out_yet').length,
		missing: of.filter((it) => !it.watched && it.server_state === 'not_on_server').length,
		inCinemas: of.filter((it) => it.in_cinemas).length
	};
}

// "S2 E4" or "E3" when the show has one aired season.
export function episodeCode(item: ListItem): string {
	const n = item.next_episode;
	if (!n) return '';
	return item.aired_seasons === 1 ? `E${n.episode}` : `S${n.season} E${n.episode}`;
}

// The caption under a show poster: what comes next and how many aired episodes are left after it.
export function showCaption(item: ListItem, phone: boolean): string {
	const code = episodeCode(item);
	if (!code) return '';
	if (item.seen_episodes === 0) return t('requests.personalLists.notStarted', { code });
	// Aired episodes left after the next one.
	const left = item.aired_episodes - (item.seen_episodes + 1);
	if (left <= 0) return code;
	return phone ? t('requests.personalLists.nextLeftShort', { code, n: left }) : t('requests.personalLists.nextLeft', { code, n: left });
}

// The caption under a movie poster: in cinemas, else the running time, else nothing.
export function movieCaption(item: ListItem): string {
	if (item.in_cinemas) return t('requests.personalLists.inCinemas');
	const r = item.runtime_minutes;
	if (!r) return '';
	const h = Math.floor(r / 60);
	const m = r % 60;
	return m ? t('requests.personalLists.runtimeHm', { h, m }) : t('requests.personalLists.runtimeH', { h });
}

// The caption under a poster of the featured list: progress, not watched, or the watched date.
export function featuredCaption(item: ListItem, dateOf: (s: string) => string): string {
	if (item.watched) return item.last_watched_at ? dateOf(item.last_watched_at) : t('requests.personalLists.notWatched');
	if (item.kind === 'show' && item.seen_episodes > 0) return t('requests.personalLists.ofSeen', { seen: item.seen_episodes, aired: item.aired_episodes });
	return t('requests.personalLists.notWatched');
}

// The word or button under a poster of the featured list.
export function serverWord(item: ListItem): string {
	if (item.server_state === 'on_server') return t('requests.personalLists.onServer');
	if (item.server_state === 'not_out_yet') return t('requests.personalLists.notOutYet');
	return t('requests.personalLists.notOnServer');
}

// Whether the poster carries the download button: not watched, not on the server, and the person may send it.
export function maySend(item: ListItem, canManage: boolean, canAsk: boolean): boolean {
	return !item.watched && item.server_state === 'not_on_server' && (canManage || canAsk);
}

// The count line of a section head.
export function listCountText(n: number): string {
	return tn('requests.personalLists.listCount', n);
}

export function itemCountText(n: number): string {
	return tn('requests.personalLists.itemCount', n);
}

// Names, years and pictures for the items of a page, one read per title, six at a time.
// The build reads Library items in one batched brief read; this mockup takes the metadata read for
// every item, so each poster comes from the demo server whatever the item.
export function createDisplayResolver() {
	const cache = new Map<string, ListDisplayItem>();
	const pending = new Map<string, Promise<void>>();
	const keyOf = (kind: string, tmdb: string) => `${kind}:${tmdb}`;
	async function read(kind: string, tmdb: string): Promise<void> {
		const key = keyOf(kind, tmdb);
		try {
			const r = await api.get<{ name?: string; year?: number; poster?: string; backdrop?: string }>(`/metadata/${kind}/${tmdb}`);
			cache.set(key, { name: r.name ?? '', year: r.year ?? 0, poster: r.poster ?? '', backdrop: r.backdrop ?? '' });
		} catch {
			cache.set(key, { name: '', year: 0, poster: '', backdrop: '' });
		}
	}
	function once(kind: string, tmdb: string): Promise<void> {
		const key = keyOf(kind, tmdb);
		if (cache.has(key)) return Promise.resolve();
		const p = pending.get(key) ?? read(kind, tmdb).finally(() => pending.delete(key));
		pending.set(key, p);
		return p;
	}
	return {
		get(item: ListItem): ListDisplayItem | undefined {
			return cache.get(keyOf(item.kind, item.tmdb_id || item.ref));
		},
		// The cover of a list: the backdrop of its cover title, read like any other title.
		cover(list: PersonalList): ListDisplayItem | undefined {
			return list.cover_kind && list.cover_tmdb_id ? cache.get(keyOf(list.cover_kind, list.cover_tmdb_id)) : undefined;
		},
		// Resolves the items six at a time and calls ondone after each batch, so posters appear as they arrive.
		async resolve(items: ListItem[], ondone?: () => void): Promise<void> {
			const want = items.filter((it) => !cache.has(keyOf(it.kind, it.tmdb_id || it.ref)));
			for (let i = 0; i < want.length; i += 6) {
				await Promise.all(want.slice(i, i + 6).map((it) => once(it.kind, it.tmdb_id || it.ref)));
				ondone?.();
			}
		},
		// Resolves the cover keys of the lists on the page.
		async resolveCovers(lists: PersonalList[], ondone?: () => void): Promise<void> {
			const want = lists.filter((l) => l.cover_kind && l.cover_tmdb_id && !cache.has(keyOf(l.cover_kind, l.cover_tmdb_id)));
			for (let i = 0; i < want.length; i += 6) {
				await Promise.all(want.slice(i, i + 6).map((l) => once(l.cover_kind, l.cover_tmdb_id)));
				ondone?.();
			}
		}
	};
}

export type DisplayResolver = ReturnType<typeof createDisplayResolver>;
