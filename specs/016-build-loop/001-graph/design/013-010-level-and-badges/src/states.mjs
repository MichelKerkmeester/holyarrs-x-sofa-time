// States of the level and the badges (phase 013/010).
// Builds on phases 013/003, 013/005, 013/006, 013/008 and 013/009. The clock stands at 28 December 2026, 12:00 UTC.

const IMG = 'http://127.0.0.1:23799/images/w500';
const BG = 'http://127.0.0.1:23799/images/w780';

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

// Favourites, newest first, exactly as phase 013/008 draws them: nine shows
// then twelve movies, so the own profile tells one story across the phases.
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

// The shows of the section, in the order of the route.
const severance = { key: 'show:800001', tmdb_id: '800001', ref: 'tmdb:800001', title_id: 5, name: 'Severance', year: 2022, poster: `${IMG}/s95396-p.jpg`, group: 'in_progress', watched: 11, total: 19, left: 8, seasons: 2, next: { season: 2, episode: 3, on_server: true, state: 'available' }, on_server: true, last_watched_at: '2026-12-27T20:00:00Z' };
const dark = { key: 'show:800006', tmdb_id: '800006', ref: 'tmdb:800006', name: 'Dark', year: 2017, poster: `${IMG}/s70523-p.jpg`, group: 'in_progress', watched: 10, total: 26, left: 16, seasons: 3, next: { season: 2, episode: 1, on_server: false, state: 'missing' }, on_server: false, last_watched_at: '2026-12-22T20:00:00Z' };
const onlyMurders = { key: 'show:800004', tmdb_id: '800004', ref: 'tmdb:800004', title_id: 12, name: 'Only Murders in the Building', year: 2021, poster: `${IMG}/s48830-p.jpg`, group: 'waiting', watched: 55, total: 55, left: 0, seasons: 6, upcoming: { season: 6, episode: 6, air_day: '2026-12-29' }, on_server: true, last_watched_at: '2026-12-20T20:00:00Z' };
const pValley = { key: 'show:800005', tmdb_id: '800005', ref: 'tmdb:800005', title_id: 13, name: 'P-Valley', year: 2020, poster: `${IMG}/s19678-p.jpg`, group: 'waiting', watched: 23, total: 23, left: 0, seasons: 3, upcoming: { season: 3, episode: 6, air_day: '2027-01-01' }, on_server: true, last_watched_at: '2026-12-18T20:00:00Z' };
const lastOfUs = { key: 'show:800008', tmdb_id: '800008', ref: 'tmdb:800008', name: 'The Last of Us', year: 2023, poster: `${IMG}/s100088-p.jpg`, group: 'waiting', watched: 16, total: 16, left: 0, seasons: 2, on_server: false, last_watched_at: '2026-12-16T20:00:00Z' };
const chernobyl = { key: 'show:800003', tmdb_id: '800003', ref: 'tmdb:800003', title_id: 11, name: 'Chernobyl', year: 2019, poster: `${IMG}/s87108-p.jpg`, group: 'finished', watched: 5, total: 5, left: 0, seasons: 1, on_server: true, last_watched_at: '2026-12-14T20:00:00Z' };
const andor = { key: 'show:800007', tmdb_id: '800007', ref: 'tmdb:800007', name: 'Andor', year: 2022, poster: `${IMG}/s83867-p.jpg`, group: 'finished', watched: 24, total: 24, left: 0, seasons: 2, on_server: false, last_watched_at: '2026-12-10T20:00:00Z' };
const homeTown = { key: 'show:870004', tmdb_id: '870004', ref: 'tmdb:870004', name: 'Home Town', year: 2017, poster: `${IMG}/s12135-p.jpg`, group: 'dropped', watched: 40, total: 145, left: 105, seasons: 11, on_server: false, last_watched_at: '2026-11-20T20:00:00Z' };
const showsAnswer = { enabled: true, linked: true, shows: [severance, dark, onlyMurders, pValley, lastOfUs, chernobyl, andor, homeTown] };

const coverChoices = [
	{ kind: 'show', tmdb_id: '800006', name: 'Dark', backdrop: `${BG}/s70523-b.jpg` },
	{ kind: 'movie', tmdb_id: '900011', name: 'Blade Runner 2049', backdrop: `${BG}/m335984-b.jpg` },
	{ kind: 'movie', tmdb_id: '900002', name: 'Interstellar', backdrop: `${BG}/m157336-b.jpg` },
	{ kind: 'show', tmdb_id: '800001', name: 'Severance', backdrop: `${BG}/s95396-b.jpg` },
	{ kind: 'movie', tmdb_id: '900016', name: 'Dune', backdrop: `${BG}/m438631-b.jpg` }
];

