// Own scores of the signed-in person: types, limits and the calls of the four rating routes.
import { api } from '#lib/core/api.ts';

export type RatingKind = 'movie' | 'show';

// One saved row. import_run_id stands only when the row came from an import run.
export type Rating = {
	kind: string;
	tmdb_id: string;
	season: number;
	score: number;
	note: string;
	import_run_id?: number;
	created_at: string;
	updated_at: string;
};

export const RATING_NOTE_MAX = 280;

export const ratingUrl = (kind: RatingKind, tmdb: string) => `/my/ratings/${kind}/${encodeURIComponent(tmdb)}`;

// All own rows of one title, ordered by season. Empty is an empty list.
export async function loadTitleRatings(kind: RatingKind, tmdb: string): Promise<Rating[]> {
	const r = await api.get<{ ratings: Rating[] }>(ratingUrl(kind, tmdb));
	return r.ratings ?? [];
}

// Saves or replaces one row. An absent import_run_id clears the origin of the row.
export async function saveRating(kind: RatingKind, tmdb: string, season: number, score: number, note: string, importRunId?: number): Promise<Rating> {
	const r = await api.put<{ rating: Rating }>(ratingUrl(kind, tmdb), { season, score, note, ...(importRunId ? { import_run_id: importRunId } : {}) });
	return r.rating;
}

export async function deleteRating(kind: RatingKind, tmdb: string, season: number): Promise<void> {
	await api.del(`${ratingUrl(kind, tmdb)}?season=${season}`);
}

export const ratingAt = (rows: Rating[], season: number) => rows.find((r) => r.season === season);

// The row the tile shows: the newest saved one, a season row included.
export function newestRow(rows: Rating[]): Rating | undefined {
	return rows.reduce<Rating | undefined>((best, r) => (!best || r.updated_at > best.updated_at ? r : best), undefined);
}

// A positive TMDB id, as the routes are keyed by it.
export const tmdbOK = (tmdb: string) => /^[1-9]\d*$/.test(tmdb);

// One watched title or finished season that still has no own score.
export type StillItem = {
	kind: RatingKind;
	tmdb_id: string;
	season: number;
	name: string;
	poster: string;
	watched_at: string;
	again: boolean;
	on_server: boolean;
	imported: boolean;
	from_server: boolean;
};

export type StillAnswer = {
	enabled: boolean;
	linked: boolean;
	items: StillItem[];
	total: number;
	complete: boolean;
};

// A history row keeps the rating fields and gains the title's name, poster and Library mark.
export type HistoryRow = Rating & { name: string; poster: string; on_server: boolean };

const tz = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

// The still list, newest watched first. complete stays false while lookups are out.
export async function loadStill(limit: number, offset = 0): Promise<StillAnswer> {
	return api.get<StillAnswer>(`/my/ratings/still?limit=${limit}&offset=${offset}&tz=${encodeURIComponent(tz())}`);
}

// The own scores, newest first, with the title's name and poster filled for the page asked.
export async function loadHistory(limit: number, offset = 0): Promise<{ ratings: HistoryRow[]; total: number }> {
	return api.get<{ ratings: HistoryRow[]; total: number }>(`/my/ratings?limit=${limit}&offset=${offset}`);
}
