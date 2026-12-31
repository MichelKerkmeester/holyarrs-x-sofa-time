// The mockup's small stand-in for feature 8's shared favourites store
// (specs/013-f08-personal-profile/004-favourites-api-store). The heart of
// the title page reads GET /api/v1/my/favourites and toggles through PUT and
// DELETE with {kind, tmdb_id, ref}. Feature 8 owns the real store; this file
// only draws the screens of feature 02.
import { api } from '#lib/core/api.ts';

export type Favourite = {
	kind: string;
	tmdb_id: string;
	ref: string;
	title_id?: number;
	name?: string;
	created_at: string;
};

export function createFavourites() {
	let items = $state<Favourite[] | null>(null);
	let loaded = $state(false);

	async function load() {
		if (loaded) return;
		try {
			const r = await api.get<{ favourites: Favourite[] }>('/my/favourites');
			items = r.favourites;
		} catch {
			// A 404 means no heart shows, as the Kid rule says.
			items = null;
		}
		loaded = true;
	}

	const key = (kind: string, tmdb: string) => `${kind}:${tmdb}:`;

	function isFavourite(kind: string, tmdb: string) {
		return (items ?? []).some((f) => key(f.kind, f.tmdb_id) === key(kind, tmdb));
	}

	// The toggle updates state only from the server answer, as feature 8's
	// store does. A failed call leaves the old state.
	async function toggle(kind: string, tmdb: string) {
		const on = isFavourite(kind, tmdb);
		if (on) {
			const r = await api.request<{ favourite: null }>('/my/favourites', { method: 'DELETE', body: { kind, tmdb_id: tmdb, ref: '' } });
			if (r) items = (items ?? []).filter((f) => key(f.kind, f.tmdb_id) !== key(kind, tmdb));
		} else {
			const r = await api.request<{ favourite: Favourite }>('/my/favourites', { method: 'PUT', body: { kind, tmdb_id: tmdb, ref: '' } });
			if (r?.favourite) items = [r.favourite, ...(items ?? [])];
		}
	}

	return {
		load,
		isFavourite,
		toggle,
		get loaded() {
			return loaded;
		},
		get available() {
			return items !== null;
		}
	};
}

export type Favourites = ReturnType<typeof createFavourites>;
