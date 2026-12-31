// The own scores of the signed-in person, kept per title so every part of the page reads the same rows.
// Signed out, nothing is asked and nothing is kept; a sign-out clears every cached row.
import { onSignedOut, session } from '#lib/core/session.svelte.ts';
import { deleteRating, loadTitleRatings, saveRating, type Rating, type RatingKind } from './ratings.ts';

export function createRatings() {
	const s = $state<{ rows: Record<string, Rating[] | undefined> }>({ rows: {} });
	const key = (kind: RatingKind, tmdb: string) => `${kind}:${tmdb}`;
	const signedIn = () => session.s.state === 'signed_in';

	onSignedOut(() => {
		s.rows = {};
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

	return {
		rows(kind: RatingKind, tmdb: string): Rating[] | undefined {
			return s.rows[key(kind, tmdb)];
		},
		load,
		refresh,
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
