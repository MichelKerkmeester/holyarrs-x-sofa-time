// The personal lists client: the list routes, the display lookup that fills
// names and pictures, and the pure helpers the two pages share.
import { api } from '#lib/core/api.ts';
import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
import { to } from '#lib/core/paths.ts';

export interface PersonalList {
	id: number;
	name: string;
	kind: 'watchlist' | 'personal';
	shared: boolean;
	owner_id: number;
	owner_display_name?: string;
	owner_avatar_url?: string;
	watched?: number;
	total?: number;
	items_count: number;
	history_off: boolean;
	by_name?: string;
	shared_with_names?: string[];
	updated_at?: string;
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
	last_watched_at?: string;
	/** Where the title stands on the server: on_server, not_on_server or not_out_yet. */
	server_state?: string;
	/** A movie in cinemas now carries this flag next to not_out_yet. */
	in_cinemas?: boolean;
	/** The movie's release date, YYYY-MM-DD, or empty when unknown. The row reads its year from it. */
	release_date?: string;
	/** Set once a press this visit sent the title; the button then stays away. */
	sent?: 'search' | 'request';
}

export interface ListDetail {
	list: PersonalList;
	items: ListItem[];
}

// What a row shows once the lookups have answered. The key is the list item id.
export interface ListDisplayItem {
	kind: 'movie' | 'show';
	name: string;
	year?: number;
	poster?: string;
	backdrop?: string;
	inLibrary: boolean;
	href: string;
}

type Brief = { id: number; kind: 'movie' | 'show'; name: string; artwork?: string[] };
type Metadata = { name?: string; year?: number; poster?: string; backdrop?: string };

export async function fetchLists(): Promise<PersonalList[]> {
	const r = await api.get<{ lists: PersonalList[] }>('/my/lists');
	return r.lists ?? [];
}

export async function fetchList(id: number): Promise<ListDetail> {
	return api.get<ListDetail>(`/my/lists/${id}`);
}

export async function createList(name: string): Promise<PersonalList> {
	return api.post<PersonalList>('/my/lists', { name, kind: 'personal' });
}

export async function renameList(id: number, name: string): Promise<PersonalList> {
	return api.put<PersonalList>(`/my/lists/${id}`, { name });
}

export async function deleteList(id: number): Promise<void> {
	return api.del(`/my/lists/${id}`);
}

// A name counts when something but space is left after trimming.
export function trimListName(name: string): { name: string; valid: boolean } {
	const trimmed = name.trim();
	return { name: trimmed, valid: trimmed.length > 0 };
}

// The count line of a row on /lists: the watched count for a personal list,
// the item count for the Watchlist, which carries no watched fields.
// The count line of a row on /lists: the watched count for a personal list
// with titles. The Watchlist and a list without titles show their item count
// only, never a watched count.
export function listCountText(list: PersonalList): string {
	if (list.kind === 'watchlist' || !(list.total ?? 0)) return tn('requests.personalLists.itemCount', list.items_count);
	return t('requests.personalLists.watchedCount', { watched: list.watched ?? 0, total: list.total ?? 0 });
}

// The Watchlist shows its message name, own or shared; other lists keep their name.
export function listName(list: PersonalList): string {
	return list.kind === 'watchlist' ? t('requests.personalLists.watchlist') : list.name;
}

// Not watched items keep their list order; watched items stand newest first.
export function splitListItems(items: ListItem[]): { notWatched: ListItem[]; watched: ListItem[] } {
	const notWatched = items.filter((i) => !i.watched).sort((a, b) => a.position - b.position || a.id - b.id);
	const watched = items
		.filter((i) => i.watched)
		.sort((a, b) => String(b.last_watched_at ?? '').localeCompare(String(a.last_watched_at ?? '')) || b.id - a.id);
	return { notWatched, watched };
}

// The flat order of the rows: the split above, or the plain list order.
export function sortListItems(items: ListItem[], mode: 'notWatched' | 'list'): ListItem[] {
	if (mode === 'list') return [...items].sort((a, b) => a.position - b.position || a.id - b.id);
	const { notWatched, watched } = splitListItems(items);
	return [...notWatched, ...watched];
}

// The delete question names the list and everyone who loses it: the owner first.
export function deleteListText(list: PersonalList): { title: string; body: string } {
	const names = [t('requests.personalLists.you'), ...(list.shared_with_names ?? [])];
	const joined = new Intl.ListFormat(undefined, { style: 'long', type: 'conjunction' }).format(names);
	return {
		title: t('requests.personalLists.deleteQuestion', { name: listName(list) }),
		body: t('requests.personalLists.deleteBody', { names: joined })
	};
}

