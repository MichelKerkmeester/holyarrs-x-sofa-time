// The list types and the read of the own lists, as feature 4 defines them.
// Drawn small for the profile mockup: only what the shared lists rows need.
import { api } from '#lib/core/api.ts';

export interface PersonalList {
	id: number;
	name: string;
	kind: string;
	shared: boolean;
	sort: number;
	cover_kind: string;
	cover_tmdb_id: string;
	cover_ref: string;
	owner_id: number;
	owner_display_name: string;
	owner_avatar_url: string;
	items_count: number;
	updated_at: string;
	by_name: string;
	cover_url?: string;
}

export async function loadMyLists(): Promise<PersonalList[]> {
	const r = await api.get<{ lists: PersonalList[] }>('/my/lists');
	return r.lists ?? [];
}

export async function loadListPeople(): Promise<{ id: number; display_name: string; avatar_url: string }[]> {
	const r = await api.get<{ people: { id: number; display_name: string; avatar_url: string }[] }>('/my/lists/people');
	return r.people ?? [];
}

// The shown name of a list: a message key for the Watchlist, else its name.
export function listName(list: PersonalList, watchlistWord: string): string {
	return list.kind === 'watchlist' ? watchlistWord : list.name;
}
