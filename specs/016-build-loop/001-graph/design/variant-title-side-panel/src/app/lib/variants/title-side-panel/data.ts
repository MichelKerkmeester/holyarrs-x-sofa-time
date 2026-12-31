// The panels of the variant-part page, built once so every variant and every
// picture reads the same facts. The people are the real cast the demo data
// serves, read from the same titles file the demo server uses. Crew roles are
// the app's own words. Service names are plain words, never logos.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import type { PanelLink, PanelPerson, TitleSidePanelProps } from './types.ts';

const person = (name: string, role: string, id?: string, image?: string | null): PanelPerson => ({
	name,
	role,
	...(id ? { href: `/people/${id}` } : {}),
	...(image !== undefined ? { image } : {})
});

// Severance, demo show 800001. Cast read from the titles file.
const severanceCast: PanelPerson[] = [
	person('Adam Scott', 'Mark Scout', '36801'),
	person('Britt Lower', 'Helly Riggs', '973497'),
	person('Tramell Tillman', 'Seth Milchick', '2028037'),
	person('Zach Cherry', 'Dylan George', '1838225'),
	person('Patricia Arquette', 'Harmony Cobel', '4687'),
	person('Jen Tullock', 'Devon Scout-Hale', '1569165'),
	person('Dichen Lachman', 'Ms. Casey', '94797'),
	person('Sarah Bock', 'Eustice Huang', '3905451')
];

const wednesdayCast: PanelPerson[] = [
	person('Jenna Ortega', 'Wednesday Addams', '974169'),
	person('Steve Buscemi', 'Barry Dort', '884'),
	person('Emma Myers', 'Enid Sinclair', '2604515'),
	person('Hunter Doohan', 'Tyler Galpin', '1911865'),
	person('Joy Sunday', 'Bianca Barclay', '2189049')
];

// Dune: Part Three, demo movie 900026, not out yet. The first cast member is
// the one person the demo picture server holds a photo for; the page derives
// its address from the metadata answer, so no host is written down here.
const duneCast = (photo: string): PanelPerson[] => [
	person('Timothée Chalamet', 'Paul Atreides', '1190668', photo || null),
	person('Zendaya', 'Chani', '224513'),
	person('Rebecca Ferguson', 'Lady Jessica', '3'),
	person('Florence Pugh', 'Princess Irulan', '543530'),
	person('Javier Bardem', 'Stilgar', '7499'),
	person('Josh Brolin', 'Gurney Halleck', '32')
];

const severanceLinks: PanelLink[] = [
	{ name: 'The Movie Database', href: 'https://www.themoviedb.org/tv/800001' },
	{ name: 'Trakt', href: 'https://trakt.tv/search/tmdb/800001?id_type=show' }
];

const wednesdayLinks: PanelLink[] = [
	{ name: 'The Movie Database', href: 'https://www.themoviedb.org/tv/800002' },
	{ name: 'Trakt', href: 'https://trakt.tv/search/tmdb/800002?id_type=show' }
];

const duneLinks: PanelLink[] = [
	{ name: 'The Movie Database', href: 'https://www.themoviedb.org/movie/900026' },
	{ name: 'Trakt', href: 'https://trakt.tv/search/tmdb/900026?id_type=movie' },
	{ name: 'Letterboxd', href: 'https://letterboxd.com/tmdb/900026/' },
	{ name: 'IMDb', href: 'https://www.imdb.com/title/tt0900026/' }
];

export const severanceCaption = 'Severance (2022)';
export const wednesdayCaption = 'Wednesday (2022)';
export const duneCaption = 'Dune: Part Three (2026)';

export function severancePanel(): TitleSidePanelProps {
	return {
		part: 'side',
		streaming: [{ id: 12, name: 'Apple TV' }],
		cast: severanceCast,
		crew: [
			{ name: 'Dan Erickson', role: t('discover.titlePage.role.creator') },
			{ name: 'Ben Stiller', role: t('discover.titlePage.role.director') }
		],
		links: severanceLinks
	};
}

export function wednesdayPanel(): TitleSidePanelProps {
	return {
		part: 'side',
		streaming: [{ id: 2, name: 'Netflix' }],
		cast: wednesdayCast,
		crew: [{ name: 'Tim Burton', role: t('discover.titlePage.role.director') }],
		links: wednesdayLinks
	};
}

export function dunePanel(photo = ''): TitleSidePanelProps {
	return {
		part: 'side',
		streaming: [],
		cast: duneCast(photo),
		crew: [{ name: 'Denis Villeneuve', role: t('discover.titlePage.role.director') }],
		links: duneLinks
	};
}

// A name too long for one line, with a normal role beside it. No service
// section, so the kind tabs of the tabbed forms open on the people.
export function longNamePanel(): TitleSidePanelProps {
	return {
		part: 'side',
		streaming: [],
		cast: [
			{ name: 'Alexandria Cassandra Montgomery-Worthington', role: 'Detective Marissa Claremont' },
			person('Britt Lower', 'Helly Riggs', '973497'),
			person('Zach Cherry', 'Dylan George', '1838225')
		],
		links: severanceLinks
	};
}

// A role too long for one line, with a normal name beside it. No service
// section, so the kind tabs of the tabbed forms open on the people.
export function longRolePanel(): TitleSidePanelProps {
	return {
		part: 'side',
		streaming: [],
		cast: [
			person('Adam Scott', 'Mark Scout, newly promoted team lead of the Macrodata Refinement division', '36801'),
			person('Britt Lower', 'Helly Riggs', '973497'),
			person('Zach Cherry', 'Dylan George', '1838225')
		],
		links: severanceLinks
	};
}

// No service answers for this title, so the where section stays out.
export function noStreamingPanel(): TitleSidePanelProps {
	return {
		part: 'side',
		streaming: [],
		cast: wednesdayCast,
		links: wednesdayLinks
	};
}

// Four services at once, so the where section runs long.
export function manyServicesPanel(): TitleSidePanelProps {
	return {
		part: 'side',
		streaming: [
			{ id: 12, name: 'Apple TV' },
			{ id: 11, name: 'Hulu' },
			{ id: 2, name: 'Netflix' },
			{ id: 3, name: 'Prime Video' }
		],
		cast: severanceCast.slice(0, 3),
		links: severanceLinks
	};
}

// Nothing but links out, so only the links section shows.
export function onlyLinksPanel(): TitleSidePanelProps {
	return {
		part: 'side',
		streaming: [],
		cast: [],
		crew: [],
		links: duneLinks
	};
}

// Services and links, but no people at all.
export function noPeoplePanel(): TitleSidePanelProps {
	return {
		part: 'side',
		streaming: [{ id: 12, name: 'Apple TV' }],
		cast: [],
		crew: [],
		links: severanceLinks
	};
}
