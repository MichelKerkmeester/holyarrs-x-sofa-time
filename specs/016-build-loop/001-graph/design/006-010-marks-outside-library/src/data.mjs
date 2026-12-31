// One made-up dataset for every picture of feature 01 (watched history).
// The clock of the pictures stands at Monday 28 December 2026, 12:00 UTC.
// Titles, seasons, episode names and air days come from the demo server.
// The plays below are made up and stay the same in every picture.

export const TODAY = '2026-12-28';
export const NOW = '2026-12-28T12:00:00Z';

// Only Murders in the Building, tmdb 800004, Library title 12.
// Season 6 aired episodes 1 to 5 by today; 6 to 10 air from 29 December 2026.
// Season 5 (2025) is fully watched, each episode on the evening of its air day.
const OMITB_S5_AIR = {
	1: '2025-09-09', 2: '2025-09-09', 3: '2025-09-09', 4: '2025-09-16', 5: '2025-09-23',
	6: '2025-09-30', 7: '2025-10-07', 8: '2025-10-14', 9: '2025-10-21', 10: '2025-10-28'
};

export function omitbState() {
	return {
		in_library: true,
		title_id: 12,
		episodes: [
			...Object.entries(OMITB_S5_AIR).map(([n, air]) => ({
				season: 5,
				episode: Number(n),
				watched: true,
				source: 'own',
				synced: false,
				last_watched_at: `${air}T20:00:00Z`,
				play_id: 200 + Number(n),
				plays: [{ id: 200 + Number(n), watched_at: `${air}T20:00:00Z` }]
			})),
			{
				season: 6, episode: 1, watched: true, source: 'own', synced: false,
				last_watched_at: '2026-12-08T20:30:00Z', play_id: 101,
				plays: [{ id: 101, watched_at: '2026-12-08T20:30:00Z' }]
			},
			{
				season: 6, episode: 2, watched: true, source: 'own', synced: false,
				last_watched_at: '2026-12-09T21:15:00Z', play_id: 102,
				plays: [{ id: 102, watched_at: '2026-12-09T21:15:00Z' }]
			}
		]
	};
}

// Severance, tmdb 800001, Library title 5. Season 1 (9 episodes, 2022) and
// season 2 episodes 1 to 6 are watched on their air days. Season 2 episode 7
// was watched on 27 December 2026. Episodes 8 to 10 are not watched.
const SEV_S1_AIR = {
	1: '2022-02-18', 2: '2022-02-18', 3: '2022-02-25', 4: '2022-03-04', 5: '2022-03-11',
	6: '2022-03-18', 7: '2022-03-25', 8: '2022-04-01', 9: '2022-04-08'
};
const SEV_S2_AIR = {
	1: '2025-01-17', 2: '2025-01-24', 3: '2025-01-31', 4: '2025-02-07', 5: '2025-02-14',
	6: '2025-02-21', 7: '2025-02-28', 8: '2025-03-07', 9: '2025-03-14', 10: '2025-03-21'
};

export function severanceState() {
	const row = (season, n, air, id, at) => ({
		season, episode: n, watched: true, source: 'own', synced: false,
		last_watched_at: at, play_id: id, plays: [{ id, watched_at: at }]
	});
	return {
		in_library: true,
		title_id: 5,
		episodes: [
			...Object.entries(SEV_S1_AIR).map(([n, air]) => row(1, Number(n), air, 400 + Number(n), `${air}T20:30:00Z`)),
			...Object.entries(SEV_S2_AIR).filter(([n]) => Number(n) <= 6).map(([n, air]) => row(2, Number(n), air, 410 + Number(n), `${air}T20:30:00Z`)),
			row(2, 7, SEV_S2_AIR[7], 302, '2026-12-27T21:00:00Z')
		]
	};
}

// The title state of a show outside the Library: no rows, not in the Library.
export function outsideState() {
	return { in_library: false, title_id: 0, episodes: [] };
}

