// The watched marks of the signed-in person, one shared cache per title.
// Every tick on a show reads and writes through this state, and it clears on
// sign-out so the next person never sees the marks of the last one.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { toasts } from '#lib/core/toasts.svelte.ts';
import { onSignedOut } from '#lib/core/session.svelte.ts';
import {
	addPlay,
	datedBody,
	episodeNumbers,
	hidePlay,
	loadMonthPlays,
	loadTitle,
	loadWatchedFlags,
	removePlay,
	seasonEpisodes,
	targetPath,
	updatePlay,
	type EpisodeState,
	type EpisodeStateRow,
	type HistoryEntryView,
	type PlayEpisode,
	type PlayResult,
	type PlayRow,
	type PlayTarget,
	type RemovedPlays,
	type TitlePlays
} from './plays.ts';
import { api } from '#lib/core/api.ts';

export const playsNow = $state<{ byKey: Record<string, TitlePlays | null> }>({ byKey: {} });

const pending = new Map<string, Promise<TitlePlays | null>>();

function keyOf(target: PlayTarget): string {
	return targetPath(target);
}

// One read per key, shared by every tick that mounts on the same title.
export function loadPlays(target: PlayTarget): Promise<TitlePlays | null> {
	const key = keyOf(target);
	const cached = playsNow.byKey[key];
	if (cached !== undefined) return Promise.resolve(cached);
	const running = pending.get(key);
	if (running) return running;
	const p = loadTitle(target)
		.then((answer) => {
			playsNow.byKey[key] = answer;
			return answer;
		})
		.catch(() => {
			// A failed read shows no ticks and one message per title.
			playsNow.byKey[key] = null;
			toasts.push(t('mediafiles.plays.readFailed'), 'fail');
			return null;
		})
		.finally(() => pending.delete(key));
	pending.set(key, p);
	return p;
}

// A mounted show reads its state again, so a mark made on another device
// appears on the next visit. The old answer stays up while the read runs.
export async function reloadPlays(target: PlayTarget): Promise<void> {
	const key = keyOf(target);
	pending.delete(key);
	try {
		playsNow.byKey[key] = await loadTitle(target);
	} catch {
		playsNow.byKey[key] = null;
		toasts.push(t('mediafiles.plays.readFailed'), 'fail');
	}
}

// Reads the title state again after a failed write, so the ticks show what
// the server actually holds.
async function refresh(target: PlayTarget): Promise<void> {
	const key = keyOf(target);
	pending.delete(key);
	try {
		playsNow.byKey[key] = await loadTitle(target);
	} catch {
		playsNow.byKey[key] = null;
	}
}

function rowAt(answer: TitlePlays | null, season: number, episode: number): number {
	return (answer?.episodes ?? []).findIndex((r) => (r.tmdb_season ?? r.season) === season && (r.tmdb_episode ?? r.episode) === episode);
}

function rowOf(answer: TitlePlays | null, season: number, episode: number): EpisodeStateRow | undefined {
	const at = rowAt(answer, season, episode);
	return at < 0 ? undefined : answer?.episodes[at];
}

// Null while the title answer has not landed, so a card never flashes a state.
export function episodeStateOf(target: PlayTarget, season: number, episode: number): EpisodeState | null {
	const answer = playsNow.byKey[keyOf(target)];
	if (answer === undefined) return null;
	if (!answer || !answer.in_library) return null;
	const row = rowOf(answer, season, episode);
	if (!row) return { watched: false };
	return { watched: !!row.watched && !row.hidden, playId: row.play_id, synced: !!row.synced };
}

// Puts a row in the cached answer, matched on TMDB or source numbers.
function putRow(key: string, season: number, episode: number, row: EpisodeStateRow): void {
	const answer = playsNow.byKey[key];
	if (!answer) return;
	const rows = answer.episodes ?? [];
	const at = rowAt(answer, season, episode);
	const episodes = at < 0 ? [...rows, row] : rows.map((r, i) => (i === at ? row : r));
	playsNow.byKey[key] = { ...answer, episodes };
}

