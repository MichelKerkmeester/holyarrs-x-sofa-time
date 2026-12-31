// The watched marks of the signed-in person, one shared cache per title.
// Every tick on a show reads and writes through this state, and it clears on
// sign-out so the next person never sees the marks of the last one.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { toasts } from '#lib/core/toasts.svelte.ts';
import { onSignedOut } from '#lib/core/session.svelte.ts';
import {
	addPlay,
	episodeNumbers,
	hidePlay,
	loadTitle,
	removePlay,
	targetPath,
	type EpisodeState,
	type EpisodeStateRow,
	type PlayRow,
	type PlayTarget,
	type TitlePlays
} from './plays.ts';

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
