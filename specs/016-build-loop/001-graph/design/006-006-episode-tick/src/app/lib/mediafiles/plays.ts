// Personal plays: the key of a title, the numbers of an episode and the API
// calls of the watched marks. The routes belong to the personal plays API.
import { api, ApiError } from '#lib/core/api.ts';

export interface PlayTarget {
	kind: 'movie' | 'show';
	tmdb_id: string;
	ref: string;
}

export interface PlayEpisode {
	season: number;
	episode: number;
	air_day?: string;
	displaySeason?: number;
	displayEpisode?: number;
}

export interface EpisodeNumberInput {
	season: number;
	episode: number;
	tmdb_season?: number;
	tmdb_episode?: number;
	outside_order?: boolean;
}

export interface PlayRow {
	id: number;
	watched_at: string;
	import_run_id?: number | null;
}

export interface EpisodeStateRow {
	season: number;
	episode: number;
	tmdb_season?: number;
	tmdb_episode?: number;
	watched: boolean;
	hidden?: boolean;
	last_watched_at?: string;
	source?: string;
	synced?: boolean;
	play_id?: number;
	plays?: PlayRow[];
	hidden_before?: string;
}

export interface TitlePlays {
	in_library: boolean;
	title_id?: number;
	episodes: EpisodeStateRow[];
}

export interface EpisodeState {
	watched: boolean;
	playId?: number;
	synced?: boolean;
}

export interface PlayResult {
	ids: number[];
	title_id: number | null;
	watched_at: string;
}

// A numeric TMDB id counts only when it is not the TVDB or TVMaze id copied
// into the wrong field. Otherwise the first present id in tvmaze, tvdb, imdb
// order becomes the ref key, as source:id.
export function playTarget(kind: 'movie' | 'show', ids: Record<string, string | number | null | undefined> | null | undefined): PlayTarget {
	const get = (k: string) => {
		const v = ids?.[k];
		return v === null || v === undefined ? '' : String(v).trim();
	};
	const tmdb = get('tmdb');
	const numeric = /^\d+$/.test(tmdb) && tmdb !== get('tvdb') && tmdb !== get('tvmaze');
	if (numeric) return { kind, tmdb_id: tmdb, ref: '' };
	for (const source of ['tvmaze', 'tvdb', 'imdb']) {
		const id = get(source);
		if (id) return { kind, tmdb_id: '', ref: `${source}:${id}` };
	}
	return { kind, tmdb_id: '', ref: '' };
}

export function targetPath(target: PlayTarget): string {
	return `/my/watched/${target.kind}/${encodeURIComponent(target.tmdb_id || target.ref)}`;
}

// The numbers a mark sends: the TMDB or source numbers, never display numbers.
export function episodeNumbers(ep: EpisodeNumberInput): { season: number; episode: number } {
	return { season: ep.tmdb_season ?? ep.season, episode: ep.tmdb_episode ?? ep.episode };
}

// An episode counts as aired when its air day is known and not after today.
export function isAired(airDay: string | null | undefined, today: string): boolean {
	return !!airDay && /^\d{4}-\d{2}-\d{2}$/.test(airDay) && airDay <= today;
}

export function playBody(target: PlayTarget, season: number, episode: number, watchedAt?: string, importRunId?: number | null) {
	const body: Record<string, unknown> = { kind: target.kind, season, episode };
	if (target.tmdb_id) body.tmdb_id = target.tmdb_id;
	else body.ref = target.ref;
	// An absent date means now; an empty date says the day is unknown.
	if (watchedAt === '') body.date_unknown = true;
	else if (watchedAt) body.watched_at = watchedAt;
	if (importRunId) body.import_run_id = importRunId;
	return body;
}

// The title state of one key. A 404 means no state for this person: no ticks.
export async function loadTitle(target: PlayTarget): Promise<TitlePlays | null> {
	try {
		return await api.get<TitlePlays>(targetPath(target));
	} catch (e) {
		if (e instanceof ApiError && e.status === 404) return null;
		throw e;
	}
}

export async function addPlay(target: PlayTarget, season: number, episode: number, watchedAt?: string, importRunId?: number | null): Promise<PlayResult> {
	return api.post<PlayResult>('/my/plays', playBody(target, season, episode, watchedAt, importRunId));
}

export async function removePlay(id: number): Promise<void> {
	try {
		await api.del(`/my/plays/${id}`);
	} catch (e) {
		// Another tab removed the play first: not a failure.
		if (!(e instanceof ApiError && e.status === 404)) throw e;
	}
}

export async function hidePlay(target: PlayTarget, season: number, episode: number, hiddenBefore: string): Promise<void> {
	const body: Record<string, unknown> = { kind: target.kind, season, episode, hidden_before: hiddenBefore };
	if (target.tmdb_id) body.tmdb_id = target.tmdb_id;
	else body.ref = target.ref;
	await api.put('/my/unwatched', body);
}
