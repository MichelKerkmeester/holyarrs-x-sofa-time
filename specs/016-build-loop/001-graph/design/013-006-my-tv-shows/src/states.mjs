// States of the My TV shows section (phase 013/006).
// Builds on phases 013/003 and 013/005. The clock stands at 28 December 2026, 12:00 UTC.

const IMG = 'http://127.0.0.1:23799/images/w500';

// The totals count the same plays the shows answer below lists: 184 episodes
// over 8 shows, plus 186 films.
const totals = { enabled: true, linked: true, movies: 186, shows: 8, episodes: 184, rewatches: 12, minutes: 26880 };
const profileAnswer = { display_name: 'Maya', username: 'demo.owner', language: '', opens_on: 'home' };
const stillAnswer = { enabled: true, linked: true, items: [], total: 31, complete: true };

const downloadRow = {
	id: 1, state: 'downloading', label: 'Downloading', text: '40% done.', progress: 0.4, speed: 1048576,
	active: true, phase: 'downloading', name: 'Squid.Game.S01.1080p.WEB-DL.H264-LAB', title_id: 22,
	title: 'Squid Game', year: 2021, version: 'Main', downloader: 'Lab qBittorrent', size: 4000000000,
	started_at: '2026-12-28T10:00:00Z', updated_at: '2026-12-28T11:55:00Z', can_act: true, kind: 'show',
	episodes: [
		{ slot_id: 724, season: 1, episode: 1, label: 'S01E01', name: 'Red Light, Green Light', state: 'downloading' },
		{ slot_id: 725, season: 1, episode: 2, label: 'S01E02', name: 'Hell', state: 'downloading' }
	]
};
const downloadsAnswer = { downloads: [downloadRow] };

// Favourites, newest first. Shows then movies. The newest of each kind is not on
// the server, so every picture shows both marks at once.
const favouritesAnswer = {
	favourites: [
		{ kind: 'show', tmdb_id: '800006', ref: 'tmdb:800006', name: 'Dark', year: 2017, poster: `${IMG}/s70523-p.jpg`, on_server: false, created_at: '2026-12-24T10:00:00Z' },
		{ kind: 'show', tmdb_id: '800001', ref: 'tmdb:800001', title_id: 5, name: 'Severance', year: 2022, poster: `${IMG}/s95396-p.jpg`, on_server: true, created_at: '2026-12-20T10:00:00Z' },
		{ kind: 'show', tmdb_id: '800002', ref: 'tmdb:800002', title_id: 6, name: 'Wednesday', year: 2022, poster: `${IMG}/s119051-p.jpg`, on_server: true, created_at: '2026-12-18T10:00:00Z' },
		{ kind: 'show', tmdb_id: '800041', ref: 'tmdb:800041', title_id: 22, name: 'Squid Game', year: 2021, poster: `${IMG}/s93405-p.jpg`, on_server: true, created_at: '2026-12-15T10:00:00Z' },
		{ kind: 'show', tmdb_id: '800003', ref: 'tmdb:800003', title_id: 11, name: 'Chernobyl', year: 2019, poster: `${IMG}/s87108-p.jpg`, on_server: true, created_at: '2026-12-10T10:00:00Z' },
		{ kind: 'show', tmdb_id: '800004', ref: 'tmdb:800004', title_id: 12, name: 'Only Murders in the Building', year: 2021, poster: `${IMG}/s48830-p.jpg`, on_server: true, created_at: '2026-12-05T10:00:00Z' },
		{ kind: 'show', tmdb_id: '800005', ref: 'tmdb:800005', title_id: 13, name: 'P-Valley', year: 2020, poster: `${IMG}/s19678-p.jpg`, on_server: true, created_at: '2026-11-28T10:00:00Z' },
		{ kind: 'show', tmdb_id: '800007', ref: 'tmdb:800007', name: 'Andor', year: 2022, poster: `${IMG}/s83867-p.jpg`, on_server: false, created_at: '2026-11-12T10:00:00Z' },
		{ kind: 'show', tmdb_id: '800008', ref: 'tmdb:800008', name: 'The Last of Us', year: 2023, poster: `${IMG}/s100088-p.jpg`, on_server: false, created_at: '2026-11-05T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900011', ref: 'tmdb:900011', name: 'Blade Runner 2049', year: 2017, poster: `${IMG}/m335984-p.jpg`, on_server: false, created_at: '2026-12-24T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900002', ref: 'tmdb:900002', title_id: 1, name: 'Interstellar', year: 2014, poster: `${IMG}/m157336-p.jpg`, on_server: true, created_at: '2026-12-22T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900016', ref: 'tmdb:900016', title_id: 2, name: 'Dune', year: 2021, poster: `${IMG}/m438631-p.jpg`, on_server: true, created_at: '2026-12-19T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '970001', ref: 'tmdb:970001', title_id: 15, name: 'The Godfather', year: 1972, poster: `${IMG}/m238-p.jpg`, on_server: true, created_at: '2026-12-16T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900012', ref: 'tmdb:900012', title_id: 9, name: 'Parasite', year: 2019, poster: `${IMG}/m496243-p.jpg`, on_server: true, created_at: '2026-12-12T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900015', ref: 'tmdb:900015', title_id: 10, name: 'Spirited Away', year: 2001, poster: `${IMG}/m129-p.jpg`, on_server: true, created_at: '2026-12-08T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900005', ref: 'tmdb:900005', title_id: 7, name: 'The Matrix', year: 1999, poster: `${IMG}/m603-p.jpg`, on_server: true, created_at: '2026-12-03T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900009', ref: 'tmdb:900009', title_id: 8, name: 'Inception', year: 2010, poster: `${IMG}/m27205-p.jpg`, on_server: true, created_at: '2026-11-26T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '970002', ref: 'tmdb:970002', title_id: 16, name: 'The Shawshank Redemption', year: 1994, poster: `${IMG}/m278-p.jpg`, on_server: true, created_at: '2026-11-22T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900021', ref: 'tmdb:900021', title_id: 3, name: 'Toy Story', year: 1995, poster: `${IMG}/m862-p.jpg`, on_server: true, created_at: '2026-11-18T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900003', ref: 'tmdb:900003', name: 'Pulp Fiction', year: 1994, poster: `${IMG}/m680-p.jpg`, on_server: false, created_at: '2026-11-10T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900006', ref: 'tmdb:900006', name: 'Fight Club', year: 1999, poster: `${IMG}/m550-p.jpg`, on_server: false, created_at: '2026-11-06T10:00:00Z' }
	]
};

