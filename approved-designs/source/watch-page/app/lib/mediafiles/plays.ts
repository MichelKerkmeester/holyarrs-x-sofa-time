// The marking client of feature 1, drawn small for the mockup: the target key,
// the title state read, the season read and the two play writes.
import { api } from '#lib/core/api.ts';

export interface PlayTarget {
	kind: 'movie' | 'show';
	tmdb_id?: string;
	ref?: string;
}

export interface PlayEpisode {
	season: number;
	episode: number;
}

export interface PlayRow {
	id: number;
	season: number;
	episode: number;
	watched_at: string;
}

export interface TitlePlays {
	kind: string;
	tmdb_id: string;
	ref: string;
	title_id: number;
	in_library: boolean;
	plays: PlayRow[];
	hidden: boolean;
}

export interface SeasonEpisode {
	number: number;
	name?: string;
	air_day?: string | null;
}

// The key of a target in the read path: the TMDB id, else the ref.
export function targetKey(target: PlayTarget): string {
	return target.tmdb_id || target.ref || '';
}

// An episode counts as aired when its air day is known and not after today.
export function isAired(airDay: string | null | undefined, today: string): boolean {
	return !!airDay && airDay <= today;
}

// The person's own plays of one title, for the earlier-episode question.
export async function loadTitlePlays(target: PlayTarget): Promise<TitlePlays> {
	return api.get<TitlePlays>(`/my/watched/${target.kind}/${targetKey(target)}`);
}

// The episodes of one season with their air days, from the metadata route.
export async function loadSeasonEpisodes(target: PlayTarget, season: number): Promise<SeasonEpisode[]> {
	if (target.kind !== 'show' || !target.tmdb_id || season <= 0) return [];
	try {
		const a = await api.get<{ episodes?: SeasonEpisode[] }>(`/metadata/show/${target.tmdb_id}/seasons/${season}`);
		return a?.episodes ?? [];
	} catch {
		return [];
	}
}

// Earlier aired episodes of the same season that no play covers yet.
export function earlierUnwatched(episodes: SeasonEpisode[], plays: TitlePlays, season: number, episode: number, today: string): PlayEpisode[] {
	const seen = new Set(plays.plays.filter((p) => p.season === season).map((p) => p.episode));
	return episodes
		.filter((e) => e.number < episode && isAired(e.air_day, today) && !seen.has(e.number))
		.map((e) => ({ season, episode: e.number }))
		.sort((a, b) => a.episode - b.episode);
}

// One play per call; the answer keeps the created ids for Undo.
export async function addPlay(target: PlayTarget, season: number, episode: number): Promise<{ ids: number[]; title_id: number; watched_at: string }> {
	return api.post<{ ids: number[]; title_id: number; watched_at: string }>('/my/plays', {
		kind: target.kind,
		tmdb_id: target.tmdb_id ?? '',
		ref: target.ref ?? '',
		season,
		episode
	});
}

export async function removePlay(id: number): Promise<void> {
	return api.del(`/my/plays/${id}`);
}