// The 201 answer carries the saved play, so the ticks move when the server
// answered and not before.
function applyPlay(key: string, season: number, episode: number, id: number, watchedAt: string, importRunId?: number | null): void {
	const answer = playsNow.byKey[key];
	const row = rowOf(answer ?? null, season, episode);
	const plays: PlayRow[] = [...(row?.plays ?? []), { id, watched_at: watchedAt, import_run_id: importRunId }];
	putRow(key, season, episode, {
		...(row ?? { season, episode }),
		watched: true,
		hidden: false,
		source: importRunId ? row?.source : 'own',
		synced: importRunId ? true : false,
		play_id: id,
		last_watched_at: watchedAt,
		plays
	});
}

// Removes one play from the cached row and keeps the row watched while
// another own play or a synced play still counts.
function applyRemovedPlay(key: string, season: number, episode: number, id: number): void {
	const answer = playsNow.byKey[key];
	const row = rowOf(answer ?? null, season, episode);
	if (!row) return;
	const plays = (row.plays ?? []).filter((p) => p.id !== id);
	const own = plays[plays.length - 1];
	putRow(key, season, episode, {
		...row,
		plays,
		play_id: own?.id,
		watched: plays.length > 0 || !!row.synced,
		last_watched_at: own?.watched_at ?? row.last_watched_at
	});
}

export async function tickEpisode(target: PlayTarget, season: number, episode: number): Promise<void> {
	const key = keyOf(target);
	try {
		const result = await addPlay(target, season, episode);
		const id = result.ids?.[0];
		if (id !== undefined) applyPlay(key, season, episode, id, result.watched_at);
		toasts.push(t('mediafiles.plays.markedEpisode', { season, episode }), 'ok', {
			action: { label: t('mediafiles.plays.undo'), run: () => void undoTick(target, season, episode, id) }
		});
	} catch {
		await refresh(target);
		toasts.push(t('mediafiles.plays.failed'), 'fail');
	}
}

async function undoTick(target: PlayTarget, season: number, episode: number, id: number | undefined): Promise<void> {
	if (id === undefined) return;
	try {
		await removePlay(id);
		applyRemovedPlay(keyOf(target), season, episode, id);
		toasts.push(t('mediafiles.plays.removedEpisode', { season, episode }), 'ok');
	} catch {
		await refresh(target);
		toasts.push(t('mediafiles.plays.failed'), 'fail');
	}
}

export async function untickEpisode(target: PlayTarget, season: number, episode: number): Promise<void> {
	const key = keyOf(target);
	const row = rowOf(playsNow.byKey[key] ?? null, season, episode);
	if (!row) return;
	// The own plays of the episode, kept whole for the Undo.
	const before = row.plays ?? [];
	const hiddenBefore = row.hidden_before;
	let hid = false;
	try {
		if (row.play_id) await removePlay(row.play_id);
		// No own play left and a synced play counts: hide it up to now.
		const ownLeft = before.length - (row.play_id ? 1 : 0);
		if (ownLeft <= 0 && row.synced) {
			const numbers = episodeNumbers({ season, episode });
			await hidePlay(target, numbers.season, numbers.episode, new Date().toISOString());
			hid = true;
		}
		if (row.play_id) applyRemovedPlay(key, season, episode, row.play_id);
		if (hid) {
			const now = new Date().toISOString();
			const base = rowOf(playsNow.byKey[key] ?? null, season, episode) ?? row;
			putRow(key, season, episode, { ...base, watched: false, hidden: true, hidden_before: now, play_id: undefined, plays: [] });
		}
		const still = episodeStateOf(target, season, episode);
		const text = hid
			? t('mediafiles.plays.syncedHiddenEpisode', { season, episode })
			: still?.watched
				? t('mediafiles.plays.onePlayRemoved', { season, episode })
				: t('mediafiles.plays.removedEpisode', { season, episode });
		toasts.push(text, 'ok', {
			action: { label: t('mediafiles.plays.undo'), run: () => void restoreTick(target, season, episode, before, hid ? hiddenBefore : undefined) }
		});
	} catch {
		await refresh(target);
		toasts.push(t('mediafiles.plays.hideFailed'), 'fail');
	}
}

