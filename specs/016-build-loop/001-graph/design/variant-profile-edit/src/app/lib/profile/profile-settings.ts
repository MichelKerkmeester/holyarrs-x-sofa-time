// The Edit profile settings: the five switches, the cover and the draft rules.
import { api } from '#lib/core/api.ts';

export interface CoverChoice {
	kind: 'movie' | 'show';
	tmdb_id: string;
	name: string;
	backdrop: string;
}

export interface ProfileSettings {
	favourites: boolean;
	shared_lists: boolean;
	totals: boolean;
	activity: boolean;
	scores: boolean;
	cover: { kind: 'movie' | 'show'; tmdb_id: string } | null;
	cover_url: string | null;
	cover_choices: CoverChoice[];
}

// The draft holds what the person typed, next to the saved answer.
export interface ProfileDraft {
	name: string;
	picture: { blob: Blob; url: string } | null;
	cover: { kind: 'movie' | 'show'; tmdb_id: string } | null;
	favourites: boolean;
	shared_lists: boolean;
	totals: boolean;
	activity: boolean;
	scores: boolean;
}

export async function loadProfileSettings(signal?: AbortSignal): Promise<ProfileSettings> {
	return api.get<ProfileSettings>('/my/profile-settings', signal);
}

// The name the profile page gives the same read.
export const loadMyProfileSettings = loadProfileSettings;

export async function saveProfileSettings(draft: ProfileDraft): Promise<ProfileSettings> {
	return api.put<ProfileSettings>('/my/profile-settings', {
		favourites: draft.favourites,
		shared_lists: draft.shared_lists,
		totals: draft.totals,
		activity: draft.activity,
		scores: draft.scores,
		cover: draft.cover
	});
}

// The first choice is the cover others get by default when none was saved.
export function draftOf(settings: ProfileSettings, name: string): ProfileDraft {
	const first = settings.cover_choices[0] ?? null;
	return {
		name,
		picture: null,
		cover: settings.cover ?? (first ? { kind: first.kind, tmdb_id: first.tmdb_id } : null),
		favourites: settings.favourites,
		shared_lists: settings.shared_lists,
		totals: settings.totals,
		activity: settings.activity,
		scores: settings.scores
	};
}

// Whether anything differs from what is saved. A cover never saved counts as
// unchanged while the first choice is ringed, because saving would not store it.
export function changed(draft: ProfileDraft, settings: ProfileSettings, savedName: string): boolean {
	if (draft.name.trim() !== savedName.trim()) return true;
	if (draft.picture) return true;
	const savedCover = settings.cover ?? (settings.cover_choices[0] ? { kind: settings.cover_choices[0].kind, tmdb_id: settings.cover_choices[0].tmdb_id } : null);
	if ((draft.cover?.tmdb_id ?? null) !== (savedCover?.tmdb_id ?? null)) return true;
	return (
		draft.favourites !== settings.favourites ||
		draft.shared_lists !== settings.shared_lists ||
		draft.totals !== settings.totals ||
		draft.activity !== settings.activity ||
		draft.scores !== settings.scores
	);
}
