// States of the My TV shows page (phase 013/012).
// Builds on phases 013/003, 013/005, 013/006 and 013/011 with the same made-up data.
// The level card of 013/010, the cover and Edit profile button of 013/008 and the share
// button of 013/009 are drawn as small as possible; their own mockups stand with the
// workers of those phases. The clock stands at 28 December 2026, 12:00 UTC.

const IMG = 'http://127.0.0.1:23799/images/w500';
const IMG_WIDE = 'http://127.0.0.1:23799/images/w1280';

// The profile settings of 013/007, drawn small for 013/008: the cover is the backdrop
// of Severance, a favourite with a backdrop. The five switches keep their defaults.
const settingsAnswer = { favourites: true, shared_lists: true, totals: false, activity: false, scores: false, cover_url: `${IMG_WIDE}/s95396-b.jpg` };

// The same made-up data set as 013/006: 184 episodes over 8 shows, 186 films.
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

const kidFavourites = {
	favourites: [
		{ kind: 'show', tmdb_id: '800002', ref: 'tmdb:800002', title_id: 6, name: 'Wednesday', year: 2022, poster: `${IMG}/s119051-p.jpg`, on_server: true, created_at: '2026-12-18T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900015', ref: 'tmdb:900015', title_id: 10, name: 'Spirited Away', year: 2001, poster: `${IMG}/m129-p.jpg`, on_server: true, created_at: '2026-12-08T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900021', ref: 'tmdb:900021', title_id: 3, name: 'Toy Story', year: 1995, poster: `${IMG}/m862-p.jpg`, on_server: true, created_at: '2026-11-18T10:00:00Z' }
	]
};

const severance = { key: 'show:800001', tmdb_id: '800001', ref: 'tmdb:800001', title_id: 5, name: 'Severance', year: 2022, poster: `${IMG}/s95396-p.jpg`, group: 'in_progress', watched: 11, total: 19, left: 8, seasons: 2, next: { season: 2, episode: 3, on_server: true, state: 'available' }, on_server: true, last_watched_at: '2026-12-27T20:00:00Z' };
const dark = { key: 'show:800006', tmdb_id: '800006', ref: 'tmdb:800006', name: 'Dark', year: 2017, poster: `${IMG}/s70523-p.jpg`, group: 'in_progress', watched: 10, total: 26, left: 16, seasons: 3, next: { season: 2, episode: 1, on_server: false, state: 'missing' }, on_server: false, last_watched_at: '2026-12-22T20:00:00Z' };
const onlyMurders = { key: 'show:800004', tmdb_id: '800004', ref: 'tmdb:800004', title_id: 12, name: 'Only Murders in the Building', year: 2021, poster: `${IMG}/s48830-p.jpg`, group: 'waiting', watched: 55, total: 55, left: 0, seasons: 6, upcoming: { season: 6, episode: 6, air_day: '2026-12-29' }, on_server: true, last_watched_at: '2026-12-20T20:00:00Z' };
const pValley = { key: 'show:800005', tmdb_id: '800005', ref: 'tmdb:800005', title_id: 13, name: 'P-Valley', year: 2020, poster: `${IMG}/s19678-p.jpg`, group: 'waiting', watched: 23, total: 23, left: 0, seasons: 3, upcoming: { season: 3, episode: 6, air_day: '2027-01-01' }, on_server: true, last_watched_at: '2026-12-18T20:00:00Z' };
const lastOfUs = { key: 'show:800008', tmdb_id: '800008', ref: 'tmdb:800008', name: 'The Last of Us', year: 2023, poster: `${IMG}/s100088-p.jpg`, group: 'waiting', watched: 16, total: 16, left: 0, seasons: 2, on_server: false, last_watched_at: '2026-12-16T20:00:00Z' };
const chernobyl = { key: 'show:800003', tmdb_id: '800003', ref: 'tmdb:800003', title_id: 11, name: 'Chernobyl', year: 2019, poster: `${IMG}/s87108-p.jpg`, group: 'finished', watched: 5, total: 5, left: 0, seasons: 1, on_server: true, last_watched_at: '2026-12-14T20:00:00Z' };
const andor = { key: 'show:800007', tmdb_id: '800007', ref: 'tmdb:800007', name: 'Andor', year: 2022, poster: `${IMG}/s83867-p.jpg`, group: 'finished', watched: 24, total: 24, left: 0, seasons: 2, on_server: false, last_watched_at: '2026-12-10T20:00:00Z' };
const homeTown = { key: 'show:870004', tmdb_id: '870004', ref: 'tmdb:870004', name: 'Home Town', year: 2017, poster: `${IMG}/s12135-p.jpg`, group: 'dropped', watched: 40, total: 145, left: 105, seasons: 11, on_server: false, last_watched_at: '2026-11-20T20:00:00Z' };
const wednesday = { key: 'show:800002', tmdb_id: '800002', ref: 'tmdb:800002', title_id: 6, name: 'Wednesday', year: 2022, poster: `${IMG}/s119051-p.jpg`, group: 'waiting', watched: 16, total: 16, left: 0, seasons: 2, on_server: true, last_watched_at: '2026-12-17T20:00:00Z' };

