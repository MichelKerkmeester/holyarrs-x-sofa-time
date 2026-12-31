// Types and helpers of the Bring in your history page.
import type { MySimkl, MyTrakt, SimklDevice, TraktDevice } from '#lib/accounts/index.ts';

export type ImportSource = 'simkl' | 'trakt';

/** One part of the preview answer, as GET /api/v1/my/{source}/preview answers it. */
export interface ImportPartPreview {
	available: boolean;
	count: number;
	library_matches: number;
	shows?: number;
	movies?: number;
	missing?: number;
	names?: string[];
}

export interface ImportPreview {
	source: ImportSource;
	allowed: boolean;
	signed_in: boolean;
	account: string;
	watch_history_on: boolean;
	partial: boolean;
	counts: { watched_movies: number; watched_episodes: number; plantowatch: number; library_movies: number; library_shows: number };
	parts: Record<'movies' | 'episodes' | 'ratings' | 'watchlist' | 'lists' | 'favourites' | 'dropped', ImportPartPreview>;
}

export type SourceStatus = MySimkl | MyTrakt;
export type DeviceCode = SimklDevice | TraktDevice;

export const statusPath = (source: ImportSource) => `/my/${source}`;
export const previewPath = (source: ImportSource, accountOnly = false) => `/my/${source}/preview${accountOnly ? '?account_only=true' : ''}`;
export const checkPath = (source: ImportSource) => `/my/${source}/check`;

export type Step = 'source' | 'preview';

/** The step and source of the address, so Back and a reload land on the same step. */
export function parseStep(search: URLSearchParams): { step: Step; source: ImportSource } {
	const source: ImportSource = search.get('source') === 'trakt' ? 'trakt' : 'simkl';
	return { step: search.get('step') === 'preview' ? 'preview' : 'source', source };
}

export function stepUrl(step: Step, source: ImportSource): string {
	return step === 'source' ? '/settings/import-history' : `/settings/import-history?step=preview&source=${source}`;
}

/** The rows of the preview: one per available part, in a fixed order. */
export function countRows(preview: ImportPreview): { part: 'episodes' | 'movies' | 'watchlist' | 'ratings' | 'lists'; count: number; matches: number }[] {
	const order = ['episodes', 'movies', 'watchlist', 'ratings', 'lists'] as const;
	return order.filter((p) => preview.parts[p]?.available).map((p) => ({ part: p, count: preview.parts[p].count, matches: preview.parts[p].library_matches }));
}

/** The message key of a part's name. */
export function partKey(part: string): string {
	return `historyimport.part${part.charAt(0).toUpperCase()}${part.slice(1)}`;
}
