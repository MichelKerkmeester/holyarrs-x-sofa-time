// The mockup's small stand-in for feature 3's dropped client
// (specs/008-f03-up-next/011-dropped-and-rewatched-shows). One show's drop
// state, read through GET /api/v1/my/dropped, with the drop and bring back
// writes. Feature 3 owns the real client; this file only draws the screens
// of feature 02.
import { api } from '#lib/core/api.ts';
import { toasts } from '#lib/core/toasts.svelte.ts';
import { t } from '#lib/core/i18n/i18n.svelte.ts';

export type DroppedEntry = {
	kind: string;
	tmdb_id: string;
	ref: string;
	dropped_at: string;
	import_run_id?: number | null;
};

export function createDropped() {
	let entries = $state<DroppedEntry[] | null>(null);
	let loaded = $state(false);

	async function load() {
		if (loaded) return;
		try {
			const r = await api.get<{ dropped: DroppedEntry[] }>('/my/dropped');
			entries = r.dropped;
		} catch {
			// A failed read draws nothing, as feature 3's rule says.
			entries = null;
		}
		loaded = true;
	}

	function entry(kind: string, tmdb: string) {
		return (entries ?? []).find((e) => e.kind === kind && e.tmdb_id === tmdb) ?? null;
	}

	// Drop show: PUT with no body drops at now. The toast carries an Undo
	// that brings the show back.
	async function drop(kind: string, tmdb: string, name: string) {
		const r = await api.put<DroppedEntry>(`/my/dropped/${kind}/${tmdb}`, {});
		entries = [...(entries ?? []).filter((e) => !(e.kind === kind && e.tmdb_id === tmdb)), r];
		toasts.push(t('watch.drop.done', { name }), 'ok', {
			action: { label: t('mediafiles.delete.undo'), run: () => void bringBack(kind, tmdb, name, true) },
			ms: 60_000
		});
	}

	// Bring back: DELETE takes the drop away. Undo puts the old date back.
	async function bringBack(kind: string, tmdb: string, name: string, quiet = false) {
		const old = entry(kind, tmdb);
		await api.del(`/my/dropped/${kind}/${tmdb}`);
		entries = (entries ?? []).filter((e) => !(e.kind === kind && e.tmdb_id === tmdb));
		if (quiet) return;
		toasts.push(t('watch.dropped.backDone', { name }), 'ok', {
			action: {
				label: t('mediafiles.delete.undo'),
				run: () =>
					void (async () => {
						if (!old) return;
						const r = await api.put<DroppedEntry>(`/my/dropped/${kind}/${tmdb}`, { dropped_at: old.dropped_at, import_run_id: old.import_run_id ?? null });
						entries = [...(entries ?? []), r];
					})()
			},
			ms: 60_000
		});
	}

	return {
		load,
		entry,
		drop,
		bringBack,
		get loaded() {
			return loaded;
		},
		get available() {
			return entries !== null;
		}
	};
}

export type Dropped = ReturnType<typeof createDropped>;
