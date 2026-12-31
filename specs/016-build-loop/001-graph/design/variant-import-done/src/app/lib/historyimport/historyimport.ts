// Types and helpers of the Bring in your history page.
import { api, ApiError } from '#lib/core/api.ts';
import type { MySimkl, MyTrakt, SimklDevice, TraktDevice } from '#lib/accounts/index.ts';

export type ImportSource = 'simkl' | 'trakt' | 'sofa_time';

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
	parts: Record<ImportPart, ImportPartPreview>;
}

export type SourceStatus = MySimkl | MyTrakt;
export type DeviceCode = SimklDevice | TraktDevice;

export const statusPath = (source: ImportSource) => `/my/${source}`;
export const previewPath = (source: ImportSource, accountOnly = false) => `/my/${source}/preview${accountOnly ? '?account_only=true' : ''}`;
export const checkPath = (source: ImportSource) => `/my/${source}/check`;

/** The message key of a source's name, so every part of the page names it the same way. */
export const sourceNameKey = (source: ImportSource) => (source === 'sofa_time' ? 'historyimport.file.cardTitle' : `historyimport.${source}`);

// The Sofa Time file: one export ZIP, sent as form field `file`, never read in the browser.
export const SOFA_TIME_MAX_BYTES = 16 * 1024 * 1024;
export const sofaTimePath = '/my/import/sofa-time';

/** What the upload answer says about the file itself, shown as About your file on the check step. */
export interface SofaNotes {
	undated_movies: number;
	undated_episodes: number;
	extra_plays: number;
	bad_scores: number;
	unreadable_entries: number;
	skipped_files: string[];
	unknown_fields: string[];
}

/** The upload answer: the shared preview fields, the token a run confirm sends back, and the file notes. */
export interface SofaUpload extends ImportPreview {
	upload_token: string;
	upload_bytes: number;
	notes: SofaNotes;
}

/** Sends the chosen file as one form field `file`. The browser sets the multipart boundary itself. */
export async function uploadSofaTime(file: File, signal?: AbortSignal): Promise<SofaUpload> {
	const form = new FormData();
	form.append('file', file, file.name);
	return api.request<SofaUpload>(sofaTimePath, { method: 'POST', raw: form, signal });
}

/** The message key for a failed upload. 400 and 415 are the same words: a file that is not a readable export. */
export function sofaUploadError(status: number): string {
	if (status === 400 || status === 415) return 'historyimport.file.badFile';
	if (status === 413) return 'historyimport.file.tooMuch';
	if (status === 403) return 'historyimport.file.notAllowed';
	return 'historyimport.file.offline';
}

// The steps of the page. 008 adds file and 009 adds matches through these same helpers.
export type Step = 'source' | 'check' | 'file' | 'run' | 'done' | 'matches';

/** The step, source and run id of the address, so Back and a reload land on the same step. */
export function stepFromUrl(search: URLSearchParams): { step: Step; source: ImportSource; run: number | null } {
	const raw = search.get('step');
	const step: Step = raw === 'check' || raw === 'file' || raw === 'run' || raw === 'done' || raw === 'matches' ? raw : 'source';
	const given = search.get('source');
	const source: ImportSource = given === 'trakt' || given === 'sofa_time' ? given : 'simkl';
	const run = Number(search.get('run'));
	return { step, source, run: Number.isInteger(run) && run > 0 ? run : null };
}

// The step always stands in the address, because the plain address opens the latest run instead of step 1.
export function stepUrl(step: Step, runId?: number | null, source?: ImportSource): string {
	const q = new URLSearchParams();
	q.set('step', step);
	if (runId) q.set('run', String(runId));
	if (source && (step === 'check' || step === 'file')) q.set('source', source);
	const s = q.toString();
	return `/settings/import-history${s ? `?${s}` : ''}`;
}

// The seven parts, in the order the run answer lists them.
export type ImportPart = 'movies' | 'episodes' | 'ratings' | 'watchlist' | 'lists' | 'favourites' | 'dropped';
export const partOrder: ImportPart[] = ['movies', 'episodes', 'ratings', 'watchlist', 'lists', 'favourites', 'dropped'];

export type RunState = 'queued' | 'running' | 'done' | 'failed' | 'undone';
export type PartState = 'queued' | 'running' | 'done' | 'failed' | 'skipped';

export interface ImportRunPart {
	part: ImportPart;
	state: PartState;
	total: number;
	imported: number;
	skipped: number;
	unmatched: number;
	failed: number;
	undated: number;
	error: string;
}

export interface ImportRun {
	id: number;
	source: ImportSource;
	state: RunState;
	with_movies: boolean;
	with_episodes: boolean;
	with_ratings: boolean;
	with_watchlist: boolean;
	with_lists: boolean;
	with_favourites: boolean;
	with_dropped: boolean;
	download_missing: boolean;
	missing_failed: number;
	error: string;
	created_at: string;
	started_at: string | null;
	finished_at: string | null;
	undone_at: string | null;
	stopped_at: string | null;
	parts: ImportRunPart[];
}