// The December 2026 month answer of GET /api/v1/my/plays?month=2026-12.
// Entries sort by watched_at descending. Counts: 9 episodes, 4 movies, 13 in all.
// The newest whole days hold 10 entries; 4 and 1 December wait behind the button.
// One play has no date and waits behind Date unknown (1).
export function decemberMonth() {
	const ep = (o) => ({ kind: 'show', ref: '', display_season: o.season, display_episode: o.episode, own: true, synced: false, rewatch: false, ...o });
	const movie = (o) => ({ kind: 'movie', ref: '', season: 0, episode: 0, display_season: 0, display_episode: 0, own: true, synced: false, rewatch: false, ...o });
	return {
		month: '2026-12',
		kind: '',
		undated: 1,
		entries: [
			movie({ id: 301, tmdb_id: '900016', title_id: 2, name: 'Dune', year: 2021, watched_at: '2026-12-28T11:20:00Z', source: 'own', release_date: '2021-10-22' }),
			ep({ id: 302, tmdb_id: '800001', title_id: 5, name: 'Severance', year: 2022, season: 2, episode: 7, watched_at: '2026-12-27T21:00:00Z', source: 'own', release_date: '2025-02-28' }),
			movie({ tmdb_id: '900002', title_id: 1, name: 'Interstellar', year: 2014, watched_at: '2026-12-26T20:00:00Z', source: 'plex', own: false, synced: true, release_date: '2014-11-04' }),
			movie({ id: 303, tmdb_id: '900012', title_id: 9, name: 'Parasite', year: 2019, watched_at: '2026-12-20T19:00:00Z', source: 'own', rewatch: true, release_date: '2019-10-11' }),
			ep({ id: 305, tmdb_id: '800006', title_id: 0, name: 'Dark', year: 2017, season: 1, episode: 1, watched_at: '2026-12-18T21:30:00Z', source: 'own', release_date: '2017-12-01' }),
			ep({ id: 307, tmdb_id: '800002', title_id: 6, name: 'Wednesday', year: 2022, season: 1, episode: 1, watched_at: '2026-12-14T20:00:00Z', source: 'own', release_date: '2022-11-23' }),
			ep({ tmdb_id: '800005', title_id: 13, name: 'P-Valley', year: 2020, season: 3, episode: 1, watched_at: '2026-12-10T22:00:00Z', source: 'plex', own: false, synced: true, release_date: '2026-12-04' }),
			ep({ id: 102, tmdb_id: '800004', title_id: 12, name: 'Only Murders in the Building', year: 2021, season: 6, episode: 2, watched_at: '2026-12-09T21:15:00Z', source: 'own', release_date: '2026-12-08' }),
			ep({ id: 101, tmdb_id: '800004', title_id: 12, name: 'Only Murders in the Building', year: 2021, season: 6, episode: 1, watched_at: '2026-12-08T20:30:00Z', source: 'own', release_date: '2026-12-08' }),
			ep({ id: 308, tmdb_id: '800041', title_id: 22, name: 'Squid Game', year: 2021, season: 3, episode: 1, watched_at: '2026-12-06T21:00:00Z', source: 'own', release_date: '2025-06-27' }),
			ep({ id: 309, tmdb_id: '870002', title_id: 19, name: 'Below Deck', year: 2013, season: 13, episode: 1, watched_at: '2026-12-04T20:00:00Z', source: 'own', release_date: '2026-10-12' }),
			ep({ id: 310, tmdb_id: '800003', title_id: 11, name: 'Chernobyl', year: 2019, season: 1, episode: 1, watched_at: '2026-12-01T21:00:00Z', source: 'own', release_date: '2019-05-06' }),
			movie({ tmdb_id: '970001', title_id: 15, name: 'The Godfather', year: 1972, watched_at: '2026-12-01T20:00:00Z', source: 'plex', own: false, synced: true, release_date: '1972-03-24' })
		]
	};
}

// The plays without a date, behind GET /api/v1/my/plays?month=none.
export function undatedMonth() {
	return {
		month: 'none',
		kind: '',
		undated: 1,
		entries: [
			{ id: 306, kind: 'show', tmdb_id: '800003', ref: '', title_id: 11, name: 'Chernobyl', year: 2019, season: 1, episode: 2, display_season: 1, display_episode: 2, watched_at: '', source: 'own', own: true, synced: false, rewatch: false }
		]
	};
}

// A month with no entries at all (October 2026).
export function emptyMonth(month = '2026-10') {
	return { month, kind: '', undated: 0, entries: [] };
}

// The month a Kid sees: the made-up age limit keeps the movies and drops the
// shows, which are all above it. No show entry means no show panel.
export function kidMonth() {
	const all = decemberMonth();
	return {
		...all,
		entries: all.entries.filter((e) => e.kind === 'movie')
	};
}

// The flags of GET /api/v1/my/watched for the empty states of the history page.
export function watchedFlags(enabled = true, linked = true) {
	return { enabled, linked, movies: [], shows: {} };
}

// Andor, tmdb 800007, not in the Library. Season 1 (12 episodes, 2022) is
// fully watched on the evening of 20 December 2026. Season 2 (12 episodes,
// 2025) has episodes 1 to 4 watched on the evening of 27 December 2026.
export function andorState() {
	const row = (season, n, at, id) => ({
		season,
		episode: n,
		watched: true,
		hidden: false,
		last_watched_at: at,
		source: 'own',
		synced: false,
		play_id: id,
		plays: [{ id, watched_at: at }]
	});
	return {
		in_library: false,
		title_id: 0,
		episodes: [
			...Array.from({ length: 12 }, (_, i) => row(1, i + 1, '2026-12-20T21:00:00Z', 501 + i)),
			...Array.from({ length: 4 }, (_, i) => row(2, i + 1, '2026-12-27T21:00:00Z', 521 + i))
		]
	};
}
