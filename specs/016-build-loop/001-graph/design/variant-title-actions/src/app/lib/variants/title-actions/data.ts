// The action rows of the variant-part page, built once so every variant and
// every picture reads the same words and states. All facts are made up and
// agree with the demo data of the title page mockups.
import type { ActionItem } from './types.ts';

// The owned show with seasons still missing: the lead downloads them.
export function showMissingActions(): ActionItem[] {
	return [
		{ id: 'lead', icon: 'download', label: 'Download seasons 4 to 6', caption: 'Download', primary: true, onclick: () => {} },
		{ id: 'trailer', icon: 'play', label: 'Trailer', onclick: () => {} },
		{ id: 'watched', icon: 'check', label: 'Mark watched', onclick: () => {} },
		{ id: 'list', icon: 'list', label: '1 list', caption: 'List', onclick: () => {} },
		{ id: 'favourite', icon: 'heart', label: 'Add to favourites', caption: 'Favourite', onclick: () => {} },
		{ id: 'follow', icon: 'bell', label: 'Follow', caption: 'Follow', onclick: () => {} },
		{ id: 'more', icon: 'more', label: 'More actions', caption: 'More', overflow: true, onclick: () => {} }
	];
}

// The owned show downloading at 40 percent.
export function showDownloadingActions(): ActionItem[] {
	return [
		{ id: 'lead', icon: 'download', label: 'Downloading 40%', caption: 'Downloading', primary: true, busy: true, onclick: () => {} },
		{ id: 'trailer', icon: 'play', label: 'Trailer', onclick: () => {} },
		{ id: 'watched', icon: 'check', label: 'Mark watched', onclick: () => {} },
		{ id: 'list', icon: 'list', label: 'Add to list', caption: 'List', onclick: () => {} },
		{ id: 'favourite', icon: 'heart', label: 'Add to favourites', caption: 'Favourite', on: true, onclick: () => {} },
		{ id: 'more', icon: 'more', label: 'More actions', caption: 'More', overflow: true, onclick: () => {} }
	];
}

// The finished show: every episode on the server and watched.
export function showOnServerActions(): ActionItem[] {
	return [
		{ id: 'lead', icon: 'check', label: 'On server', primary: true, onclick: () => {} },
		{ id: 'trailer', icon: 'play', label: 'Trailer', onclick: () => {} },
		{ id: 'watched', icon: 'check', label: 'Watched Dec 27, 2026', caption: 'Watched', on: true, onclick: () => {} },
		{ id: 'list', icon: 'list', label: '1 list', caption: 'List', onclick: () => {} },
		{ id: 'favourite', icon: 'heart', label: 'Add to favourites', caption: 'Favourite', onclick: () => {} },
		{ id: 'follow', icon: 'bell', label: 'Following', caption: 'Follow', on: true, onclick: () => {} },
		{ id: 'more', icon: 'more', label: 'More actions', caption: 'More', overflow: true, onclick: () => {} }
	];
}

// A failed download: the lead offers retry.
export function showFailedActions(): ActionItem[] {
	return [
		{ id: 'lead', icon: 'refresh', label: 'Retry', primary: true, onclick: () => {} },
		{ id: 'trailer', icon: 'play', label: 'Trailer', onclick: () => {} },
		{ id: 'watched', icon: 'check', label: 'Mark watched', onclick: () => {} },
		{ id: 'list', icon: 'list', label: 'Add to list', caption: 'List', onclick: () => {} },
		{ id: 'more', icon: 'more', label: 'More actions', caption: 'More', overflow: true, onclick: () => {} }
	];
}

// A member who may ask but not manage: the lead is Request.
export function memberActions(): ActionItem[] {
	return [
		{ id: 'lead', icon: 'wish', label: 'Request', primary: true, onclick: () => {} },
		{ id: 'trailer', icon: 'play', label: 'Trailer', onclick: () => {} },
		{ id: 'watched', icon: 'check', label: 'Mark watched', onclick: () => {} },
		{ id: 'list', icon: 'list', label: 'Add to list', caption: 'List', onclick: () => {} },
		{ id: 'favourite', icon: 'heart', label: 'Add to favourites', caption: 'Favourite', onclick: () => {} }
	];
}

// A title with a long name: the lead names it.
export function longNameActions(): ActionItem[] {
	return [
		{ id: 'lead', icon: 'download', label: 'Download Only Murders in the Building seasons 4 to 6', caption: 'Download', primary: true, onclick: () => {} },
		{ id: 'trailer', icon: 'play', label: 'Trailer', onclick: () => {} },
		{ id: 'watched', icon: 'check', label: 'Mark watched', onclick: () => {} },
		{ id: 'list', icon: 'list', label: 'Add to list', caption: 'List', onclick: () => {} },
		{ id: 'more', icon: 'more', label: 'More actions', caption: 'More', overflow: true, onclick: () => {} }
	];
}