// Undo puts every removed play back with its own date and import run, and
// shows a hidden synced play again with its old hidden time.
async function restoreTick(
	target: PlayTarget,
	season: number,
	episode: number,
	before: PlayRow[],
	hiddenBefore?: string
): Promise<void> {
	const key = keyOf(target);
	try {
		for (const play of before) {
			const result = await addPlay(target, season, episode, play.watched_at, play.import_run_id);
			const id = result.ids?.[0];
			if (id !== undefined) applyPlay(key, season, episode, id, play.watched_at, play.import_run_id);
		}
		if (hiddenBefore !== undefined) {
			const numbers = episodeNumbers({ season, episode });
			await hidePlay(target, numbers.season, numbers.episode, hiddenBefore || '1970-01-01T00:00:00Z');
			const row = rowOf(playsNow.byKey[key] ?? null, season, episode);
			if (row) putRow(key, season, episode, { ...row, watched: true, hidden: false, hidden_before: hiddenBefore || undefined });
		}
	} catch {
		await refresh(target);
		toasts.push(t('mediafiles.plays.failed'), 'fail');
	}
}

onSignedOut(() => {
	playsNow.byKey = {};
	pending.clear();
});

// Whether the title is in the Library, null while the answer has not landed.
export function titleInLibrary(target: PlayTarget): boolean | null {
	const answer = playsNow.byKey[keyOf(target)];
	if (answer === undefined) return null;
	return !!answer && answer.in_library;
}

// The tick state of one season: none, some or all of its aired episodes
// watched. Null while the answer has not landed, and null when the season has
// no aired episode, because then no tick mounts.
export function seasonStateOf(target: PlayTarget, season: number, episodes: PlayEpisode[], today: string): 'none' | 'some' | 'all' | null {
	const answer = playsNow.byKey[keyOf(target)];
	if (answer === undefined) return null;
	if (!answer || !answer.in_library) return null;
	const aired = seasonEpisodes(episodes, season, today);
	if (!aired.length) return null;
	const n = aired.filter((e) => episodeStateOf(target, season, e.episode)?.watched).length;
	return n === 0 ? 'none' : n === aired.length ? 'all' : 'some';
}

// Marks episodes and returns the created ids. No toast here, so a caller can
// gather several calls under one Undo. The 201 answer carries the saved plays,
// so the ticks move when the server answered.
export async function markEpisode(target: PlayTarget, episodes: PlayEpisode[], watchedAt?: string): Promise<number[]> {
	const key = keyOf(target);
	const numbers = episodes.map((e) => episodeNumbers(e));
	const result = await api.post<PlayResult>('/my/plays', datedBody(target, numbers, watchedAt));
	const ids = result.ids ?? [];
	const at = result.watched_at ?? watchedAt ?? new Date().toISOString();
	numbers.forEach((n, i) => {
		const id = ids[i];
		if (id !== undefined) applyPlay(key, n.season, n.episode, id, at);
	});
	return ids;
}

// A season batch sends at most 200 episodes per request.
export async function markSeason(target: PlayTarget, episodes: PlayEpisode[], watchedAt?: string): Promise<number[]> {
	const ids: number[] = [];
	for (let i = 0; i < episodes.length; i += 200) {
		ids.push(...(await markEpisode(target, episodes.slice(i, i + 200), watchedAt)));
	}
	return ids;
}

export async function markMovie(target: PlayTarget, watchedAt?: string): Promise<number[]> {
	return markEpisode(target, [{ season: 0, episode: 0 }], watchedAt);
}

