// Totals of what a person watched, and the words for the total time.
import { api } from '#lib/core/api.ts';
import { t } from '#lib/core/i18n/i18n.svelte.ts';

export interface ProfileTotals {
	enabled: boolean;
	linked: boolean;
	movies: number;
	shows: number;
	episodes: number;
	rewatches: number;
	minutes: number;
}

export async function loadProfileTotals(signal?: AbortSignal): Promise<ProfileTotals> {
	return api.get<ProfileTotals>('/my/profile-totals', signal);
}

// Minutes become days and hours; under a day only hours show.
export function totalTimeWords(minutes: number): string {
	const hours = Math.floor(minutes / 60);
	const days = Math.floor(hours / 24);
	if (days > 0) return t('profile.stats.timeValue', { days, hours: hours % 24 });
	return t('profile.stats.hoursValue', { hours });
}
