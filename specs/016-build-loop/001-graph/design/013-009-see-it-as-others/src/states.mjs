// States of the other-person profile and the preview (phase 013/009).
// Builds on phases 013/003, 013/005, 013/006 and 013/008. The clock stands at 28 December 2026, 12:00 UTC.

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

// Ana's profile as Maya sees it. All parts are open.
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
// so totals, days and scores are absent.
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

const base = {
	'GET /api/v1/my/profile': profileAnswer,
	'GET /api/v1/my/profile-totals': totals,
	'GET /api/v1/my/ratings/still?limit=1': stillAnswer,
	'GET /api/v1/downloads/view?limit=100&rest=0': downloadsAnswer,
	'GET /api/v1/my/favourites': favouritesAnswer,
	'GET /api/v1/my/shows': showsAnswer,
	'GET /api/v1/my/profile-settings': settingsAnswer,
	'GET /api/v1/my/lists': allLists,
	'GET /api/v1/my/lists/people': peopleAnswer
};

// Holds an answer back so the loading marks stay in the picture.
const slow = (answer, ms = 8000) => async () => {
	await new Promise((r) => setTimeout(r, ms));
	return answer;
};

// Scrolls the phone page down to the preview button below the form.
const showPreviewButton = async (page, view) => {
	if (!view.phone) return;
	await page.getByRole('link', { name: 'See it as others do' }).scrollIntoViewIfNeeded();
	await page.waitForTimeout(300);
};

export default () => ({
	other: {
		path: '/profile/2',
		answers: {
			...base,
			'GET /api/v1/users/2/profile': anaProfile
		}
	},
	preview: {
		path: '/profile/1',
		answers: {
			...base,
			'GET /api/v1/users/1/profile': mayaAsOthers
		}
	},
	notfound: {
		path: '/profile/999',
		answers: {
			...base,
			'GET /api/v1/users/999/profile': { status: 404, json: { error: 'not found' } }
		}
	},
	loading: {
		path: '/profile/2',
		loading: true,
		answers: {
			...base,
			'GET /api/v1/users/2/profile': slow(anaProfile)
		}
	},
	error: {
		path: '/profile/2',
		answers: {
			...base,
			'GET /api/v1/users/2/profile': { status: 500, json: { error: 'no' } }
		}
	},
	nothing: {
		path: '/profile/4',
		answers: {
			...base,
			'GET /api/v1/users/4/profile': quietProfile
		}
	},
	edit: {
		path: '/profile/edit',
		answers: base,
		steps: showPreviewButton
	},
	kid: {
		path: '/profile/edit',
		answers: {
			...base,
			'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), max_rating: 'TV-14', role: 'member', perms: ['ask'] }),
			'GET /api/v1/my/profile-settings': kidSettings
		}
	},
	profile: {
		path: '/profile',
		answers: base
	},
	listowner: {
		path: '/lists/11',
		answers: {
			...base,
			'GET /api/v1/my/lists/11': anaListAnswer
		}
	}
});
