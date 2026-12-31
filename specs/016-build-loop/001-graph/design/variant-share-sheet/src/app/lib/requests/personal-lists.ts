// Personal lists: the client and the pure helpers the list pages share.
import { api } from '#lib/core/api.ts';

export type ListKind = 'watchlist' | 'personal';
export type ItemKind = 'movie' | 'show';

export interface ListSummary {
	id: number;
	name: string;
	kind: ListKind;
	shared: boolean;
	owner_id?: number;
	owner_name?: string;
	watched?: number;
	total?: number;
	items_count?: number;
	/** The wide picture of the chosen cover title, resolved by the server. */
	cover_backdrop?: string;
}

export interface ListItem {
	id: number;
	kind: ItemKind;
	tmdb_id: string;
	ref: string;
	title_id: number | null;
	position: number;
	name: string;
	year?: number;
	poster?: string;
	backdrop?: string;
	watched: boolean;
	seen_episodes: number;
	aired_episodes: number;
	last_watched_at?: string;
	/** Where the title is: on the server, missing, in cinemas now, or not out yet. */
	server_state?: 'on_server' | 'not_on_server' | 'in_cinemas' | 'not_out_yet';
	/** Set once a press of this page visit sent the title, so the row shows the word. */
	sent?: 'search' | 'request';
}

export interface ListAnswer {
	id: number;
	name: string;
	kind: ListKind;
	shared: boolean;
	owner_id?: number;
	owner_name?: string;
	watched: number;
	total: number;
	history_off?: boolean;
	cover_backdrop?: string;
	/** The adults this list is shared with, as user ids. */
	shared_with?: number[];
	items: ListItem[];
}

export interface SearchResult {
	key: string;
	kind: ItemKind;
	name: string;
	year?: number;
	poster?: string;
	title_id?: number;
	owned_on?: string[];
	tmdb_id: string;
	ref: string;
	/** Where the title is, as the lookup answer says it. */
	server_state?: 'on_server' | 'not_on_server' | 'in_cinemas' | 'not_out_yet';
}

export async function fetchLists(): Promise<ListSummary[]> {
	const a = await api.get<{ lists: ListSummary[] }>('/my/lists');
	return a.lists ?? [];
}

export async function fetchList(id: string): Promise<ListAnswer> {
	return api.get<ListAnswer>(`/my/lists/${id}`);
}

// The viewer's own Watchlist with its items, for the suggestions of the add page and an empty list.
export async function fetchOwnWatchlist(): Promise<ListAnswer | null> {
	const lists = await fetchLists();
	const own = lists.find((l) => l.kind === 'watchlist' && !l.owner_id);
	if (!own) return null;
	return fetchList(String(own.id));
}

// The key of a search result: the TMDB id when it is valid, else the first source id that is present.
export function titleKey(kind: ItemKind, ids: Record<string, string>): { tmdb_id: string; ref: string } {
	const tmdb = ids.tmdb ?? '';
	if (tmdb && /^\d+$/.test(tmdb) && tmdb !== ids.tvdb && tmdb !== ids.tvmaze) return { tmdb_id: tmdb, ref: '' };
	for (const source of ['tvmaze', 'tvdb', 'imdb']) {
		if (ids[source]) return { tmdb_id: '', ref: `${source}:${ids[source]}` };
	}
	return { tmdb_id: '', ref: '' };
}

// Both lookups together, merged by kind and key. A failed lookup leaves the other one's results.
export async function searchTitles(term: string): Promise<{ results: SearchResult[]; failed: boolean }> {
	const q = term.trim();
	if (!q) return { results: [], failed: false };
	const [movies, shows] = await Promise.allSettled([
		api.get<{ movies: { name: string; year?: number; poster?: string; title_id?: number; owned_on?: string[]; server_state?: SearchResult['server_state']; ids: Record<string, string> }[] }>(`/titles/lookup?term=${encodeURIComponent(q)}`),
		api.get<{ shows: { name: string; year?: number; poster?: string; title_id?: number; owned_on?: string[]; server_state?: SearchResult['server_state']; ids: Record<string, string> }[] }>(`/shows/lookup?term=${encodeURIComponent(q)}`)
	]);
	const results: SearchResult[] = [];
	let failed = false;
	if (movies.status === 'fulfilled') {
		for (const m of movies.value.movies ?? []) {
			const key = titleKey('movie', m.ids ?? {});
			if (!key.tmdb_id && !key.ref) continue;
			results.push({ key: `movie:${key.tmdb_id || key.ref}`, kind: 'movie', name: m.name, year: m.year, poster: m.poster, title_id: m.title_id, owned_on: m.owned_on, server_state: m.server_state, ...key });
		}
	} else failed = true;
	if (shows.status === 'fulfilled') {
		for (const s of shows.value.shows ?? []) {
			const key = titleKey('show', s.ids ?? {});
			if (!key.tmdb_id && !key.ref) continue;
			results.push({ key: `show:${key.tmdb_id || key.ref}`, kind: 'show', name: s.name, year: s.year, poster: s.poster, title_id: s.title_id, owned_on: s.owned_on, server_state: s.server_state, ...key });
		}
	} else failed = true;
	return { results, failed };
}

// One title goes onto the list. No position, no download, no request.
export async function addListItem(listId: number, result: SearchResult): Promise<void> {
	await api.post(`/my/lists/${listId}/items`, { kind: result.kind, tmdb_id: result.tmdb_id, ref: result.ref });
}

