// The card model over the favourites list answer.
import { detailPath } from '#lib/core/paths.ts';
import { t } from '#lib/core/i18n/i18n.svelte.ts';

export interface Favourite {
	kind: 'movie' | 'show';
	tmdb_id: string;
	ref: string;
	title_id?: number;
	name?: string;
	year?: number;
	poster?: string;
	on_server: boolean;
	created_at: string;
}

export interface FavouriteCard {
	key: string;
	kind: 'movie' | 'show';
	tmdbId: string;
	title: string;
	year?: number;
	poster: string | null;
	onServer: boolean;
	href: string | null;
}

export function favouriteKey(f: Favourite): string {
	return `${f.kind}:${f.tmdb_id || f.ref}`;
}

export function favouriteCard(f: Favourite): FavouriteCard {
	return {
		key: favouriteKey(f),
		kind: f.kind,
		tmdbId: f.tmdb_id,
		title: f.name || (f.tmdb_id ? t('profile.favourites.unnamed', { id: f.tmdb_id }) : f.ref),
		year: f.year,
		poster: f.poster || null,
		onServer: f.on_server,
		href: f.title_id ? `/library/${f.title_id}` : f.tmdb_id ? detailPath(f.kind, f.tmdb_id) : null
	};
}
