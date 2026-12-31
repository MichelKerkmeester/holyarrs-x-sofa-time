// The profile settings of phase 013/007: the five switches and the cover.
// Drawn as small as possible for 013/011; the worker of 013/008 owns the full part.
import { api } from '#lib/core/api.ts';

export interface ProfileSettings {
	favourites: boolean;
	shared_lists: boolean;
	totals: boolean;
	activity: boolean;
	scores: boolean;
	cover_url: string | null;
}

export async function loadMyProfileSettings(): Promise<ProfileSettings> {
	return api.get<ProfileSettings>('/my/profile-settings');
}
