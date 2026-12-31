// The profile of another person: types, the list filter and the banner words.
import { t } from '#lib/core/i18n/i18n.svelte.ts';

export interface OtherFavourite {
	kind: 'movie' | 'show';
	tmdb_id: string;
	ref: string;
	title_id?: number;
	name: string;
	year?: number;
	poster?: string;
	on_server: boolean;
}

export interface OtherScore {
	kind: 'movie' | 'show';
	tmdb_id: string;
	name: string;
	season: number;
	score: number;
}

export interface OtherTotals {
	episodes: number;
	movies: number;
	shows: number;
	minutes: number;
}

export interface OtherProfile {
	id: number;
	name: string;
	avatar: string | null;
	cover: string | null;
	favourites?: OtherFavourite[];
	shared_lists?: boolean;
	totals?: OtherTotals;
	days?: string[];
	scores?: OtherScore[];
	level?: { level: number; percent: number; rank: string };
}

export interface ListRow {
	id: number;
	name: string;
	kind: string;
	owner_id: number;
	owner_display_name: string;
	items_count: number;
	cover_kind: string;
	cover_tmdb_id: string;
	cover_ref: string;
	cover_url?: string;
	shared: boolean;
}

export interface Person {
	id: number;
	display_name: string;
	avatar_url: string;
}

// The shared lists of the shown person: own lists have owner_id 0, shared ones
// carry the owner. In the preview the own shared lists stand here instead.
export function listsOf(lists: ListRow[], ownerId: number, own = false): ListRow[] {
	if (own) return lists.filter((l) => l.owner_id === 0 && l.shared);
	return lists.filter((l) => l.owner_id === ownerId);
}

// The names of the banner: up to two, then "and {n} others". Empty names count
// among the others. With nobody to name the banner says "other people".
export function bannerWords(people: Person[]): string {
	const named = people.map((p) => p.display_name.trim()).filter(Boolean);
	const others = people.length - named.length;
	if (named.length === 0) return t('profile.other.others');
	if (named.length === 1 && others === 0) return named[0];
	if (named.length === 2 && others === 0) return t('profile.other.twoNames', { a: named[0], b: named[1] });
	const first = named.slice(0, 2);
	const rest = people.length - first.length;
	const names = first.length === 2 ? t('profile.other.twoNames', { a: first[0], b: first[1] }) : first[0];
	return t('profile.other.othersCount', { names, n: rest });
}
