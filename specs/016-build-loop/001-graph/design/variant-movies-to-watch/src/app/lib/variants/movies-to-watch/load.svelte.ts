// The reads of the movies-to-watch variants: the same lists routes the present
// part reads, so a variant with no data prop behaves exactly like it on the
// watch page. A failed first read hides the part and keeps the page.
import { onMount } from 'svelte';
import { api } from '#lib/core/api.ts';
import { session } from '#lib/core/session.svelte.ts';
import { fetchList, fetchLists, ownWatchlist, resolveListDisplay, type ListDisplayItem, type ListItem } from '#lib/requests/personal-lists.ts';
import { watchMovies, type DroppedKey } from '#lib/requests/watch-movies.ts';
import { buildData, type MoviesData } from './types.ts';

// One list read into display data, with the rights the caller names. The
// drops read fails soft, so it hides nothing.
export async function readListMovies(listId: number, canManage: boolean, canAsk: boolean): Promise<MoviesData | null> {
	try {
		const detail = await fetchList(listId);
		let dropped: DroppedKey[] = [];
		try {
			const r = await api.get<{ titles: DroppedKey[] }>('/my/dropped');
			dropped = r.titles ?? [];
		} catch {
			// A failed read of the drops hides nothing.
		}
		const movies = watchMovies(detail.items ?? [], dropped);
		const display: Map<number, ListDisplayItem> = await resolveListDisplay(movies.slice(0, 6), api.get);
		return buildData(listId, movies, display, canManage, canAsk);
	} catch {
		return null;
	}
}

// The viewer's own Watchlist, with the rights of the signed-in session.
export async function readOwnMovies(): Promise<MoviesData | null> {
	try {
		const lists = await fetchLists();
		const own = ownWatchlist(lists);
		if (!own) return null;
		return await readListMovies(own.id, session.can('manage_library') && !session.kid, session.can('ask'));
	} catch {
		return null;
	}
}

// The self-read of a variant with no data prop. The count goes out once the
// first read is done, and stays 0 when the read failed or no Watchlist exists.
export function moviesLoader(oncount?: (n: number) => void) {
	let data = $state<MoviesData | null>(null);
	onMount(() => {
		void (async () => {
			const d = await readOwnMovies();
			data = d;
			oncount?.(d?.total ?? 0);
		})();
	});
	return {
		get data() {
			return data;
		}
	};
}

// The presses of this visit. The mockup marks the row sent locally, so a
// press writes nothing and no sheet opens, like the present part.
export function sentTracker() {
	let map = $state<Record<number, 'search' | 'request'>>({});
	return {
		get(id: number, fallback: 'search' | 'request' | null): 'search' | 'request' | null {
			return map[id] ?? fallback;
		},
		mark(id: number, action: 'download' | 'request') {
			map[id] = action === 'download' ? 'search' : 'request';
		}
	};
}
