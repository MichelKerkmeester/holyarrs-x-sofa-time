// The own scores of the signed-in person, kept per title so every part of the page reads the same rows.
// Signed out, nothing is asked and nothing is kept; a sign-out clears every cached row.
import { onSignedOut, session } from '#lib/core/session.svelte.ts';
import { deleteRating, loadHistory, loadStill, loadTitleRatings, saveRating, type Rating, type RatingKind, type StillAnswer, type StillItem } from './ratings.ts';

// The still list asks again while the answer says complete is false, at most five times.
const STILL_TRIES = 5;
const STILL_WAIT_MS = 2000;
const STILL_FIRST = 6;

export function createRatings() {
	const s = $state<{ rows: Record<string, Rating[] | undefined> }>({ rows: {} });
	const still = $state<{ answer: StillAnswer | undefined; loading: boolean; error: string; tries: number }>({ answer: undefined, loading: false, error: '', tries: 0 });
	const key = (kind: RatingKind, tmdb: string) => `${kind}:${tmdb}`;
	const signedIn = () => session.s.state === 'signed_in';

	onSignedOut(() => {
		s.rows = {};
		still.answer = undefined;
	});

	// Reads the rows once per title. Signed out, the read never happens.
	async function load(kind: RatingKind, tmdb: string): Promise<Rating[]> {
		if (!signedIn()) return [];
		const k = key(kind, tmdb);
		if (s.rows[k] !== undefined) return s.rows[k] ?? [];
		try {
			const rows = await loadTitleRatings(kind, tmdb);
			s.rows[k] = rows;
			return rows;
		} catch {
			s.rows[k] = [];
			return [];
		}
	}

	// Reads the rows again whatever the cache holds and lets the failure through. The sheet uses this on each open.
	async function refresh(kind: RatingKind, tmdb: string): Promise<Rating[]> {
		const rows = await loadTitleRatings(kind, tmdb);
		s.rows[key(kind, tmdb)] = rows;
		return rows;
	}

	// The still list: the first six rows, then the rest on Show more. An incomplete answer is asked again.
	async function refreshStill(): Promise<void> {
		if (!signedIn()) return;
		still.loading = true;
		still.error = '';
		still.tries = 0;
		try {
			still.answer = await loadStill(STILL_FIRST);
			still.tries = 1;
			while (still.answer && !still.answer.complete && still.tries < STILL_TRIES) {
				await new Promise((done) => setTimeout(done, STILL_WAIT_MS));
				still.answer = await loadStill(STILL_FIRST);
				still.tries += 1;
			}
		} catch (e) {
			still.error = e instanceof Error ? e.message : '';
		} finally {
			still.loading = false;
		}
	}

	async function moreStill(): Promise<void> {
		const a = still.answer;
		if (!a || a.items.length >= a.total) return;
		const next = await loadStill(200, a.items.length);
		still.answer = { ...next, items: [...a.items, ...next.items] };
	}

	// A saved row leaves the list at once; the Undo puts it back where it stood.
	function takeStillRow(item: StillItem): number {
		const a = still.answer;
		if (!a) return -1;
		const at = a.items.findIndex((x) => x.kind === item.kind && x.tmdb_id === item.tmdb_id && x.season === item.season);
		if (at < 0) return -1;
		still.answer = { ...a, items: a.items.filter((_, i) => i !== at), total: Math.max(0, a.total - 1) };
		return at;
	}

	function putStillRow(item: StillItem, at: number): void {
		const a = still.answer;
		if (!a || at < 0) return;
		const items = [...a.items];
		items.splice(Math.min(at, items.length), 0, item);
		still.answer = { ...a, items, total: a.total + 1 };
	}

	return {
		rows(kind: RatingKind, tmdb: string): Rating[] | undefined {
			return s.rows[key(kind, tmdb)];
		},
		load,
		refresh,
		still,
		refreshStill,
		moreStill,
		takeStillRow,
		putStillRow,
		loadHistory,
		// Saves one row and answers the row it replaces, so an Undo can put it back.
		async save(kind: RatingKind, tmdb: string, season: number, score: number, note: string, importRunId?: number): Promise<{ previous: Rating | undefined; saved: Rating }> {
			const k = key(kind, tmdb);
			const before = s.rows[k] ?? (await load(kind, tmdb));
			const previous = before.find((r) => r.season === season);
			const saved = await saveRating(kind, tmdb, season, score, note, importRunId ?? previous?.import_run_id);
			s.rows[k] = [...before.filter((r) => r.season !== season), saved].sort((a, b) => a.season - b.season);
			return { previous, saved };
		},
		// Deletes one row and answers it, so an Undo can put it back with its origin.
		async remove(kind: RatingKind, tmdb: string, season: number): Promise<Rating | undefined> {
			const k = key(kind, tmdb);
			const before = s.rows[k] ?? (await load(kind, tmdb));
			const previous = before.find((r) => r.season === season);
			await deleteRating(kind, tmdb, season);
			s.rows[k] = before.filter((r) => r.season !== season);
			return previous;
		}
	};
}

export const ratings = createRatings();
