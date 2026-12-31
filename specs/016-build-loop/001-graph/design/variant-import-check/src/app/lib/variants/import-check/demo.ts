// The made-up import behind every picture of the check step, so the facts
// agree in all five forms and in the present component. Accounts and servers
// are made up: demo.member on Simkl.
import type { ImportPreview, SofaNotes } from '#lib/historyimport/historyimport.ts';

export const ACCOUNT = 'demo.member';

const N = {
	episodes: 1204,
	movies: 186,
	ratings: 142,
	watchlist: { count: 20, shows: 12, movies: 8, missing: 7, matches: 13 },
	lists: { count: 3, names: ['Weekend films', 'Documentaries', 'To watch with Sam'] }
};

export function demoPreview(over: Partial<ImportPreview> = {}): ImportPreview {
	return {
		source: 'simkl',
		allowed: true,
		signed_in: true,
		account: ACCOUNT,
		watch_history_on: true,
		partial: false,
		counts: { watched_movies: N.movies, watched_episodes: N.episodes, plantowatch: N.watchlist.count, library_movies: 184, library_shows: 61 },
		parts: {
			movies: { available: true, count: N.movies, library_matches: 184 },
			episodes: { available: true, count: N.episodes, library_matches: 809 },
			ratings: { available: true, count: N.ratings, library_matches: 140 },
			watchlist: { available: true, count: N.watchlist.count, library_matches: N.watchlist.matches, shows: N.watchlist.shows, movies: N.watchlist.movies, missing: N.watchlist.missing },
			lists: { available: true, count: N.lists.count, library_matches: N.lists.count, names: N.lists.names },
			favourites: { available: false, count: 0, library_matches: 0 },
			dropped: { available: false, count: 0, library_matches: 0 }
		},
		...over
	};
}

// Nothing on the watchlist is missing from the server: the second card is disabled.
export function noMissingPreview(): ImportPreview {
	const p = demoPreview();
	p.parts.watchlist.missing = 0;
	return p;
}

// Long list names and a partial read, to show how the rows wrap.
export function longNamesPreview(): ImportPreview {
	const p = demoPreview({ partial: true });
	p.parts.lists = {
		available: true,
		count: 6,
		library_matches: 6,
		names: ['Weekend films with Sam and Alex', 'Documentaries about the ocean and the night sky', 'To watch with Sam', 'Sunday morning cartoons', 'Films that made us laugh', 'Shows to finish before spring']
	};
	return p;
}

// The same import read from a Sofa Time file, with the notes the upload sent.
export function filePreview(): ImportPreview {
	return demoPreview({ source: 'sofa_time' });
}

export const demoNotes: SofaNotes = {
	undated_movies: 2,
	undated_episodes: 3,
	extra_plays: 1,
	bad_scores: 2,
	unreadable_entries: 1,
	skipped_files: ['playlists.csv'],
	unknown_fields: ['comments', 'private_notes']
};
