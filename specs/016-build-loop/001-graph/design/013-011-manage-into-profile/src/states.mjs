// States of the Manage block and the phone tab bar (phase 013/011).
// Builds on phases 013/003, 013/005 and 013/006. The level card of 013/010, the cover
// and Edit profile button of 013/008 and the share button of 013/009 are drawn as small
// as possible; their own mockups stand with the workers of those phases.
// The clock stands at 28 December 2026, 12:00 UTC.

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

// The badge table of phase 013/010: family, then its goals in rising order.
const badgeTable = [
	['episodes', [1, 25, 100, 250, 500, 1000, 2500, 5000, 10000, 20000]],
	['movies', [1, 10, 25, 50, 100, 250, 500, 1000, 2000]],
	['started', [1, 5, 25, 50, 100, 250]],
	['finished', [1, 5, 10, 25, 50, 100]],
	['again', [1, 10, 50, 100, 500]],
	['scores', [1, 10, 50, 100, 250, 1000]],
	['lists', [1, 3, 10, 25]],
	['favourites', [1, 10, 25]],
	['hours', [10, 100, 500, 1000, 2500, 5000]],
	['months', [1, 6, 12, 36, 60]]
];

// The answer badges: every goal of every family with its count, in table order.
function badgesOf(counts) {
	const out = [];
	for (const [family, goals] of badgeTable) {
		const current = counts[family] ?? 0;
		for (const goal of goals) out.push({ id: `${family}.${goal}`, family, goal, current, earned: current >= goal });
	}
	return out;
}

const earnedOf = (badges) => badges.filter((b) => b.earned).length;

// The level of 013/010 over the same counts: 184 episodes and 186 films give 556
// points, level 8 (Regular) at 48 percent of the way to level 9, 23 badges of 60.
const mayaCounts = { episodes: 184, movies: 186, started: 8, finished: 2, again: 12, scores: 14, lists: 1, favourites: 21, hours: 448, months: 14 };
const mayaBadges = badgesOf(mayaCounts);
const levelAnswer = { level: 8, next: 9, points: 556, percent: 48, rank: 'regular', earned: earnedOf(mayaBadges), total: 60, partial: false, badges: mayaBadges };

// The Kid of 013/010: the same person with the TV-14 limit, 16 episodes of
// Wednesday, 42 films, 2 rewatches, 3 favourites, 75 hours. 100 points give
// level 4 (Curious eye) at 98 percent of the way to level 5, 9 badges of 60.
const kidCounts = { episodes: 16, movies: 42, started: 1, finished: 0, again: 2, scores: 0, lists: 0, favourites: 3, hours: 75, months: 1 };
const kidBadges = badgesOf(kidCounts);
const kidLevel = { level: 4, next: 5, points: 100, percent: 98, rank: 'curious', earned: earnedOf(kidBadges), total: 60, partial: false, badges: kidBadges };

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

// Brings the Manage block to the top of the phone screen. On desktop the block
// is not drawn, so there is nothing to scroll to.
const toManage = async (page) => {
	const head = page.getByRole('heading', { name: 'All places' });
	if ((await head.count()) === 0) return;
	await head.evaluate((el) => el.scrollIntoView({ block: 'start' }));
	await page.waitForTimeout(600);
};

// Brings the bottom of the Manage block to the top of the phone screen: the Library
// and Search links, Recent alerts and the You section down to Sign out. On desktop
// the block is not drawn, so there is nothing to scroll to.
const toAccount = async (page, view) => {
	if (!view.phone) return;
	const lib = page.locator('.profile-manage').getByRole('link', { name: 'Library' });
	if ((await lib.count()) === 0) return;
	await lib.evaluate((el) => el.scrollIntoView({ block: 'start' }));
	await page.waitForTimeout(600);
};

// Brings the pinned plugin section to the top of the phone screen, with the free
// plugin page under Plugin pages in the You section below it.
const toPlayer = async (page, view) => {
	if (!view.phone) return;
	const head = page.getByRole('heading', { name: 'Player', exact: true });
	if ((await head.count()) === 0) return;
	await head.evaluate((el) => el.scrollIntoView({ block: 'start' }));
	await page.waitForTimeout(600);
};