const settingsAnswer = {
	favourites: true,
	shared_lists: true,
	totals: false,
	activity: false,
	scores: false,
	cover: { kind: 'show', tmdb_id: '800001' },
	cover_url: `${BG}/s95396-b.jpg`,
	cover_choices: coverChoices
};

// Maya is user 1. Ana is user 2, Ben is user 3. They are the other adults.
const peopleAnswer = {
	people: [
		{ id: 2, display_name: 'Ana', avatar_url: '' },
		{ id: 3, display_name: 'Ben', avatar_url: '' }
	],
	kids: []
};

// Ana's lists shared with Maya. The cover of each is a backdrop of a title on it.
const anaLists = [
	{ id: 11, name: 'Sunday films', kind: 'personal', shared: true, sort: 1, cover_kind: 'movie', cover_tmdb_id: '900009', cover_ref: '', owner_id: 2, owner_display_name: 'Ana', owner_avatar_url: '', items_count: 8, updated_at: '2026-12-20T10:00:00Z', by_name: 'Ana', cover_url: `${BG}/m27205-b.jpg` },
	{ id: 12, name: 'Comfort shows', kind: 'personal', shared: true, sort: 2, cover_kind: 'show', cover_tmdb_id: '800004', cover_ref: '', owner_id: 2, owner_display_name: 'Ana', owner_avatar_url: '', items_count: 5, updated_at: '2026-12-18T10:00:00Z', by_name: 'Ana', cover_url: `${BG}/s48830-b0.jpg` }
];

// Maya's own lists, shared with Ana and Ben. They stand on the preview page.
const mayaLists = [
	{ id: 1, name: 'Watchlist', kind: 'watchlist', shared: false, sort: 0, cover_kind: '', cover_tmdb_id: '', cover_ref: '', owner_id: 0, owner_display_name: '', owner_avatar_url: '', items_count: 14, updated_at: '2026-12-27T10:00:00Z', by_name: 'Maya' },
	{ id: 3, name: 'Weekend picks', kind: 'personal', shared: true, sort: 1, cover_kind: 'movie', cover_tmdb_id: '900016', cover_ref: '', owner_id: 0, owner_display_name: '', owner_avatar_url: '', items_count: 6, updated_at: '2026-12-22T10:00:00Z', by_name: 'Maya', cover_url: `${BG}/m438631-b.jpg` }
];

const allLists = { lists: [...mayaLists, ...anaLists] };

// Ana's profile as Maya sees it. All parts are open, and the totals carry her
// level: 95 episodes and 42 films are 179 points, level 5 at 92 percent.
const anaProfile = {
	id: 2,
	name: 'Ana',
	avatar: null,
	cover: `${BG}/m27205-b.jpg`,
	favourites: [
		{ kind: 'show', tmdb_id: '800004', ref: 'tmdb:800004', title_id: 12, name: 'Only Murders in the Building', year: 2021, poster: `${IMG}/s48830-p.jpg`, on_server: true },
		{ kind: 'show', tmdb_id: '800003', ref: 'tmdb:800003', title_id: 11, name: 'Chernobyl', year: 2019, poster: `${IMG}/s87108-p.jpg`, on_server: true },
		{ kind: 'show', tmdb_id: '800007', ref: 'tmdb:800007', name: 'Andor', year: 2022, poster: `${IMG}/s83867-p.jpg`, on_server: false },
		{ kind: 'movie', tmdb_id: '900009', ref: 'tmdb:900009', title_id: 8, name: 'Inception', year: 2010, poster: `${IMG}/m27205-p.jpg`, on_server: true },
		{ kind: 'movie', tmdb_id: '900005', ref: 'tmdb:900005', title_id: 7, name: 'The Matrix', year: 1999, poster: `${IMG}/m603-p.jpg`, on_server: true },
		{ kind: 'movie', tmdb_id: '970002', ref: 'tmdb:970002', title_id: 16, name: 'The Shawshank Redemption', year: 1994, poster: `${IMG}/m278-p.jpg`, on_server: true }
	],
	shared_lists: true,
	totals: { episodes: 95, movies: 42, shows: 4, minutes: 8400 },
	level: { level: 5, percent: 92, rank: 'curious' },
	days: ['2026-12-27', '2026-12-26', '2026-12-24', '2026-12-22', '2026-12-21', '2026-12-19', '2026-12-17', '2026-12-15', '2026-12-13', '2026-12-10', '2026-12-08', '2026-12-05'],
	scores: [
		{ kind: 'movie', tmdb_id: '900009', name: 'Inception', season: 0, score: 9 },
		{ kind: 'show', tmdb_id: '800003', name: 'Chernobyl', season: 0, score: 10 },
		{ kind: 'movie', tmdb_id: '900005', name: 'The Matrix', season: 0, score: 8 },
		{ kind: 'show', tmdb_id: '800004', name: 'Only Murders in the Building', season: 2, score: 7 },
		{ kind: 'movie', tmdb_id: '970002', name: 'The Shawshank Redemption', season: 0, score: 9 }
	]
};

