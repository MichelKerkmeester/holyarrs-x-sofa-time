// The My TV shows read of /profile and the words of one show.
import { api } from '#lib/core/api.ts';
import { detailPath } from '#lib/core/paths.ts';

export interface MyShow {
	key: string;
	tmdb_id: string;
	ref: string;
	title_id?: number;
	name: string;
	year?: number;
	poster?: string;
	group: 'in_progress' | 'waiting' | 'finished' | 'dropped';
	watched: number;
	total: number;
	left: number;
	seasons: number;
	next?: { season: number; episode: number; on_server: boolean; state: string };
	upcoming?: { season: number; episode: number; air_day: string };
	on_server: boolean;
	last_watched_at?: string;
}

export interface MyShowsAnswer {
	enabled: boolean;
	linked: boolean;
	shows: MyShow[];
}

// The zone of the browser decides which day is today, so the route takes it.
export async function loadMyShows(): Promise<MyShowsAnswer> {
	const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
	return api.get<MyShowsAnswer>(`/my/shows?tz=${encodeURIComponent(tz)}`);
}

// The link of a row: the Library title when there is one, else the page of the lookup.
export function showHref(s: MyShow): string | null {
	if (s.title_id) return `/library/${s.title_id}`;
	if (s.tmdb_id) return detailPath('show', s.tmdb_id);
	return null;
}
