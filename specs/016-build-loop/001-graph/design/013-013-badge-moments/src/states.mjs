// States of the badge moments (phase 013/013).
// Builds on phases 013/003, 013/005, 013/006, 013/011 and 013/012 with the same made-up
// data. Edit profile stands as phase 013/008 draws it, with the Levels and badges card
// of this phase below the others. The share button of 013/009 is drawn as small as
// possible; its own mockup stands with the worker of that phase.
// The clock stands at 28 December 2026, 12:00 UTC.

const IMG = 'http://127.0.0.1:23799/images/w500';
const IMG_WIDE = 'http://127.0.0.1:23799/images/w1280';
const BG = 'http://127.0.0.1:23799/images/w780';

// The profile settings of 013/007 and 013/008: the cover is the backdrop of
// Severance, a favourite with a backdrop, and the cover choices are the
// favourites with a backdrop, newest first. The five switches keep their defaults.
const coverChoices = [
	{ kind: 'show', tmdb_id: '800006', name: 'Dark', backdrop: `${BG}/s70523-b.jpg` },
	{ kind: 'movie', tmdb_id: '900011', name: 'Blade Runner 2049', backdrop: `${BG}/m335984-b.jpg` },
	{ kind: 'movie', tmdb_id: '900002', name: 'Interstellar', backdrop: `${BG}/m157336-b.jpg` },
	{ kind: 'show', tmdb_id: '800001', name: 'Severance', backdrop: `${BG}/s95396-b.jpg` },
	{ kind: 'movie', tmdb_id: '900016', name: 'Dune', backdrop: `${BG}/m438631-b.jpg` }
];
const settingsAnswer = { favourites: true, shared_lists: true, totals: false, activity: false, scores: false, cover: { kind: 'show', tmdb_id: '800001' }, cover_url: `${IMG_WIDE}/s95396-b.jpg`, cover_choices: coverChoices };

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

// Maya's counts agree with her totals and her lists, as phase 010 draws them:
// 184 episodes, 186 films, 8 shows started, 2 finished, 12 rewatches, 14 scores,
// 1 own list without the Watchlist, 21 favourites, 448 hours and 14 months with a play.
const mayaCounts = { episodes: 184, movies: 186, started: 8, finished: 2, again: 12, scores: 14, lists: 1, favourites: 21, hours: 448, months: 14 };

// Phase 013: the day each earned badge was reached, from the record that reached
// its goal. First shelf has no date: it was reached before dates were kept. The
// months badges span the 14 months with a play, November 2025 to December 2026.
// Andor was the first show finished, on the day of its last play.
const reachedOn = {
	'episodes.1': '2025-11-05T20:00:00Z',
	'episodes.25': '2026-02-10T20:00:00Z',
	'episodes.100': '2026-12-01T20:00:00Z',
	'movies.1': '2025-11-05T20:00:00Z',
	'movies.10': '2025-12-12T20:00:00Z',
	'movies.25': '2026-04-15T20:00:00Z',
	'movies.50': '2026-08-28T20:00:00Z',
	'movies.100': '2026-12-08T20:00:00Z',
	'started.1': '2025-11-05T20:00:00Z',
	'started.5': '2026-06-18T20:00:00Z',
	'finished.1': '2026-12-10T20:00:00Z',
	'again.1': '2026-03-15T20:00:00Z',
	'again.10': '2026-12-20T20:00:00Z',
	'scores.1': '2025-12-01T20:00:00Z',
	'scores.10': '2026-11-25T20:00:00Z',
	'lists.1': '',
	'favourites.1': '2025-11-08T20:00:00Z',
	'favourites.10': '2026-12-05T20:00:00Z',
	'hours.10': '2025-11-20T20:00:00Z',
	'hours.100': '2026-11-20T20:00:00Z',
	'months.1': '2025-11-05T20:00:00Z',
	'months.6': '2026-04-10T20:00:00Z',
	'months.12': '2026-10-10T20:00:00Z'
};