// Maya's own profile as others see it: the defaults share favourites and lists,
// so totals, days, scores and the level are absent.
const mayaAsOthers = {
	id: 1,
	name: 'Maya',
	avatar: null,
	cover: `${BG}/s95396-b.jpg`,
	favourites: favouritesAnswer.favourites.map((f) => ({ kind: f.kind, tmdb_id: f.tmdb_id, ref: f.ref, title_id: f.title_id, name: f.name, year: f.year, poster: f.poster, on_server: f.on_server })),
	shared_lists: true
};

// A person who shares nothing and has no shown name. The page heads them
// with the noName words and says that nothing else is shared.
const quietProfile = {
	id: 4,
	name: '',
	avatar: null,
	cover: null
};

// The Kid's settings, as phase 013/008 draws them: no cover saved, and the
// cover choices keep the Kid limit.
const kidSettings = {
	favourites: true,
	shared_lists: true,
	totals: false,
	activity: false,
	scores: false,
	cover: null,
	cover_url: `${BG}/s119051-b.jpg`,
	cover_choices: [
		{ kind: 'show', tmdb_id: '800002', name: 'Wednesday', backdrop: `${BG}/s119051-b.jpg` },
		{ kind: 'movie', tmdb_id: '900015', name: 'Spirited Away', backdrop: `${BG}/m129-b.jpg` },
		{ kind: 'movie', tmdb_id: '900021', name: 'Toy Story', backdrop: `${BG}/m862-b.jpg` }
	]
};

// The list page of a list Ana shared with Maya. The owner name links to her
// profile. The eight items agree with the count the hero shows, and Inception
// stands on it because its backdrop is the cover of the list.
const anaListAnswer = {
	list: anaLists[0],
	items: [
		{ kind: 'movie', tmdb_id: '900009', name: 'Inception', year: 2010, poster: `${IMG}/m27205-p.jpg` },
		{ kind: 'movie', tmdb_id: '900005', name: 'The Matrix', year: 1999, poster: `${IMG}/m603-p.jpg` },
		{ kind: 'movie', tmdb_id: '900002', name: 'Interstellar', year: 2014, poster: `${IMG}/m157336-p.jpg` },
		{ kind: 'movie', tmdb_id: '900016', name: 'Dune', year: 2021, poster: `${IMG}/m438631-p.jpg` },
		{ kind: 'movie', tmdb_id: '900011', name: 'Blade Runner 2049', year: 2017, poster: `${IMG}/m335984-p.jpg` },
		{ kind: 'movie', tmdb_id: '970001', name: 'The Godfather', year: 1972, poster: `${IMG}/m238-p.jpg` },
		{ kind: 'movie', tmdb_id: '900012', name: 'Parasite', year: 2019, poster: `${IMG}/m496243-p.jpg` },
		{ kind: 'movie', tmdb_id: '900003', name: 'Pulp Fiction', year: 1994, poster: `${IMG}/m680-p.jpg` }
	]
};

// The badge table of the plan: family, then its goals in rising order.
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

// The answer badges: every goal of every family with its count, in table
// order. A family left out of the counts is left out of the answer.
function badgesOf(counts, skip = []) {
	const out = [];
	for (const [family, goals] of badgeTable) {
		if (skip.includes(family)) continue;
		const current = counts[family] ?? 0;
		for (const goal of goals) out.push({ id: `${family}.${goal}`, family, goal, current, earned: current >= goal });
	}
	return out;
}

const earnedOf = (badges) => badges.filter((b) => b.earned).length;

// Maya's counts agree with her totals and her lists: 184 episodes, 186 films,
// 8 shows started, 2 finished, 12 rewatches, 14 scores, 1 own list without the
// Watchlist, 21 favourites, 448 hours (26,880 minutes) and 14 months with a play.
// Points are 184 + 2 * 186 = 556: level 8, 48 percent of the way to level 9.
const mayaCounts = { episodes: 184, movies: 186, started: 8, finished: 2, again: 12, scores: 14, lists: 1, favourites: 21, hours: 448, months: 14 };
const mayaBadges = badgesOf(mayaCounts);
const mayaLevel = { level: 8, next: 9, points: 556, percent: 48, rank: 'regular', earned: earnedOf(mayaBadges), total: 60, partial: false, badges: mayaBadges };

// The same answer with the scores source unread: that family is left out, the
// earned count drops to what could be counted, and partial is set.
const partialBadges = badgesOf(mayaCounts, ['scores']);
const partialLevel = { level: 8, next: 9, points: 556, percent: 48, rank: 'regular', earned: earnedOf(partialBadges), total: 60, partial: true, badges: partialBadges };

