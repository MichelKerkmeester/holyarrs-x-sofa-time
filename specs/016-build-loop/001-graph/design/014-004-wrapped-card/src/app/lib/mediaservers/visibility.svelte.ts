// Who can see the viewing activity of the signed-in person: only them, or the server.
import { api } from '#lib/core/api.ts';
import { session } from '#lib/core/session.svelte.ts';

export type Visibility = 'unknown' | 'private' | 'shared';

// The profile settings route of the profile feature. Only the activity flag is read and written here.
type ProfileSettings = { favourites: boolean; shared_lists: boolean; totals: boolean; activity: boolean; scores: boolean; cover: unknown };

export const visibility = $state<{ state: Visibility; saving: boolean }>({ state: 'unknown', saving: false });

let request = 0;

export async function loadVisibility(): Promise<void> {
	// A Kid account always sees "only you" and sends no request.
	if (session.kid) {
		visibility.state = 'private';
		return;
	}
	const id = ++request;
	try {
		const settings = await api.get<ProfileSettings>('/my/profile-settings');
		if (id === request) visibility.state = settings.activity ? 'shared' : 'private';
	} catch {
		if (id === request) visibility.state = 'unknown';
	}
}

// Reads the settings fresh, then writes the one flag, so no other change is overwritten.
export async function setActivityVisible(on: boolean): Promise<boolean> {
	visibility.saving = true;
	try {
		const fresh = await api.get<ProfileSettings>('/my/profile-settings');
		await api.put('/my/profile-settings', { ...fresh, activity: on });
		visibility.state = on ? 'shared' : 'private';
		return true;
	} catch {
		return false;
	} finally {
		visibility.saving = false;
	}
}

export function resetVisibility(): void {
	request += 1;
	visibility.state = 'unknown';
	visibility.saving = false;
}
