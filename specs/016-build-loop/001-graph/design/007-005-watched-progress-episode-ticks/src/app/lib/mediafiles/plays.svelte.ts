// Stand-in for feature 1's plays.svelte.ts, which this app does not have yet.
// One read of GET /my/watched/{kind}/{key} per title, shared by the progress
// panel, the episode ticks and the mark button, so every part shows the same
// plays. Feature 1 brings the real store and the real routes.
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
