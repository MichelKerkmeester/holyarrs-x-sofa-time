// The places of the phone Manage block, passed from the frame through a context.
import { getContext, setContext } from 'svelte';

export interface ProfilePlaceItem {
	href: string;
	label: string;
	badge?: number;
	badgeLabel?: string;
}

export interface ProfilePlaceSection {
	id: string;
	label: string | null;
	items: ProfilePlaceItem[];
}

export type ProfilePlaces = () => ProfilePlaceSection[];

const KEY = Symbol('profile-places');

export function setProfilePlaces(places: ProfilePlaces): void {
	setContext(KEY, places);
}

export function getProfilePlaces(): ProfilePlaces | undefined {
	return getContext(KEY);
}