const showsAnswer = { enabled: true, linked: true, shows: [severance, dark, onlyMurders, pValley, lastOfUs, chernobyl, andor, homeTown] };

// The level of 013/010 over the same counts: 184 episodes and 186 films give 556
// points, level 8 (Regular) at 48 percent of the way to level 9, 21 badges of 60.
const levelAnswer = { level: 8, next: 9, points: 556, percent: 48, rank: 'regular', earned: 21, total: 60, partial: false, badges: [] };

// The frame reads that light the dot: clean unless a state asks for a reason.
const cleanFrame = {
	'GET /api/v1/messages': { messages: [], unread: 0 },
	'GET /api/v1/needs-decision': { items: [], count: 0 },
	'GET /api/v1/settings/status': { items: [], unset: {}, known: [] }
};

const base = {
	'GET /api/v1/my/profile': profileAnswer,
	'GET /api/v1/my/profile-totals': totals,
	'GET /api/v1/my/ratings/still?limit=1': stillAnswer,
	'GET /api/v1/downloads/view?limit=100&rest=0': downloadsAnswer,
	'GET /api/v1/my/favourites': favouritesAnswer,
	'GET /api/v1/my/shows': showsAnswer,
	'GET /api/v1/my/level': levelAnswer,
	'GET /api/v1/my/profile-settings': settingsAnswer,
	...cleanFrame
};

// A member who may ask: same display name, own sign-in name, no manager rights.
const memberMe = async ({ real }) => ({ ...(await real()), name: 'demo.member', role: 'member', perms: ['ask'] });

// Holds an answer back so the loading marks stay in the picture.
const slow = (answer, ms = 8000) => async () => {
	await new Promise((r) => setTimeout(r, ms));
	return answer;
};

// Brings the My TV shows section of /profile into view, with its View all link.
const toShowsLink = async (page) => {
	const head = page.getByRole('heading', { name: 'My TV shows' });
	if ((await head.count()) === 0) return;
	await head.evaluate((el) => el.scrollIntoView({ block: 'start' }));
	await page.waitForTimeout(600);
};

export default () => ({
	// The whole page: chips with counts, the sort button, every section. On desktop
	// Waiting and Finished share one row of six columns.
	filled: {
		path: '/profile/shows',
		answers: base
	},
	// The sort menu open, with the chosen sort marked.
	sortmenu: {
		path: '/profile/shows',
		answers: base,
		steps: async (page) => {
			await page.getByRole('button', { name: 'Last watched' }).click();
			await page.waitForTimeout(400);
		}
	},
	// The My TV shows section of /profile with its View all (7) link to the page.
	viewall: {
		path: '/profile',
		answers: base,
		steps: toShowsLink
	},
	// First load: the title, then poster skeletons, no counts and no chips yet.
	loading: {
		path: '/profile/shows',
		loading: true,
		answers: { ...base, 'GET /api/v1/my/shows': slow(showsAnswer) }
	},
	// The read failed: LoadError with retry.
	error: {
		path: '/profile/shows',
		answers: { ...base, 'GET /api/v1/my/shows': { status: 500, json: { error: 'no' } } }
	},
	// No show at all: the empty state with a link to the Library.
	empty: {
		path: '/profile/shows',
		answers: { ...base, 'GET /api/v1/my/shows': { enabled: true, linked: true, shows: [] } }
	},
	// A chosen chip with no show: the chips keep their counts, the view says so.
	emptygroup: {
		path: '/profile/shows?group=waiting',
		answers: { ...base, 'GET /api/v1/my/shows': { enabled: true, linked: true, shows: [severance, dark] } }
	},
	// A member who may only ask: Download on the Dark tile opens the ask sheet.
	ask: {
		path: '/profile/shows',
		answers: { ...base, 'GET /api/v1/auth/me': memberMe },
		steps: async (page) => {
			await page.getByRole('button', { name: 'Download Dark' }).click();
			await page.waitForTimeout(600);
		}
	},
	// A Kid: one waiting show with no air date yet.
	kid: {
		path: '/profile/shows',
		answers: {
			...base,
			'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), max_rating: 'TV-14', role: 'member', perms: ['ask'] }),
			'GET /api/v1/my/shows': { enabled: true, linked: true, shows: [wednesday] },
			'GET /api/v1/my/profile-settings': { ...settingsAnswer, cover_url: null }
		}
	}
});
