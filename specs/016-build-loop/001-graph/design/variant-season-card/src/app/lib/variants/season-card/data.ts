// The season cards of the variant-part page, built once so every variant and
// every picture reads the same facts. All facts are made up and agree with
// the demo data of the title page mockups. Art stays null here: the part page
// fills it from the same metadata answer the title page reads.
import type { SeasonCardProps, EpisodeItem } from './types.ts';

const noop = () => {};

// Season 1: on the server, all watched.
export function seasonOnServer(): SeasonCardProps {
	return {
		season: {
			number: 1,
			label: 'Season 1',
			episodes: 10,
			art: null,
			first: '2021-08-31',
			last: '2021-10-19',
			facts: { aired: 10, in_library: 10, downloading: 0, failed: 0, not_out_yet: 0 }
		},
		open: false,
		manage: true,
		canMark: true,
		titleId: 12,
		watched: 10,
		percent: null,
		ontoggle: noop,
		ondownload: noop,
		onmark: noop
	};
}

// Season 3: downloading at 62 percent, nothing watched.
export function seasonDownloading(): SeasonCardProps {
	return {
		season: {
			number: 3,
			label: 'Season 3',
			episodes: 10,
			art: null,
			first: '2023-08-08',
			last: '2023-10-03',
			facts: { aired: 10, in_library: 0, downloading: 10, failed: 0, not_out_yet: 0 }
		},
		open: false,
		manage: true,
		canMark: true,
		titleId: 12,
		watched: 0,
		percent: 62,
		ontoggle: noop,
		ondownload: noop,
		onmark: noop
	};
}

// Season 4: two failed copies, the rest to fetch.
export function seasonFailed(): SeasonCardProps {
	return {
		season: {
			number: 4,
			label: 'Season 4',
			episodes: 10,
			art: null,
			first: '2024-08-27',
			last: '2024-10-29',
			facts: { aired: 10, in_library: 0, downloading: 0, failed: 2, not_out_yet: 0 }
		},
		open: false,
		manage: true,
		canMark: true,
		titleId: 12,
		watched: 0,
		percent: null,
		ontoggle: noop,
		ondownload: noop,
		onmark: noop
	};
}

// Season 6: partly on the server, partly watched, next up is episode 4.
export function seasonPartial(): SeasonCardProps {
	return {
		season: {
			number: 6,
			label: 'Season 6',
			episodes: 10,
			art: null,
			first: '2026-12-08',
			last: '2027-01-26',
			facts: { aired: 5, in_library: 2, downloading: 0, failed: 0, not_out_yet: 5 }
		},
		open: false,
		manage: true,
		canMark: true,
		titleId: 12,
		watched: 3,
		nextUp: 4,
		percent: null,
		ontoggle: noop,
		ondownload: noop,
		onmark: noop
	};
}

// The same season for a member who may not manage or mark: no actions show.
export function seasonMember(): SeasonCardProps {
	return { ...seasonPartial(), manage: false, canMark: false };
}

// Season 2: open with episode rows, three watched, next up is episode 4.
export function seasonOpen(): SeasonCardProps {
	const eps: EpisodeItem[] = [
		{ key: 'e1', number: '1', name: 'Persons of Interest', when: '2022-06-28', watched: true },
		{ key: 'e2', number: '2', name: 'Framed', when: '2022-06-28', watched: true },
		{ key: 'e3', number: '3', name: 'The Last Day of Bunny Folger', when: '2022-07-05', watched: true },
		{ key: 'e4', number: '4', name: "Here's Looking at You", when: '2022-07-12', watched: false },
		{ key: 'e5', number: '5', name: 'The Tell', when: '2022-07-19', watched: false }
	];
	return {
		season: {
			number: 2,
			label: 'Season 2',
			episodes: 10,
			art: null,
			first: '2022-06-28',
			last: '2022-08-23',
			facts: { aired: 10, in_library: 10, downloading: 0, failed: 0, not_out_yet: 0 }
		},
		open: true,
		manage: true,
		canMark: true,
		titleId: 12,
		watched: 3,
		nextUp: 4,
		percent: null,
		episodes: eps,
		ontoggle: noop,
		ondownload: noop,
		onmark: noop,
		ontick: noop
	};
}

// Specials: not out yet, no server facts that count.
export function seasonNotOutYet(): SeasonCardProps {
	return {
		season: {
			number: 0,
			label: 'Specials',
			episodes: 2,
			art: null,
			first: '2027-02-02',
			last: '2027-02-09',
			facts: { aired: 0, in_library: 0, downloading: 0, failed: 0, not_out_yet: 2 }
		},
		open: false,
		manage: true,
		canMark: true,
		titleId: 12,
		watched: 0,
		percent: null,
		ontoggle: noop,
		ondownload: noop,
		onmark: noop
	};
}