// The Kid is the same signed-in person phases 013/003, 013/006 and 013/008
// draw: Maya with the TV-14 limit and the member role. The counts keep that
// limit, so they agree with those phases: 16 episodes of Wednesday, 42 films,
// 2 rewatches, 3 favourites and 75 hours (4,500 minutes). Wednesday stands in
// My TV shows as waiting, not finished, so no show is finished. No scores, no
// own list and one month with a play are assumed, no phase names them.
// Points are 16 + 2 * 42 = 100: level 4, 98 percent of the way to level 5.
const kidCounts = { episodes: 16, movies: 42, started: 1, finished: 0, again: 2, scores: 0, lists: 0, favourites: 3, hours: 75, months: 1 };
const kidBadges = badgesOf(kidCounts);
const kidLevel = { level: 4, next: 5, points: 100, percent: 98, rank: 'curious', earned: earnedOf(kidBadges), total: 60, partial: false, badges: kidBadges };

// Sam is a made-up member who just joined: no plays, so level 1 at 0 percent
// and no badge yet.
const samCounts = { episodes: 0, movies: 0, started: 0, finished: 0, again: 0, scores: 0, lists: 0, favourites: 0, hours: 0, months: 0 };
const samBadges = badgesOf(samCounts);
const samLevel = { level: 1, next: 2, points: 0, percent: 0, rank: 'opening', earned: 0, total: 60, partial: false, badges: samBadges };

const base = {
	'GET /api/v1/my/profile': profileAnswer,
	'GET /api/v1/my/profile-totals': totals,
	'GET /api/v1/my/ratings/still?limit=1': stillAnswer,
	'GET /api/v1/downloads/view?limit=100&rest=0': downloadsAnswer,
	'GET /api/v1/my/favourites': favouritesAnswer,
	'GET /api/v1/my/shows': showsAnswer,
	'GET /api/v1/my/profile-settings': settingsAnswer,
	'GET /api/v1/my/lists': allLists,
	'GET /api/v1/my/lists/people': peopleAnswer,
	'GET /api/v1/my/level': mayaLevel
};

// Holds an answer back so the loading marks stay in the picture.
const slow = (answer, ms = 8000) => async () => {
	await new Promise((r) => setTimeout(r, ms));
	return answer;
};

// Scrolls a selector so its top stands below the frame top bar, then nudges
// up so the bar that hides on the way down comes back.
const scrollTo = async (page, selector, offset = 76) => {
	await page.evaluate(
		({ selector, offset }) => {
			const el = document.querySelector(selector);
			if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - offset);
		},
		{ selector, offset }
	);
	await page.waitForTimeout(300);
	await page.evaluate(() => window.scrollBy(0, -40));
	await page.waitForTimeout(500);
};

// Opens All badges and keeps the button in view above the families.
const openAllBadges = async (page) => {
	const button = page.getByRole('button', { name: 'All badges' });
	await button.click();
	await page.waitForTimeout(300);
	await button.evaluate((el) => el.scrollIntoView({ block: 'start' }));
	await page.waitForTimeout(300);
	await page.evaluate(() => window.scrollBy(0, -40));
	await page.waitForTimeout(500);
};

// The level line of another person stands in the totals block, below the fold.
const showLevelLine = async (page) => {
	await scrollTo(page, 'section.totals');
};

export default () => ({
	card: {
		path: '/profile',
		answers: base
	},
	badges: {
		path: '/profile/badges',
		answers: base
	},
	badgesall: {
		path: '/profile/badges',
		answers: base,
		steps: openAllBadges
	},
	other: {
		path: '/profile/2',
		answers: {
			...base,
			'GET /api/v1/users/2/profile': anaProfile
		},
		steps: showLevelLine
	},
	loading: {
		path: '/profile',
		loading: true,
		answers: {
			...base,
			'GET /api/v1/my/level': slow(mayaLevel)
		}
	},
	failed: {
		path: '/profile/badges',
		answers: {
			...base,
			'GET /api/v1/my/level': { status: 500, json: { error: 'no' } }
		}
	},
	level1: {
		path: '/profile/badges',
		answers: {
			...base,
			'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), name: 'Sam', role: 'member', perms: ['ask'] }),
			'GET /api/v1/my/profile': { ...profileAnswer, display_name: 'Sam', username: 'demo.member' },
			'GET /api/v1/my/level': samLevel
		}
	},
	kid: {
		path: '/profile/badges',
		answers: {
			...base,
			'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), max_rating: 'TV-14', role: 'member', perms: ['ask'] }),
			'GET /api/v1/my/level': kidLevel
		}
	},
	partial: {
		path: '/profile/badges',
		answers: {
			...base,
			'GET /api/v1/my/level': partialLevel
		}
	}
});
