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

// The question at the next visit: how long a finished item still asks, and the most the asked keys may hold.
export const PROMPT_MAX_AGE_DAYS = 30;
export const SKIP_MAX_BYTES = 8192;

// The still items of one title, for the question on its page.
export async function loadStillTitle(kind: RatingKind, tmdb: string): Promise<StillAnswer> {
	return api.get<StillAnswer>(`/my/ratings/still?kind=${kind}&tmdb_id=${encodeURIComponent(tmdb)}&tz=${encodeURIComponent(tz())}`);
}

// The account's saved picks: name to value, the asked keys and the switch among them.
export async function loadViews(): Promise<Record<string, unknown>> {
	return api.get<Record<string, unknown>>('/my/views');
}

// The switch is off only when it says so; a missing pick means on.
export const questionOff = (value: Record<string, unknown>) => value['ratings.ask'] === 'off';

// The keys of the titles already asked, as a string array; anything else reads as none.
export function readSkipKeys(value: Record<string, unknown>): string[] {
	const v = value['ratings.skipped'];
	return Array.isArray(v) ? v.filter((k): k is string => typeof k === 'string') : [];
}

// One asked key: the kind, the TMDB id and the season, for example movie:603:0.
export const skipKey = (item: { kind: string; tmdb_id: string; season: number }) => `${item.kind}:${item.tmdb_id}:${item.season}`;

// Adds one key and drops the oldest until the ring fits its byte cap. The newest key always stays.
export function cleanSkipRing(keys: string[], next: string): string[] {
	if (keys.includes(next)) return keys;
	const ring = [...keys, next];
	while (new TextEncoder().encode(JSON.stringify(ring)).length > SKIP_MAX_BYTES && ring.length > 1) ring.shift();
	return ring;
}

// Saves one asked key with the keys the account holds right now, so a second tab's keys stay.
export async function saveSkipKey(key: string): Promise<void> {
	const keys = cleanSkipRing(readSkipKeys(await loadViews()), key);
	await api.request('/my/views', { method: 'PUT', body: { 'ratings.skipped': keys }, keepalive: true });
}

// The item the question asks for: the newest watched of this title, a tie going to the higher season.
// Never an older one when the newest does not ask: not from the server, imported only, already asked,
// without a watched date, or finished more than PROMPT_MAX_AGE_DAYS ago.
export function pickPromptItem(items: StillItem[], kind: RatingKind, tmdb: string, asked: string[], now: number): StillItem | null {
	const mine = items
		.filter((i) => i.kind === kind && i.tmdb_id === tmdb && i.watched_at)
		.sort((a, b) => (a.watched_at < b.watched_at ? 1 : a.watched_at > b.watched_at ? -1 : b.season - a.season));
	const item = mine[0];
	if (!item || !item.from_server || item.imported) return null;
	if (asked.includes(skipKey(item))) return null;
	const at = Date.parse(item.watched_at);
	if (!at || now - at > PROMPT_MAX_AGE_DAYS * 86400000) return null;
	return item;
}