// The id of /lists/<id>, or 0 when the address holds none.
export function listIdFromUrl(url: URL): number {
	const m = /^\/lists\/(\d+)/.exec(url.pathname);
	const id = m ? Number(m[1]) : 0;
	return Number.isInteger(id) && id > 0 ? id : 0;
}

// The id of a ?list=<id> address, or 0.
export function listFromQuery(url: URL): number {
	const id = Number(url.searchParams.get('list'));
	return Number.isInteger(id) && id > 0 ? id : 0;
}

// Where a row press goes: the library title when the item has one, else the
// title page by TMDB id, else nowhere.
export function rowHref(item: ListItem): string {
	if (item.title_id && item.title_id > 0) return to(`/library/${item.title_id}`);
	if (item.tmdb_id) return to(`/title/${item.kind}/${item.tmdb_id}`);
	return '';
}

// The name a row shows before any lookup has answered, and when one fails:
// the kind word and the item key, never a blank row.
function fallbackName(item: ListItem): string {
	const kind = t(item.kind === 'movie' ? 'mediafiles.kind.movie' : 'mediafiles.kind.show');
	return `${kind} ${item.tmdb_id || item.ref}`.trim();
}

// Fills name, year, poster and backdrop for every item. Library items batch
// into one brief read per 500 ids; off-server items read their metadata, at
// most 6 at a time. A failed lookup leaves the fallback, never a failed page.
export async function resolveListDisplay(
	items: ListItem[],
	get: <T>(path: string) => Promise<T> = api.get,
	onresolved?: (map: Map<number, ListDisplayItem>) => void
): Promise<Map<number, ListDisplayItem>> {
	const map = new Map<number, ListDisplayItem>();
	const put = (item: ListItem, extra: Partial<ListDisplayItem> = {}) => {
		map.set(item.id, {
			kind: item.kind,
			name: fallbackName(item),
			inLibrary: !!(item.title_id && item.title_id > 0),
			href: rowHref(item),
			...extra
		});
		onresolved?.(new Map(map));
	};
	for (const item of items) put(item);

	// Library items: one brief read per batch of 500.
	const library = items.filter((i) => i.title_id && i.title_id > 0);
	for (let at = 0; at < library.length; at += 500) {
		const batch = library.slice(at, at + 500);
		try {
			const r = await get<{ titles: Brief[] }>(`/titles?brief=1&ids=${batch.map((i) => i.title_id).join(',')}`);
			const byId = new Map((r.titles ?? []).map((b) => [b.id, b]));
			for (const item of batch) {
				const brief = byId.get(item.title_id as number);
				if (brief) put(item, { name: brief.name, poster: brief.artwork?.[0] });
			}
		} catch {
			// The fallback names stay.
		}
	}

	// Off-server items with a TMDB id: their metadata, 6 at a time.
	const offserver = items.filter((i) => !(i.title_id && i.title_id > 0) && i.tmdb_id);
	for (let at = 0; at < offserver.length; at += 6) {
		await Promise.all(
			offserver.slice(at, at + 6).map(async (item) => {
				try {
					const m = await get<Metadata>(`/metadata/${item.kind}/${item.tmdb_id}`);
					put(item, { name: m.name || fallbackName(item), year: m.year, poster: m.poster, backdrop: m.backdrop });
				} catch {
					// The fallback name stays.
				}
			})
		);
	}
	return map;
}

// The viewer's own Watchlist: kind watchlist and owner_id 0. A picked
// person's Watchlist belongs to them and never feeds the own pages.
export function ownWatchlist(lists: PersonalList[]): PersonalList | null {
	return lists.find((l) => l.kind === 'watchlist' && l.owner_id === 0) ?? null;
}

// The button a movie row offers: Download for a manager, Request for a person
// who may only ask. Only an unwatched title that is not on the server and not
// sent yet gets one; a title that is not out yet never gets one.
export function actionFor(item: ListItem, canManage: boolean, canAsk: boolean): 'download' | 'request' | null {
	if (item.watched || item.sent) return null;
	if (item.server_state !== 'not_on_server') return null;
	if (canManage) return 'download';
	if (canAsk) return 'request';
	return null;
}
