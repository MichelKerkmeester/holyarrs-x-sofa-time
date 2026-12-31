// States of the profile header variants.
// The part states open /variant-part?v=X and crop to the data-part box.
// The page states open /profile?variant=X with the header in view.
// The clock stands at 28 December 2026, 12:00 UTC.

const IMG = 'http://127.0.0.1:23799/images/w500';
const IMG_WIDE = 'http://127.0.0.1:23799/images/w1280';
const BG = 'http://127.0.0.1:23799/images/w780';

// The same made-up data as the badge moments mockup.
const coverChoices = [
	{ kind: 'show', tmdb_id: '800006', name: 'Dark', backdrop: `${BG}/s70523-b.jpg` },
	{ kind: 'movie', tmdb_id: '900011', name: 'Blade Runner 2049', backdrop: `${BG}/m335984-b.jpg` },
	{ kind: 'movie', tmdb_id: '900002', name: 'Interstellar', backdrop: `${BG}/m157336-b.jpg` },
	{ kind: 'show', tmdb_id: '800001', name: 'Severance', backdrop: `${BG}/s95396-b.jpg` },
	{ kind: 'movie', tmdb_id: '900016', name: 'Dune', backdrop: `${BG}/m438631-b.jpg` }
];
const settingsAnswer = { favourites: true, shared_lists: true, totals: false, activity: false, scores: false, cover: { kind: 'show', tmdb_id: '800001' }, cover_url: `${IMG_WIDE}/s95396-b.jpg`, cover_choices: coverChoices };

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
		{ kind: 'movie', tmdb_id: '900011', ref: 'tmdb:900011', name: 'Blade Runner 2049', year: 2017, poster: `${IMG}/m335984-p.jpg`, on_server: false, created_at: '2026-12-24T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900002', ref: 'tmdb:900002', title_id: 1, name: 'Interstellar', year: 2014, poster: `${IMG}/m157336-p.jpg`, on_server: true, created_at: '2026-12-22T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900016', ref: 'tmdb:900016', title_id: 2, name: 'Dune', year: 2021, poster: `${IMG}/m438631-p.jpg`, on_server: true, created_at: '2026-12-19T10:00:00Z' }
	]
};

const severance = { key: 'show:800001', tmdb_id: '800001', ref: 'tmdb:800001', title_id: 5, name: 'Severance', year: 2022, poster: `${IMG}/s95396-p.jpg`, group: 'in_progress', watched: 11, total: 19, left: 8, seasons: 2, next: { season: 2, episode: 3, on_server: true, state: 'available' }, on_server: true, last_watched_at: '2026-12-27T20:00:00Z' };
const dark = { key: 'show:800006', tmdb_id: '800006', ref: 'tmdb:800006', name: 'Dark', year: 2017, poster: `${IMG}/s70523-p.jpg`, group: 'in_progress', watched: 10, total: 26, left: 16, seasons: 3, next: { season: 2, episode: 1, on_server: false, state: 'missing' }, on_server: false, last_watched_at: '2026-12-22T20:00:00Z' };
const onlyMurders = { key: 'show:800004', tmdb_id: '800004', ref: 'tmdb:800004', title_id: 12, name: 'Only Murders in the Building', year: 2021, poster: `${IMG}/s48830-p.jpg`, group: 'waiting', watched: 55, total: 55, left: 0, seasons: 6, upcoming: { season: 6, episode: 6, air_day: '2026-12-29' }, on_server: true, last_watched_at: '2026-12-20T20:00:00Z' };
const chernobyl = { key: 'show:800003', tmdb_id: '800003', ref: 'tmdb:800003', title_id: 11, name: 'Chernobyl', year: 2019, poster: `${IMG}/s87108-p.jpg`, group: 'finished', watched: 5, total: 5, left: 0, seasons: 1, on_server: true, last_watched_at: '2026-12-14T20:00:00Z' };

const showsAnswer = { enabled: true, linked: true, shows: [severance, dark, onlyMurders, chernobyl] };

const levelAnswer = { enabled: true, level: 8, next: 9, points: 556, percent: 48, rank: 'regular', earned: 23, total: 60, partial: false, reached_on: '2026-12-22T20:00:00Z', badges: [] };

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
	'POST /api/v1/my/level/check': { news: null },
	'GET /api/v1/my/level/settings': { enabled: true },
	...cleanFrame
};

// Scrolls the header into view on the real page.
const toHeader = async (page) => {
	await page.evaluate(() => window.scrollTo(0, 0));
	await page.waitForTimeout(400);
};

export default () => ({
	'part-now': { path: '/variant-part?v=now', answers: base, crop: '[data-part]' },
	'part-A': { path: '/variant-part?v=A', answers: base, crop: '[data-part]' },
	'part-B': { path: '/variant-part?v=B', answers: base, crop: '[data-part]' },
	'part-C': { path: '/variant-part?v=C', answers: base, crop: '[data-part]' },
	'part-D': { path: '/variant-part?v=D', answers: base, crop: '[data-part]' },
	'part-E': { path: '/variant-part?v=E', answers: base, crop: '[data-part]' },
	'page-A': { path: '/profile?variant=A', answers: base, steps: toHeader },
	'page-B': { path: '/profile?variant=B', answers: base, steps: toHeader },
	'page-C': { path: '/profile?variant=C', answers: base, steps: toHeader },
	'page-D': { path: '/profile?variant=D', answers: base, steps: toHeader },
	'page-E': { path: '/profile?variant=E', answers: base, steps: toHeader }
});