// A rewatch only adds plays and hides nothing. When the only play is a synced
// one under 24 hours old, it is saved as an own play first, so both viewings
// stay listed.
export async function addRewatch(target: PlayTarget, season: number, episode: number, watchedAt?: string): Promise<number[]> {
	const row = rowOf(playsNow.byKey[keyOf(target)] ?? null, season, episode);
	const ids: number[] = [];
	const synced = row?.plays?.find((p) => p.import_run_id);
	if (row?.synced && !row.play_id && synced && Date.now() - new Date(synced.watched_at).getTime() < 24 * 3600 * 1000) {
		ids.push(...(await markEpisode(target, [{ season, episode }], synced.watched_at)));
	}
	ids.push(...(await markEpisode(target, [{ season, episode }], watchedAt)));
	return ids;
}

// The target a cache key stands for, read back from its path.
function targetOfKey(key: string): PlayTarget {
	const parts = key.split('/');
	const kind = (parts[3] ?? 'show') as 'movie' | 'show';
	const ident = decodeURIComponent(parts[4] ?? '');
	return ident.includes(':') ? { kind, tmdb_id: '', ref: ident } : { kind, tmdb_id: ident, ref: '' };
}

// Removes one play id from whichever cached row holds it.
function applyRemovedPlayId(key: string, id: number): void {
	const answer = playsNow.byKey[key];
	if (!answer) return;
	for (const row of answer.episodes ?? []) {
		if (!(row.plays ?? []).some((p) => p.id === id)) continue;
		applyRemovedPlay(key, row.tmdb_season ?? row.season, row.tmdb_episode ?? row.episode, id);
		return;
	}
}

// One toast with an Undo that deletes every created id.
export function undoCreated(ids: number[], message: string, target?: PlayTarget): void {
	toasts.push(message, 'ok', {
		action: {
			label: t('mediafiles.plays.undo'),
			run: () =>
				void (async () => {
					try {
						for (const id of ids) await removePlay(id);
						if (target) {
							const key = keyOf(target);
							for (const id of ids) applyRemovedPlayId(key, id);
						}
					} catch {
						if (target) await refresh(target);
						toasts.push(t('mediafiles.plays.failed'), 'fail');
					}
				})()
		}
	});
}

// Removes the own plays of the episodes and hides their synced ones up to now.
// Returns what was taken away, whole, for the Undo.
export async function removeWatched(target: PlayTarget, episodes: PlayEpisode[]): Promise<RemovedPlays> {
	const key = keyOf(target);
	const answer = playsNow.byKey[key] ?? null;
	const removed: RemovedPlays = { target, plays: [], hidden: [] };
	for (const e of episodes) {
		const row = rowOf(answer, e.season, e.episode);
		if (!row) continue;
		for (const p of row.plays ?? []) {
			if (p.id === undefined) continue;
			await removePlay(p.id);
			removed.plays.push({ season: e.season, episode: e.episode, id: p.id, watched_at: p.watched_at, import_run_id: p.import_run_id });
		}
		if (row.synced) {
			const numbers = episodeNumbers(e);
			await hidePlay(target, numbers.season, numbers.episode, new Date().toISOString());
			removed.hidden.push({ season: e.season, episode: e.episode, hidden_before: row.hidden_before });
		}
		putRow(key, e.season, e.episode, { ...row, watched: false, hidden: !!row.synced, play_id: undefined, plays: [] });
	}
	return removed;
}

