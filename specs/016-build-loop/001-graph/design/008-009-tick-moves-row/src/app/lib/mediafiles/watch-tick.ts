// The tick state of the Watch page: the optimistic row, the snapshot, the
// refresh replace and the restore. The play writes it is given, so this file
// builds no request of its own. Row order comes from the page's sort, so the
// optimistic last date moves the row under the Last watched sort by itself.
import type { UpNextShow } from './watch-view.ts';
import type { PlayEpisode, PlayTarget } from './plays.ts';

export interface TickSnapshot {
	title_id: number;
	row: UpNextShow;
	index: number;
}

// A show can be ticked when it has a usable key and a next episode.
export function canTick(show: UpNextShow): boolean {
	return !!(show.tmdb_id || show.ref) && show.next.season > 0 && show.next.episode > 0;
}

// The optimistic rows after a tick: the row pending, its counts moved by the
// number of chosen episodes and its last date now. The snapshot keeps the row
// and its place for a restore.
export function tickShow(rows: UpNextShow[], titleId: number, now: string, count = 1): { rows: UpNextShow[]; snapshot: TickSnapshot } {
	const index = rows.findIndex((r) => r.title_id === titleId);
	if (index < 0) return { rows, snapshot: { title_id: titleId, row: {} as UpNextShow, index: -1 } };
	const row = rows[index];
	// A plain deep copy: a runed row is a proxy and cannot be structured cloned.
	const snapshot: TickSnapshot = {
		title_id: titleId,
		row: { ...row, next: { ...row.next }, genres: row.genres ? [...row.genres] : row.genres },
		index
	};
	const ticked: UpNextShow = {
		...row,
		pending: true,
		watched: row.watched + count,
		left: Math.max(0, row.left - count),
		last_watched_at: now
	};
	return { rows: rows.map((r) => (r.title_id === titleId ? ticked : r)), snapshot };
}

// One add per chosen episode, in order. A failure removes the ids already
// created and throws, so no half mark stays on the server.
export async function markEpisodes(
	add: (target: PlayTarget, season: number, episode: number) => Promise<{ ids: number[] }>,
	remove: (id: number) => Promise<void>,
	target: PlayTarget,
	episodes: PlayEpisode[]
): Promise<number[]> {
	const ids: number[] = [];
	try {
		for (const e of episodes) {
			const a = await add(target, e.season, e.episode);
			ids.push(...(a.ids ?? []));
		}
		return ids;
	} catch (err) {
		for (const id of ids) await remove(id).catch(() => {});
		throw err;
	}
}

// Undo removes every play the press created.
export async function unmarkAll(remove: (id: number) => Promise<void>, ids: number[]): Promise<void> {
	for (const id of ids) await remove(id);
}

// The fresh server row replaces the optimistic one, or the row drops out when
// the answer has none for the show.
export function replaceTick(rows: UpNextShow[], titleId: number, fresh: UpNextShow | null): UpNextShow[] {
	const rest = rows.filter((r) => r.title_id !== titleId);
	if (!fresh) return rest;
	return [...rest, { ...fresh, pending: false }];
}

// A failed mark or an Undo puts the snapshotted row back at its old index.
export function restoreTick(rows: UpNextShow[], snapshot: TickSnapshot): UpNextShow[] {
	if (snapshot.index < 0) return rows;
	const rest = rows.filter((r) => r.title_id !== snapshot.title_id);
	const at = Math.min(snapshot.index, rest.length);
	return [...rest.slice(0, at), { ...snapshot.row, pending: false }, ...rest.slice(at)];
}
