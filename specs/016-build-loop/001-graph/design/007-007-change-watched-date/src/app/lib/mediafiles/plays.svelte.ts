// Stand-in for feature 1's plays.svelte.ts, which this app does not have yet.
// One read of GET /my/watched/{kind}/{key} per title, shared by the progress
// panel, the episode ticks and the mark button, so every part shows the same
// plays. The writes go through POST /my/plays and DELETE /my/plays/{id} and
// apply to the same cache from the answer, so the panel, the ticks and the
// button update together. Feature 1 brings the real store and the real routes.
import { api } from '#lib/core/api.ts';

export type TitlePlay = {
	season: number;
	episode: number;
	watched: boolean;
	last_watched_at?: string;
	source?: string;
	play_id?: number;
};

export type TitlePlays = {
	kind: string;
	key: string;
	in_library: boolean;
	title_id: number;
	episodes: TitlePlay[];
};

type Entry = TitlePlays | 'loading' | 'error';

const cache = $state<Record<string, Entry>>({});

export const playsKey = (kind: string, tmdb: string) => `${kind}:${tmdb}`;

export function titlePlays(kind: string, tmdb: string): Entry | undefined {
	return cache[playsKey(kind, tmdb)];
}

// One read per title. A failed read stays out of the way: the parts that read
// it show nothing, as the spec says for a failed watched read.
export async function loadTitlePlays(kind: string, tmdb: string): Promise<void> {
	const k = playsKey(kind, tmdb);
	if (cache[k] === 'loading' || (cache[k] && cache[k] !== 'error')) return;
	cache[k] = 'loading';
	try {
		cache[k] = await api.get<TitlePlays>(`/my/watched/${kind}/${encodeURIComponent(tmdb)}`);
	} catch {
		cache[k] = 'error';
	}
}

// The watched episodes of one title, newest read wins.
export function watchedEpisodes(kind: string, tmdb: string): TitlePlay[] {
	const e = cache[playsKey(kind, tmdb)];
	return e && e !== 'loading' && e !== 'error' ? e.episodes.filter((p) => p.watched) : [];
}

export function playOf(kind: string, tmdb: string, season: number, episode: number): TitlePlay | undefined {
	return watchedEpisodes(kind, tmdb).find((p) => p.season === season && p.episode === episode);
}

// The newest watched day of a title, for the green button and the facts row.
// One rule in one place, so the button and the card never disagree.
export function watchedDay(kind: string, tmdb: string): string | null {
	const days = watchedEpisodes(kind, tmdb)
		.map((p) => p.last_watched_at?.slice(0, 10))
		.filter((d): d is string => !!d)
		.sort();
	return days.length ? days[days.length - 1] : null;
}

type MarkBody = {
	kind: string;
	tmdb_id: string;
	season?: number;
	episode?: number;
	episodes?: { season: number; episode: number }[];
	watched_at?: string;
};

// One mark through the play route. The created plays join the cache from the
// answer, so every part of the page reads them at once. Returns the ids, which
// one Undo deletes.
export async function markPlayed(kind: string, tmdb: string, body: MarkBody): Promise<number[]> {
	const answer = await api.post<{ ids: number[]; title_id: number; watched_at?: string }>('/my/plays', body);
	const k = playsKey(kind, tmdb);
	const entry = cache[k];
	const rows: TitlePlay[] = entry && entry !== 'loading' && entry !== 'error' ? [...entry.episodes] : [];
	const at = answer.watched_at ?? new Date().toISOString();
	const marked = body.episodes ?? [{ season: body.season ?? 0, episode: body.episode ?? 0 }];
	marked.forEach((m, i) => {
		const at2 = body.watched_at ?? at;
		const row = rows.findIndex((p) => p.season === m.season && p.episode === m.episode);
		const play: TitlePlay = { season: m.season, episode: m.episode, watched: true, last_watched_at: at2, source: 'own', play_id: answer.ids[i] };
		if (row >= 0) rows[row] = { ...rows[row], ...play };
		else rows.push(play);
	});
	cache[k] = {
		kind,
		key: tmdb,
		in_library: entry && entry !== 'loading' && entry !== 'error' ? entry.in_library : false,
		title_id: answer.title_id,
		episodes: rows
	};
	return answer.ids;
}

// Undo: delete each created play and take the rows back out of the cache.
export async function unmarkPlayed(kind: string, tmdb: string, ids: number[]): Promise<void> {
	for (const id of ids) await api.del(`/my/plays/${id}`);
	const k = playsKey(kind, tmdb);
	const entry = cache[k];
	if (!entry || entry === 'loading' || entry === 'error') return;
	cache[k] = { ...entry, episodes: entry.episodes.filter((p) => !ids.includes(p.play_id ?? -1)) };
}

// The own plays of a title: the rows a date change or a removal writes.
export function ownPlayRows(kind: string, tmdb: string): TitlePlay[] {
	const e = cache[playsKey(kind, tmdb)];
	return e && e !== 'loading' && e !== 'error' ? e.episodes.filter((p) => p.watched && p.source === 'own' && p.play_id != null) : [];
}

function setRowDay(kind: string, tmdb: string, id: number, at: string): void {
	const k = playsKey(kind, tmdb);
	const e = cache[k];
	if (!e || e === 'loading' || e === 'error') return;
	cache[k] = { ...e, episodes: e.episodes.map((r) => (r.play_id === id ? { ...r, last_watched_at: at } : r)) };
}

// Change date: move every own play to the chosen day, one PUT per play.
// Returns the old days, which one Undo writes back.
export async function changePlayDates(kind: string, tmdb: string, day: string): Promise<{ id: number; at: string }[]> {
	const rows = ownPlayRows(kind, tmdb);
	const before = rows.map((p) => ({ id: p.play_id as number, at: p.last_watched_at ?? '' }));
	const at = `${day}T12:00:00.000000000Z`;
	for (const p of rows) {
		await api.put(`/my/plays/${p.play_id}`, { id: p.play_id, watched_at: at });
		setRowDay(kind, tmdb, p.play_id as number, at);
	}
	return before;
}

// Undo of a date change: write every old day back.
export async function restorePlayDates(kind: string, tmdb: string, before: { id: number; at: string }[]): Promise<void> {
	for (const b of before) {
		await api.put(`/my/plays/${b.id}`, { id: b.id, watched_at: b.at });
		setRowDay(kind, tmdb, b.id, b.at);
	}
}

// Remove from watched: delete every own play and take the rows out of the
// cache. Returns the removed rows, which one Undo adds back with their days.
export async function removeOwnPlays(kind: string, tmdb: string): Promise<TitlePlay[]> {
	const rows = ownPlayRows(kind, tmdb);
	for (const p of rows) await api.del(`/my/plays/${p.play_id}`);
	const k = playsKey(kind, tmdb);
	const e = cache[k];
	if (e && e !== 'loading' && e !== 'error') {
		const ids = new Set(rows.map((p) => p.play_id));
		cache[k] = { ...e, episodes: e.episodes.filter((r) => !ids.has(r.play_id)) };
	}
	return rows;
}

// Undo of a removal: add every removed play back with its own day.
export async function restoreOwnPlays(kind: string, tmdb: string, rows: TitlePlay[]): Promise<void> {
	for (const p of rows) {
		const body =
			kind === 'movie'
				? { kind, tmdb_id: tmdb, watched_at: p.last_watched_at }
				: { kind, tmdb_id: tmdb, season: p.season, episode: p.episode, watched_at: p.last_watched_at };
		await markPlayed(kind, tmdb, body);
	}
}