// Undo puts every removed play back with its own date and import run, one
// request per play, and writes the old hidden time or the epoch when there
// was none.
export async function restoreWatched(removed: RemovedPlays): Promise<void> {
	const { target } = removed;
	const key = keyOf(target);
	try {
		for (const p of removed.plays) {
			const result = await addPlay(target, p.season, p.episode, p.watched_at, p.import_run_id);
			const id = result.ids?.[0];
			if (id !== undefined) applyPlay(key, p.season, p.episode, id, p.watched_at, p.import_run_id);
		}
		for (const h of removed.hidden) {
			const numbers = episodeNumbers(h);
			await hidePlay(target, numbers.season, numbers.episode, h.hidden_before || '1970-01-01T00:00:00Z');
			const row = rowOf(playsNow.byKey[key] ?? null, h.season, h.episode);
			if (row) putRow(key, h.season, h.episode, { ...row, watched: true, hidden: false, hidden_before: h.hidden_before });
		}
	} catch {
		await refresh(target);
		toasts.push(t('mediafiles.plays.failed'), 'fail');
	}
}

// Changes the date of one own play, updates the cached row that holds it and
// reads that title state again.
export async function updatePlayDate(id: number, watchedAt: string): Promise<void> {
	await updatePlay(id, watchedAt);
	for (const key of Object.keys(playsNow.byKey)) {
		const answer = playsNow.byKey[key];
		if (!answer) continue;
		let found = false;
		const episodes = (answer.episodes ?? []).map((row) => {
			if (!(row.plays ?? []).some((p) => p.id === id)) return row;
			found = true;
			return {
				...row,
				last_watched_at: watchedAt,
				plays: (row.plays ?? []).map((p) => (p.id === id ? { ...p, watched_at: watchedAt } : p))
			};
		});
		if (!found) continue;
		playsNow.byKey[key] = { ...answer, episodes };
		pending.delete(key);
		try {
			playsNow.byKey[key] = await loadTitle(targetOfKey(key));
		} catch {
			playsNow.byKey[key] = null;
		}
	}
}

// The month the history page shows, with the flags of the watch history switch.
export const historyNow = $state<{
	month: string;
	entries: HistoryEntryView[];
	undated: number;
	enabled: boolean;
	linked: boolean;
	loading: boolean;
	failed: boolean;
}>({ month: '', entries: [], undated: 0, enabled: true, linked: true, loading: false, failed: false });

// The plays without a date, read when the person opens Date unknown.
export const undatedNow = $state<{ entries: HistoryEntryView[]; loading: boolean; failed: boolean; open: boolean }>({
	entries: [],
	loading: false,
	failed: false,
	open: false
});

let historyAsk = 0;

// Reads one month and the flags together. An answer that is not the newest
// is dropped, so a late month never replaces the month the person picked.
export async function loadHistoryMonth(month: string, tz: string): Promise<void> {
	const ask = ++historyAsk;
	historyNow.loading = true;
	historyNow.failed = false;
	try {
		const [plays, flags] = await Promise.all([loadMonthPlays(month, tz), loadWatchedFlags()]);
		if (ask !== historyAsk) return;
		historyNow.month = plays.month;
		historyNow.entries = plays.entries ?? [];
		historyNow.undated = plays.undated ?? 0;
		historyNow.enabled = flags.enabled;
		historyNow.linked = flags.linked;
	} catch {
		if (ask !== historyAsk) return;
		historyNow.failed = true;
	} finally {
		if (ask === historyAsk) historyNow.loading = false;
	}
}

// Opens or closes the list of plays without a date. The month state stays.
export async function loadUndated(tz: string): Promise<void> {
	undatedNow.open = true;
	undatedNow.loading = true;
	undatedNow.failed = false;
	try {
		const plays = await loadMonthPlays('none', tz);
		undatedNow.entries = plays.entries ?? [];
	} catch {
		undatedNow.failed = true;
	} finally {
		undatedNow.loading = false;
	}
}

onSignedOut(() => {
	historyNow.month = '';
	historyNow.entries = [];
	historyNow.undated = 0;
	historyNow.loading = false;
	historyNow.failed = false;
	undatedNow.entries = [];
	undatedNow.open = false;
	undatedNow.loading = false;
	undatedNow.failed = false;
});
