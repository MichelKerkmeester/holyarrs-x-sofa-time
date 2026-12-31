// Personal plays: the key of a title, the numbers of an episode and the API
// calls of the watched marks. The routes belong to the personal plays API.
import { api, ApiError } from '#lib/core/api.ts';
import { todayDay } from './month-picker.ts';

export interface PlayTarget {
	kind: 'movie' | 'show';
	tmdb_id: string;
	ref: string;
}

export interface PlayEpisode {
	season: number;
	episode: number;
	air_day?: string;
	name?: string;
	tmdb_season?: number;
	tmdb_episode?: number;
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

// Changes the date of one own play. The answer carries the saved row.
export async function updatePlay(id: number, watchedAt: string): Promise<{ id: number; watched_at: string }> {
	return api.put<{ id: number; watched_at: string }>(`/my/plays/${id}`, { watched_at: watchedAt });
}

// The body of one mark: a single episode or movie, or a batch list of episodes.
// An absent date means now; an empty date says the day is unknown.
export function datedBody(target: PlayTarget, episodes: { season: number; episode: number }[], watchedAt?: string, importRunId?: number | null) {
	const body: Record<string, unknown> = { kind: target.kind };
	if (target.tmdb_id) body.tmdb_id = target.tmdb_id;
	else body.ref = target.ref;
	if (episodes.length === 1) {
		body.season = episodes[0].season;
		body.episode = episodes[0].episode;
	} else {
		body.episodes = episodes.map((e) => ({ season: e.season, episode: e.episode }));
	}
	if (watchedAt === '') body.date_unknown = true;
	else if (watchedAt) body.watched_at = watchedAt;
	if (importRunId) body.import_run_id = importRunId;
	return body;
}

export type DateChoice = 'now' | 'release' | 'earlier';

// The time a date choice stores: the earlier of local noon on that day and
// now, sent in UTC. Just now stores the current time.
export function dateChoiceToIso(choice: DateChoice, day: string, now = new Date()): string {
	if (choice === 'now') return now.toISOString();
	const [y, m, d] = day.split('-').map(Number);
	const noon = new Date(y, m - 1, d, 12, 0, 0);
	return (noon.getTime() > now.getTime() ? now : noon).toISOString();
}

// A new mark starts at Just now. A sheet that edits a date starts at Pick a
// date, also when the play has no date (value is the empty string).
export function defaultDateChoice(value: string | null | undefined): DateChoice {
	return value === null || value === undefined ? 'now' : 'earlier';
}

// The aired episodes of one season, in episode order.
export function seasonEpisodes(episodes: PlayEpisode[], season: number, today = todayDay()): PlayEpisode[] {
	return episodes
		.filter((e) => e.season === season && isAired(e.air_day, today))
		.sort((a, b) => a.episode - b.episode);
}

// The aired episodes before the ticked one that are not watched yet.
export function earlierUnwatched(
	episodes: PlayEpisode[],
	season: number,
	episode: number,
	watched: (e: PlayEpisode) => boolean,
	today = todayDay()
): PlayEpisode[] {
	return seasonEpisodes(episodes, season, today).filter((e) => e.episode < episode && !watched(e));
}

// Episode numbers as words for the question: 3, 4 and 5, and a range from
// five numbers on so the button fits a phone.
export function episodeList(numbers: number[]): string {
	if (numbers.length >= 5) return `${numbers[0]} to ${numbers[numbers.length - 1]}`;
	if (numbers.length === 1) return String(numbers[0]);
	const head = numbers.slice(0, -1).join(', ');
	return `${head} and ${numbers[numbers.length - 1]}`;
}

// What a removal took away, kept whole so one Undo puts every play back with
// its own date, import run and old hidden time.
export interface RemovedPlays {
	target: PlayTarget;
	plays: { season: number; episode: number; id: number; watched_at: string; import_run_id?: number | null }[];
	hidden: { season: number; episode: number; hidden_before?: string }[];
}

// The tick state of one season: none, some or all of its aired episodes watched.
export type SeasonTickState = 'none' | 'some' | 'all';

// A rewatch control appears for a watched title or episode, own or synced.
export function rewatchAllowed(state: EpisodeState | null): boolean {
	return !!state?.watched;
}

// The episodes of one season, read on the press when the caller passed no
// list. Best effort: a show without an episode source or a failed read
// answers an empty list, so the tick marks the episode and asks nothing.
export async function loadSeasonEpisodes(target: PlayTarget, season: number): Promise<PlayEpisode[]> {
	if (target.kind !== 'show' || !target.tmdb_id) return [];
	try {
		const answer = await api.get<{ episodes?: { number: number; name?: string; air_day?: string }[] }>(
			`/metadata/show/${encodeURIComponent(target.tmdb_id)}/seasons/${season}`
		);
		return (answer.episodes ?? []).map((e) => ({ season, episode: e.number, name: e.name, air_day: e.air_day }));
	} catch {
		return [];
	}
}

// One row of the history month answer. A synced-only row has no own id.
export interface HistoryEntryView {
	id?: number;
	kind: 'movie' | 'show';
	tmdb_id: string;
	ref: string;
	title_id: number;
	name: string;
	year: number;
	season: number;
	episode: number;
	display_season: number;
	display_episode: number;
	episode_name?: string;
	watched_at: string;
	source: 'own' | 'plex' | 'jellyfin' | 'emby' | 'silo' | 'kodi' | 'trakt' | 'simkl';
	own: boolean;
	synced: boolean;
	rewatch: boolean;
	import_run_id?: number;
	release_date?: string;
}

export interface MonthPlays {
	month: string;
	kind: string;
	undated: number;
	entries: HistoryEntryView[];
}

export interface WatchedFlags {
	enabled: boolean;
	linked: boolean;
}

// The plays of one month, in the zone of the viewer, both kinds at once.
export async function loadMonthPlays(month: string, tz: string): Promise<MonthPlays> {
	return api.get<MonthPlays>(`/my/plays?month=${encodeURIComponent(month)}&tz=${encodeURIComponent(tz)}`);
}

// The watch history switch and whether any history account is linked.
export async function loadWatchedFlags(): Promise<WatchedFlags> {
	const answer = await api.get<{ enabled?: boolean; linked?: boolean }>('/my/watched');
	return { enabled: !!answer.enabled, linked: !!answer.linked };
}