// The Kid answer of phase 005: rows above the limit or with an unknown rating are left out.
const kidFavourites = {
	favourites: [
		{ kind: 'show', tmdb_id: '800002', ref: 'tmdb:800002', title_id: 6, name: 'Wednesday', year: 2022, poster: `${IMG}/s119051-p.jpg`, on_server: true, created_at: '2026-12-18T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900015', ref: 'tmdb:900015', title_id: 10, name: 'Spirited Away', year: 2001, poster: `${IMG}/m129-p.jpg`, on_server: true, created_at: '2026-12-08T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900021', ref: 'tmdb:900021', title_id: 3, name: 'Toy Story', year: 1995, poster: `${IMG}/m862-p.jpg`, on_server: true, created_at: '2026-11-18T10:00:00Z' }
	]
};

// The shows of the section, in the order of the route: in progress first, then
// waiting and finished by last watched, then dropped. Aired counts stand at the
// clock: Only Murders has 55 of 60 aired, P-Valley 23 of 27, Home Town 145 of 149.
const severance = { key: 'show:800001', tmdb_id: '800001', ref: 'tmdb:800001', title_id: 5, name: 'Severance', year: 2022, poster: `${IMG}/s95396-p.jpg`, group: 'in_progress', watched: 11, total: 19, left: 8, seasons: 2, next: { season: 2, episode: 3, on_server: true, state: 'available' }, on_server: true, last_watched_at: '2026-12-27T20:00:00Z' };
const dark = { key: 'show:800006', tmdb_id: '800006', ref: 'tmdb:800006', name: 'Dark', year: 2017, poster: `${IMG}/s70523-p.jpg`, group: 'in_progress', watched: 10, total: 26, left: 16, seasons: 3, next: { season: 2, episode: 1, on_server: false, state: 'missing' }, on_server: false, last_watched_at: '2026-12-22T20:00:00Z' };
const onlyMurders = { key: 'show:800004', tmdb_id: '800004', ref: 'tmdb:800004', title_id: 12, name: 'Only Murders in the Building', year: 2021, poster: `${IMG}/s48830-p.jpg`, group: 'waiting', watched: 55, total: 55, left: 0, seasons: 6, upcoming: { season: 6, episode: 6, air_day: '2026-12-29' }, on_server: true, last_watched_at: '2026-12-20T20:00:00Z' };
const pValley = { key: 'show:800005', tmdb_id: '800005', ref: 'tmdb:800005', title_id: 13, name: 'P-Valley', year: 2020, poster: `${IMG}/s19678-p.jpg`, group: 'waiting', watched: 23, total: 23, left: 0, seasons: 3, upcoming: { season: 3, episode: 6, air_day: '2027-01-01' }, on_server: true, last_watched_at: '2026-12-18T20:00:00Z' };
const lastOfUs = { key: 'show:800008', tmdb_id: '800008', ref: 'tmdb:800008', name: 'The Last of Us', year: 2023, poster: `${IMG}/s100088-p.jpg`, group: 'waiting', watched: 16, total: 16, left: 0, seasons: 2, on_server: false, last_watched_at: '2026-12-16T20:00:00Z' };
const chernobyl = { key: 'show:800003', tmdb_id: '800003', ref: 'tmdb:800003', title_id: 11, name: 'Chernobyl', year: 2019, poster: `${IMG}/s87108-p.jpg`, group: 'finished', watched: 5, total: 5, left: 0, seasons: 1, on_server: true, last_watched_at: '2026-12-14T20:00:00Z' };
const andor = { key: 'show:800007', tmdb_id: '800007', ref: 'tmdb:800007', name: 'Andor', year: 2022, poster: `${IMG}/s83867-p.jpg`, group: 'finished', watched: 24, total: 24, left: 0, seasons: 2, on_server: false, last_watched_at: '2026-12-10T20:00:00Z' };
const homeTown = { key: 'show:870004', tmdb_id: '870004', ref: 'tmdb:870004', name: 'Home Town', year: 2017, poster: `${IMG}/s12135-p.jpg`, group: 'dropped', watched: 40, total: 145, left: 105, seasons: 11, on_server: false, last_watched_at: '2026-11-20T20:00:00Z' };