// The second line of a row: the kind and year of a movie, the seen count of a show.
export function itemLine(item: ListItem, t: (k: string, v?: Record<string, string | number>) => string): string {
	if (item.kind === 'movie') return t('requests.personalLists.movieLine', { year: item.year ?? '' });
	return t('requests.personalLists.showLine', { seen: item.seen_episodes, aired: item.aired_episodes });
}

// Not watched first: the rows still to watch keep their list order, the watched ones follow, newest watch first.
export function splitItems(items: ListItem[], order: 'not_watched' | 'list'): { open: ListItem[]; watched: ListItem[] } {
	if (order === 'list') return { open: items, watched: [] };
	const open = items.filter((i) => !i.watched);
	const watched = items
		.filter((i) => i.watched)
		.sort((a, b) => (b.last_watched_at ?? '').localeCompare(a.last_watched_at ?? ''));
	return { open, watched };
}

// A row has a tick when a mark can be saved for it. A movie needs its TMDB id. A show needs one too, or a Library row. A Kid has no tick outside the Library, and a show with no aired episode has nothing to mark.
export function hasTick(item: ListItem, kid: boolean): boolean {
	if (kid && !item.title_id) return false;
	if (item.kind === 'show' && item.aired_episodes === 0) return false;
	if (item.kind === 'movie') return !!item.tmdb_id;
	return !!item.tmdb_id || !!item.title_id;
}

// The ring around the tick of a partly seen show, as a share from 0 to 1.
export function partialOf(item: ListItem): number {
	if (item.kind !== 'show' || item.watched || item.aired_episodes === 0) return 0;
	return Math.min(1, item.seen_episodes / item.aired_episodes);
}

// The people a list can be shared with: active adults with an id, Kid accounts without one.
export interface ListPerson {
	id?: number;
	display_name: string;
	avatar_url?: string;
}

export interface ListPeople {
	people: ListPerson[];
	kids: ListPerson[];
}

export async function fetchPeople(): Promise<ListPeople> {
	return api.get<ListPeople>('/my/lists/people');
}

// Sharing saves the picked adults; Private sends an empty list.
export async function saveSharing(listId: number, userIds: number[]): Promise<void> {
	await api.put(`/my/lists/${listId}/sharing`, { user_ids: userIds });
}

// The order saves whole, on each drop.
export async function saveOrder(listId: number, itemIds: number[]): Promise<void> {
	await api.put(`/my/lists/${listId}/order`, { item_ids: itemIds });
}

// A removed title keeps its watched mark; Undo puts it back in its place.
export async function removeItem(listId: number, itemId: number): Promise<void> {
	await api.del(`/my/lists/${listId}/items/${itemId}`);
}

// The cover saves with the list.
export async function saveCover(listId: number, item: ListItem): Promise<void> {
	await api.put(`/my/lists/${listId}`, { cover_kind: item.kind, cover_tmdb_id: item.tmdb_id, cover_ref: item.ref });
}

// The word a row shows when it has no button.
export function stateWord(item: ListItem, t: (k: string, v?: Record<string, string | number>) => string): string {
	if (item.sent === 'search') return t('requests.personalLists.searchStarted');
	if (item.sent === 'request') return t('requests.personalLists.requested');
	switch (item.server_state) {
		case 'on_server':
			return t('requests.personalLists.onServer');
		case 'in_cinemas':
			return t('requests.personalLists.inCinemas');
		case 'not_out_yet':
			return t('requests.personalLists.notOutYet');
		default:
			return t('requests.personalLists.notOnServer');
	}
}

// The button a row offers: Download for a manager, Request for a person who may only ask.
// Only an unwatched title that is not on the server and not sent yet gets one.
export function actionFor(item: ListItem, canManage: boolean, canAsk: boolean): 'download' | 'request' | null {
	if (item.watched || item.sent) return null;
	if (item.server_state !== 'not_on_server') return null;
	if (canManage) return 'download';
	if (canAsk) return 'request';
	return null;
}

// What the one press can take: every movie that is not on the server, watched ones included.
// Movies without a TMDB id and movies already sent this visit stay out, so the next press takes the ones left over.
// Movies not out yet stand in the sheet as their own word and are not sent.
export function bulkPlan(items: ListItem[]): { send: ListItem[]; watchedMissing: ListItem[]; notOut: ListItem[]; showsLeftOut: number } {
	const movies = items.filter((i) => i.kind === 'movie' && i.server_state === 'not_on_server' && i.tmdb_id && !i.sent);
	return {
		send: movies,
		watchedMissing: movies.filter((i) => i.watched),
		notOut: items.filter((i) => i.kind === 'movie' && i.server_state === 'not_out_yet' && i.tmdb_id),
		showsLeftOut: items.filter((i) => i.kind === 'show' && i.server_state === 'not_on_server').length
	};
}

// Up to three titles of the own Watchlist that are not on this list yet, in Watchlist order.
export function watchlistSuggestions(watchlist: ListAnswer | null, listId: number, items: ListItem[]): ListItem[] {
	if (!watchlist || watchlist.kind !== 'watchlist' || watchlist.id === listId || watchlist.owner_id) return [];
	const on = new Set(items.map((i) => `${i.kind}:${i.tmdb_id || i.ref}`));
	return watchlist.items.filter((i) => !on.has(`${i.kind}:${i.tmdb_id || i.ref}`)).slice(0, 3);
}