// The level of 013/010 over the same counts: 556 points, level 8 (Regular) at
// 48 percent of the way to level 9, 23 badges of 60. Phase 013 adds the day the
// level was reached and the day each badge was reached.
const mayaBadges = badgesOf(mayaCounts).map((b) => (b.earned ? { ...b, reached_on: reachedOn[b.id] ?? '' } : b));
const levelAnswer = { enabled: true, level: 8, next: 9, points: 556, percent: 48, rank: 'regular', earned: earnedOf(mayaBadges), total: 60, partial: false, reached_on: '2026-12-22T20:00:00Z', badges: mayaBadges };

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
	// The badge message mounts in the layout on every page, so every state answers the check.
	'POST /api/v1/my/level/check': { news: null },
	'GET /api/v1/my/level/settings': { enabled: true },
	...cleanFrame
};

// Waits for the badge message to open over the page.
const waitDialog = async (page) => {
	await page.locator('dialog[open]').waitFor({ timeout: 8000 });
	await page.waitForTimeout(400);
};

// Brings the First shelf card into view, the one badge with no date.
const toNoDate = async (page) => {
	const card = page.getByText('First shelf', { exact: true });
	if ((await card.count()) === 0) return;
	await card.evaluate((el) => el.scrollIntoView({ block: 'center' }));
	await page.waitForTimeout(600);
};

// Brings the Levels and badges card into view, below the card of what others see.
// On a phone the cover row first shows the ringed choice, and the card stands
// centered, clear of the Save bar at the bottom edge.
const toLevelCard = async (page, view) => {
	if (view.phone) {
		await page.locator('.cover-row').evaluate((el) => {
			const ring = el.querySelector('.ring');
			if (ring) ring.scrollIntoView({ inline: 'center', block: 'nearest' });
		});
	}
	const card = page.locator('.level-card');
	if ((await card.count()) === 0) return;
	await card.evaluate((el, phone) => el.scrollIntoView({ block: phone ? 'center' : 'nearest' }), view.phone);
	await page.waitForTimeout(600);
};

export default () => ({
	// One new badge: the message over /profile, with the day it was reached.
	badge: {
		path: '/profile',
		answers: {
			...base,
			'POST /api/v1/my/level/check': { news: { summary: false, badges: [{ id: 'again.10', reached_on: '2026-12-20T20:00:00Z' }], level: null, count: 1 } }
		},
		steps: waitDialog
	},
	// A new level: the message with the rank sign and the rank name.
	level: {
		path: '/profile',
		answers: {
			...base,
			'POST /api/v1/my/level/check': { news: { summary: false, badges: [], level: 8, count: 0 } }
		},
		steps: waitDialog
	},
	// Many at once: three new badges in one message.
	many: {
		path: '/profile',
		answers: {
			...base,
			'POST /api/v1/my/level/check': {
				news: {
					summary: false,
					badges: [
						{ id: 'episodes.100', reached_on: '2026-12-01T20:00:00Z' },
						{ id: 'movies.100', reached_on: '2026-12-08T20:00:00Z' },
						{ id: 'again.10', reached_on: '2026-12-20T20:00:00Z' }
					],
					level: null,
					count: 3
				}
			}
		},
		steps: waitDialog
	},
	// A summary after an import: one line with the count and the level.
	summary: {
		path: '/profile',
		answers: {
			...base,
			'POST /api/v1/my/level/check': { news: { summary: true, badges: [], level: 8, count: 23 } }
		},
		steps: waitDialog
	},
	// The Level and badges page: the level card with its date, Almost there and Earned.
	badges: {
		path: '/profile/badges',
		answers: base
	},
	// The one badge with no date reads Date unknown, under its line.
	nodate: {
		path: '/profile/badges',
		answers: base,
		steps: toNoDate
	},
	// The level card on /profile carries the day the level was reached.
	levelcard: {
		path: '/profile',
		answers: base
	},
	// The Levels and badges switch on Edit profile, in its own card below the others.
	switch: {
		path: '/profile/edit',
		answers: base,
		steps: toLevelCard
	},
	// Switched off: the badges page says so and links to Edit profile. /profile keeps no card.
	off: {
		path: '/profile/badges',
		answers: { ...base, 'GET /api/v1/my/level': { enabled: false } }
	}
});