export const runsPath = '/my/import/runs';
export const runPath = (id: number) => `/my/import/runs/${id}`;
export const undoPath = (id: number) => `/my/import/runs/${id}/undo`;
export const stopPath = (id: number) => `/my/import/runs/${id}/stop`;

/** The caller's own runs, newest first, at most ten. */
export const listRuns = () => api.get<{ runs: ImportRun[] }>(runsPath);

/** Stops a queued or running run. A finished or undone run answers 409. */
export const stopRun = (id: number) => api.post<ImportRun>(stopPath(id), {});

/** The view the plain address opens: the newest run that is not undone, or step 1 when there is none. */
export function latestStep(runs: ImportRun[]): { step: Step; run: number | null } {
	const latest = runs.find((r) => r.state !== 'undone');
	if (!latest) return { step: 'source', run: null };
	return latest.state === 'queued' || latest.state === 'running' ? { step: 'run', run: latest.id } : { step: 'done', run: latest.id };
}

/** Starts a run from the chosen switches. A 409 that names a run id throws it on the error body. */
export async function startRun(source: ImportSource, choices: Record<ImportPart, boolean>, signal?: AbortSignal, uploadToken?: string, downloadMissing = false): Promise<ImportRun> {
	return api.request<ImportRun>(runsPath, {
		method: 'POST',
		signal,
		body: {
			source,
			with_movies: choices.movies,
			with_episodes: choices.episodes,
			with_ratings: choices.ratings,
			with_watchlist: choices.watchlist,
			with_lists: choices.lists,
			with_favourites: choices.favourites,
			with_dropped: choices.dropped,
			download_missing: downloadMissing,
			...(uploadToken ? { upload_token: uploadToken } : {})
		}
	});
}

/** One read of a run for the follower: its own request, so aborting ends it. */
export const readRun = (id: number, signal: AbortSignal) => api.alone<ImportRun>(runPath(id), signal);

/** The run id a 409 start answer names, when it names one. */
export function conflictRun(e: unknown): number | null {
	if (e instanceof ApiError && e.status === 409 && typeof e.body.run_id === 'number') return e.body.run_id;
	return null;
}

/** The parts a run actually works on: every part not skipped. */
export function chosenParts(run: ImportRun): ImportRunPart[] {
	return partOrder.map((p) => run.parts.find((x) => x.part === p)).filter((x): x is ImportRunPart => !!x && x.state !== 'skipped');
}

/** What one part has processed: imported, skipped, unmatched and failed all count as read. */
export const processed = (p: ImportRunPart) => p.imported + p.skipped + p.unmatched + p.failed;

/** One percent over all chosen parts: processed items over their totals. */
export function runPercent(run: ImportRun): number {
	const parts = chosenParts(run);
	const total = parts.reduce((n, p) => n + p.total, 0);
	if (!total) return 0;
	return Math.round((parts.reduce((n, p) => n + processed(p), 0) / total) * 100);
}

/** The rows of the check step: one per part, in display order, with what the preview shared. The phone hides the Watchlist row with CSS. */
export interface CheckRow {
	part: ImportPart;
	available: boolean;
	count: number;
	matches: number;
	shows?: number;
	movies?: number;
	missing?: number;
	names?: string[];
}

export function checkRows(preview: ImportPreview): CheckRow[] {
	const order: ImportPart[] = ['episodes', 'movies', 'watchlist', 'ratings', 'lists', 'favourites', 'dropped'];
	return order.map((p) => {
		const part = preview.parts[p];
		return { part: p, available: !!part?.available, count: part?.count ?? 0, matches: part?.library_matches ?? 0, shows: part?.shows, movies: part?.movies, missing: part?.missing, names: part?.names };
	});
}

/** The message key of a part's name. */
export function partKey(part: string): string {
	return `historyimport.part${part.charAt(0).toUpperCase()}${part.slice(1)}`;
}

// The match chooser: the open titles of one run, their candidates and the choice that resolves them.
export interface MatchCandidate {
	tmdb_id: string;
	title: string;
	year: number;
	country?: string;
}

export interface ImportMatch {
	match_id: number;
	kind: 'movie' | 'show';
	source_title: string;
	source_year: number;
	parts: string[];
	episodes: number;
	candidates: MatchCandidate[];
}

export interface MatchList {
	run_id: number;
	state: string;
	matches: ImportMatch[];
}

export interface MatchResult {
	match_id: number;
	run_id: number;
	tmdb_id: string;
	written: boolean;
	rows: Record<string, number>;
}

export const matchesPath = (runId: number) => `/my/import/runs/${runId}/matches`;
export const matchPath = (matchId: number) => `/my/import/matches/${matchId}`;

/** The open titles of one run, with the candidates each one was looked up under. */
export const getMatches = (runId: number) => api.get<MatchList>(matchesPath(runId));

/** Chooses one candidate for one open title. A repeat of the same choice answers written: false. */
export const chooseMatch = (matchId: number, tmdbId: string) => api.put<MatchResult>(matchPath(matchId), { tmdb_id: tmdbId });