const shows = [severance, dark, onlyMurders, pValley, lastOfUs, chernobyl, andor, homeTown];
const showsAnswer = { enabled: true, linked: true, shows };

// The variant answers below keep the watched sum at 184, so the base totals stay
// true. Home Town is dropped and never drawn, so its row takes the difference.
// A long name first: Only Murders is in progress and was watched most recently.
const longnameShows = [
	{ ...onlyMurders, group: 'in_progress', watched: 50, left: 5, next: { season: 6, episode: 1, on_server: true, state: 'available' }, last_watched_at: '2026-12-28T09:00:00Z' },
	severance,
	dark,
	pValley,
	lastOfUs,
	chernobyl,
	andor,
	{ ...homeTown, watched: 45, left: 100 }
];
delete longnameShows[0].upcoming;

// One aired season: Chernobyl is in progress and reads E3, not S1 E3.
const oneseasonShows = [
	severance,
	{ ...chernobyl, group: 'in_progress', watched: 2, left: 3, next: { season: 1, episode: 3, on_server: true, state: 'available' }, last_watched_at: '2026-12-24T20:00:00Z' },
	dark,
	onlyMurders,
	pValley,
	lastOfUs,
	andor,
	{ ...homeTown, watched: 43, left: 102 }
];

// One episode left: the +n disappears, and the next episode is not on the server.
const oneleftShows = [
	{ ...severance, watched: 18, left: 1, next: { season: 2, episode: 10, on_server: false, state: 'missing' } },
	{ ...dark, watched: 25, left: 1, next: { season: 3, episode: 8, on_server: false, state: 'missing' } },
	onlyMurders,
	pValley,
	lastOfUs,
	chernobyl,
	andor,
	{ ...homeTown, watched: 18, left: 127 }
];

// The Kid sees one show: Wednesday is the only watched show under the limit.
const wednesday = { key: 'show:800002', tmdb_id: '800002', ref: 'tmdb:800002', title_id: 6, name: 'Wednesday', year: 2022, poster: `${IMG}/s119051-p.jpg`, group: 'waiting', watched: 16, total: 16, left: 0, seasons: 2, on_server: true, last_watched_at: '2026-12-17T20:00:00Z' };

