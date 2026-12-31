// The specimen days of the history-day showcase. The entries are the real
// demo month entries and the posters are the demo poster files, so every
// variant picture shows the same titles, counts and states. The page turns
// these facts into props; no word of the interface stands here.
import type { HistoryEntryView } from '#lib/mediafiles/plays.ts';

const IMG = 'http://127.0.0.1:23799/images/w500';

// The posters of the demo titles, one file per title.
export const posters: Record<string, string> = {
	'900016': `${IMG}/m438631-p.jpg`, // Dune
	'800001': `${IMG}/s95396-p.jpg`, // Severance
	'800006': `${IMG}/s70523-p.jpg`, // Dark
	'900002': `${IMG}/m157336-p.jpg`, // Interstellar
	'900012': `${IMG}/m496243-p.jpg`, // Parasite
	'800004': `${IMG}/s48830-p.jpg`, // Only Murders in the Building
	'800005': `${IMG}/s19678-p.jpg` // P-Valley
};

// The entry facts, as the demo month answer gives them. A show entry carries
// its season and episode, a movie entry carries zeros.
const ep = (o: Omit<HistoryEntryView, 'kind' | 'ref' | 'display_season' | 'display_episode' | 'own' | 'synced' | 'rewatch'> & Partial<HistoryEntryView>): HistoryEntryView => ({
	kind: 'show',
	ref: '',
	display_season: o.season,
	display_episode: o.episode,
	own: true,
	synced: false,
	rewatch: false,
	...o
});
const movie = (o: Omit<HistoryEntryView, 'kind' | 'ref' | 'season' | 'episode' | 'display_season' | 'display_episode' | 'own' | 'synced' | 'rewatch'> & Partial<HistoryEntryView>): HistoryEntryView => ({
	kind: 'movie',
	ref: '',
	season: 0,
	episode: 0,
	display_season: 0,
	display_episode: 0,
	own: true,
	synced: false,
	rewatch: false,
	...o
});

const dune = movie({ id: 301, tmdb_id: '900016', title_id: 2, name: 'Dune', year: 2021, watched_at: '2026-12-28T11:20:00Z', source: 'own', release_date: '2021-10-22' });
const severance = ep({ id: 302, tmdb_id: '800001', title_id: 5, name: 'Severance', year: 2022, season: 2, episode: 7, watched_at: '2026-12-27T21:00:00Z', source: 'own', release_date: '2025-02-28' });
const dark = ep({ id: 305, tmdb_id: '800006', title_id: 0, name: 'Dark', year: 2017, season: 1, episode: 1, watched_at: '2026-12-18T21:30:00Z', source: 'own', release_date: '2017-12-01' });
const interstellar = movie({ tmdb_id: '900002', title_id: 1, name: 'Interstellar', year: 2014, watched_at: '2026-12-26T20:00:00Z', source: 'plex', own: false, synced: true, release_date: '2014-11-04' });
const parasite = movie({ id: 303, tmdb_id: '900012', title_id: 9, name: 'Parasite', year: 2019, watched_at: '2026-12-20T19:00:00Z', source: 'own', rewatch: true, release_date: '2019-10-11' });
const omitb = ep({ id: 102, tmdb_id: '800004', title_id: 12, name: 'Only Murders in the Building', year: 2021, season: 6, episode: 2, watched_at: '2026-12-09T21:15:00Z', source: 'own', release_date: '2026-12-08' });
const pvalley = ep({ tmdb_id: '800005', title_id: 13, name: 'P-Valley', year: 2020, season: 3, episode: 1, watched_at: '2026-12-10T22:00:00Z', source: 'plex', own: false, synced: true, release_date: '2026-12-04' });

// The main day: today in the pictures, with three plays, two episodes and a
// movie, one title outside the Library.
export const mainDay = {
	day: '2026-12-28',
	entries: [dune, severance, dark]
};

// A day with one play, a synced movie. A real day of the demo month.
export const singleDay = {
	day: '2026-12-26',
	entries: [interstellar]
};

// The other states, each a real day of the demo month with one entry.
export const stateDays = [
	{ key: 'rewatch', day: '2026-12-20', entries: [parasite] },
	{ key: 'longName', day: '2026-12-09', entries: [omitb] },
	{ key: 'noPoster', day: '2026-12-10', entries: [pvalley] }
];
