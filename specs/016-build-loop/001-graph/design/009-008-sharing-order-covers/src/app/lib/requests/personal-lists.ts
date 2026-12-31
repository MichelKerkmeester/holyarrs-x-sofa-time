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
}

export async function fetchLists(): Promise<ListSummary[]> {
	const a = await api.get<{ lists: ListSummary[] }>('/my/lists');
	return a.lists ?? [];
}

export async function fetchList(id: string): Promise<ListAnswer> {
	return api.get<ListAnswer>(`/my/lists/${id}`);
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
		api.get<{ movies: { name: string; year?: number; poster?: string; title_id?: number; owned_on?: string[]; ids: Record<string, string> }[] }>(`/titles/lookup?term=${encodeURIComponent(q)}`),
		api.get<{ shows: { name: string; year?: number; poster?: string; title_id?: number; owned_on?: string[]; ids: Record<string, string> }[] }>(`/shows/lookup?term=${encodeURIComponent(q)}`)
	]);
	const results: SearchResult[] = [];
	let failed = false;
	if (movies.status === 'fulfilled') {
		for (const m of movies.value.movies ?? []) {
			const key = titleKey('movie', m.ids ?? {});
			if (!key.tmdb_id && !key.ref) continue;
			results.push({ key: `movie:${key.tmdb_id || key.ref}`, kind: 'movie', name: m.name, year: m.year, poster: m.poster, title_id: m.title_id, owned_on: m.owned_on, ...key });
		}
	} else failed = true;
	if (shows.status === 'fulfilled') {
		for (const s of shows.value.shows ?? []) {
			const key = titleKey('show', s.ids ?? {});
			if (!key.tmdb_id && !key.ref) continue;
			results.push({ key: `show:${key.tmdb_id || key.ref}`, kind: 'show', name: s.name, year: s.year, poster: s.poster, title_id: s.title_id, owned_on: s.owned_on, ...key });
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