const base = {
	'GET /api/v1/my/profile': profileAnswer,
	'GET /api/v1/my/profile-totals': totals,
	'GET /api/v1/my/ratings/still?limit=1': stillAnswer,
	'GET /api/v1/downloads/view?limit=100&rest=0': downloadsAnswer,
	'GET /api/v1/my/favourites': favouritesAnswer,
	'GET /api/v1/my/shows': showsAnswer
};

// Holds an answer back so the loading marks stay in the picture.
const slow = (answer, ms = 8000) => async () => {
	await new Promise((r) => setTimeout(r, ms));
	return answer;
};

// Brings the My TV shows section into view. The phone top bar appears once the
// name scrolls out, and it pushes the content down by its own height.
const toShows = async (page) => {
	await page.getByRole('heading', { name: /My TV shows/ }).evaluate((el) => el.scrollIntoView({ block: 'start' }));
	await page.waitForTimeout(600);
};

// The section is hidden, so the picture stands where it would be: at the shelves.
const toShelves = async (page) => {
	await page.getByRole('heading', { name: 'Favourite movies' }).evaluate((el) => el.scrollIntoView({ block: 'start' }));
	await page.waitForTimeout(600);
};

export default () => ({
	filled: {
		path: '/profile',
		answers: base,
		steps: toShows
	},
	loading: {
		path: '/profile',
		loading: true,
		answers: { ...base, 'GET /api/v1/my/shows': slow(showsAnswer) },
		steps: toShows
	},
	error: {
		path: '/profile',
		answers: { ...base, 'GET /api/v1/my/shows': { status: 500, json: { error: 'no' } } },
		steps: toShows
	},
	empty: {
		path: '/profile',
		// A film watcher with no shows. The section hides and the totals keep the films.
		answers: {
			...base,
			'GET /api/v1/my/profile-totals': { enabled: true, linked: true, movies: 186, shows: 0, episodes: 0, rewatches: 0, minutes: 18600 },
			'GET /api/v1/my/shows': { enabled: true, linked: true, shows: [] }
		},
		steps: toShelves
	},
	dropped: {
		path: '/profile',
		// Home Town was watched and then dropped. Its 40 episodes stay in the totals.
		answers: {
			...base,
			'GET /api/v1/my/profile-totals': { enabled: true, linked: true, movies: 186, shows: 1, episodes: 40, rewatches: 12, minutes: 20400 },
			'GET /api/v1/my/shows': { enabled: true, linked: true, shows: [homeTown] }
		},
		steps: toShows
	},
	'history-off': {
		path: '/profile',
		// History off and nothing watched yet. The page says so, the totals are zero
		// and the section hides. No steps, so the empty state stands in the picture.
		answers: {
			...base,
			'GET /api/v1/my/profile-totals': { enabled: false, linked: true, movies: 0, shows: 0, episodes: 0, rewatches: 0, minutes: 0 },
			'GET /api/v1/my/ratings/still?limit=1': { enabled: false, linked: true, items: [], total: 0, complete: true },
			'GET /api/v1/my/shows': { enabled: false, linked: true, shows: [] }
		}
	},
	longname: {
		path: '/profile',
		answers: { ...base, 'GET /api/v1/my/shows': { enabled: true, linked: true, shows: longnameShows } },
		steps: toShows
	},
	oneseason: {
		path: '/profile',
		answers: { ...base, 'GET /api/v1/my/shows': { enabled: true, linked: true, shows: oneseasonShows } },
		steps: toShows
	},
	oneleft: {
		path: '/profile',
		answers: { ...base, 'GET /api/v1/my/shows': { enabled: true, linked: true, shows: oneleftShows } },
		steps: toShows
	},
	kid: {
		path: '/profile',
		answers: {
			...base,
			'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), max_rating: 'TV-14', role: 'member', perms: ['ask'] }),
			'GET /api/v1/my/profile-totals': { enabled: true, linked: true, movies: 42, shows: 1, episodes: 16, rewatches: 2, minutes: 4500 },
			'GET /api/v1/my/ratings/still?limit=1': { enabled: true, linked: true, items: [], total: 4, complete: true },
			'GET /api/v1/downloads/view?limit=100&rest=0': { downloads: [] },
			'GET /api/v1/my/favourites': kidFavourites,
			'GET /api/v1/my/shows': { enabled: true, linked: true, shows: [wednesday] }
		},
		steps: toShows
	}
});