export default () => ({
	// The top of /profile on a phone: the four shortcuts under the header and the
	// new tab bar Home, Watch, Lists, Calendar, Profile.
	filled: {
		path: '/profile',
		answers: base
	},
	// The Manage block of an owner, from its heading down.
	manage: {
		path: '/profile',
		answers: base,
		steps: toManage
	},
	// The bottom of the Manage block: Library and Search, Recent alerts, and the
	// You section with Account, Support, Appearance, Switch account and Sign out.
	account: {
		path: '/profile',
		answers: base,
		steps: toAccount
	},
	// A failed setting lights the red dot on the Profile tab and the reasons card.
	dot: {
		path: '/profile',
		answers: {
			...base,
			'GET /api/v1/settings/status': { items: [{ group: 'library', page: '/settings/libraries', text: 'Movies: the folder is missing.', severity: 'error' }], unset: {}, known: [] }
		},
		steps: toManage
	},
	// A member who may ask: Requests carries its unread number, no Support row.
	member: {
		path: '/profile',
		answers: {
			...base,
			'GET /api/v1/auth/me': memberMe,
			'GET /api/v1/messages': { messages: [], unread: 3 }
		},
		steps: toManage
	},
	// A Kid: no Music row, totals and favourites under the rating limit.
	kid: {
		path: '/profile',
		answers: {
			...base,
			'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), max_rating: 'TV-14', role: 'member', perms: ['ask'] }),
			'GET /api/v1/my/level': kidLevel,
			'GET /api/v1/my/profile-totals': { enabled: true, linked: true, movies: 42, shows: 1, episodes: 16, rewatches: 2, minutes: 4500 },
			'GET /api/v1/my/ratings/still?limit=1': { enabled: true, linked: true, items: [], total: 4, complete: true },
			'GET /api/v1/downloads/view?limit=100&rest=0': { downloads: [] },
			'GET /api/v1/my/favourites': kidFavourites,
			'GET /api/v1/my/shows': { enabled: true, linked: true, shows: [wednesday] },
			// The Kid has not chosen a cover, and the share button hides for a Kid.
			'GET /api/v1/my/profile-settings': { ...settingsAnswer, cover_url: null }
		},
		steps: toManage
	},
	// The wishlist part off: the Requests shortcut and row leave, three shortcuts stay.
	partoff: {
		path: '/profile',
		answers: {
			...base,
			'GET /api/v1/parts': async ({ real }) => {
				const r = await real();
				return { ...r, parts: (r?.parts ?? []).map((p) => (p.part === 'wishlist' ? { ...p, on: false } : p)) };
			}
		}
	},
	// A member with plugin pages: a pinned page in its own section, a free page in You.
	plugin: {
		path: '/profile',
		answers: {
			...base,
			'GET /api/v1/auth/me': memberMe,
			'GET /api/v1/plugin-pages': {
				pages: [
					{ plugin: 'player', id: 'player', title: 'Player', pinned: true, sidebar: { section: 'player', heading: 'Player' } },
					{ plugin: 'player', id: 'stats', title: 'Player stats', pinned: false }
				]
			}
		},
		steps: toPlayer
	},
	// A person who must set up two-step sign-in: the two account buttons under /account.
	twofactor: {
		path: '/account',
		answers: {
			...cleanFrame,
			'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), must_two_factor: true }),
			// Two made-up devices, so the dates agree with the fixed clock.
			'GET /api/v1/auth/sessions': {
				sessions: [
					{ id: 's1', device: 'Chrome on Mac', created_at: '2026-12-20T09:15:00Z', last_used_at: '2026-12-28T11:58:00Z', expires_at: '2027-01-20T09:15:00Z', current: true },
					{ id: 's2', device: 'Safari on iPhone', created_at: '2026-12-26T18:40:00Z', last_used_at: '2026-12-27T21:05:00Z', expires_at: '2027-01-26T18:40:00Z', current: false }
				]
			}
		},
		steps: async (page) => {
			await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
			await page.waitForTimeout(600);
		}
	}
});
