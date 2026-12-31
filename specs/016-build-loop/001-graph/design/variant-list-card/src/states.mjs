// The states of the Lists page mockup (phase 009/011, watchlist and lists).
// One made-up data set feeds every picture, so the same title, count and date
// read the same everywhere. The clock of the tool stands at 28 December 2026, 12:00 UTC.
// Titles, years, runtimes, ratings and air dates come from the demo server's own catalog.

// A loading answer never lands, so the picture is taken while the read is still open.
// An answer that landed late would reach a page that is already closed; such a
// rejection carries no fault and is dropped here.
process.on('unhandledRejection', () => {});
const never = () => new Promise(() => {});

let seq = 0;
const base = (kind, tmdb, over) => ({
	id: ++seq,
	kind,
	tmdb_id: tmdb,
	ref: `tmdb:${tmdb}`,
	title_id: null,
	position: 0,
	seen_episodes: 0,
	aired_episodes: 0,
	watched: false,
	next_episode: null,
	last_watched_at: null,
	server_state: 'not_on_server',
	runtime_minutes: 0,
	release_date: '',
	in_cinemas: false,
	aired_seasons: 0,
	...over
});
const ep = (season, episode, name, air_date) => ({ season, episode, name, air_date });

// The own Watchlist of demo.owner. No watched title is on it.
// Shows: seen and aired episodes agree with the catalog; the next episode is the first unseen one.
const watchShows = [
	base('show', '800001', { position: 1, title_id: 5, seen_episodes: 12, aired_episodes: 19, next_episode: ep(2, 4, "Woe's Hollow", '2025-02-07'), last_watched_at: '2026-12-26', server_state: 'on_server', aired_seasons: 2, runtime_minutes: 57 }),
	base('show', '800004', { position: 2, title_id: 12, seen_episodes: 40, aired_episodes: 55, next_episode: ep(5, 1, 'Nail in the Coffin', '2025-09-09'), last_watched_at: '2026-12-20', server_state: 'on_server', aired_seasons: 6, runtime_minutes: 33 }),
	base('show', '800008', { position: 3, seen_episodes: 9, aired_episodes: 16, next_episode: ep(2, 1, 'Future Days', '2025-04-13'), last_watched_at: '2026-12-10', aired_seasons: 2, runtime_minutes: 85 }),
	base('show', '800003', { position: 4, title_id: 11, seen_episodes: 2, aired_episodes: 5, next_episode: ep(1, 3, 'Open Wide, O Earth', '2019-05-20'), last_watched_at: '2026-11-15', server_state: 'on_server', aired_seasons: 1, runtime_minutes: 65 }),
	base('show', '800006', { position: 5, seen_episodes: 10, aired_episodes: 26, next_episode: ep(2, 1, 'Anfänge und Enden', '2019-06-21'), last_watched_at: '2026-10-02', aired_seasons: 3, runtime_minutes: 52 }),
	base('show', '800007', { position: 6, seen_episodes: 20, aired_episodes: 24, next_episode: ep(2, 9, 'Welcome to the Rebellion', '2025-05-06'), last_watched_at: '2026-09-18', aired_seasons: 2, runtime_minutes: 39 }),
	base('show', '800041', { position: 7, title_id: 22, aired_episodes: 22, next_episode: ep(1, 1, 'Red Light, Green Light', '2021-09-17'), server_state: 'on_server', aired_seasons: 3, runtime_minutes: 60 }),
	base('show', '800002', { position: 8, title_id: 6, aired_episodes: 16, next_episode: ep(1, 1, "Chapter I: Wednesday's Child Is Full of Woe", '2022-11-23'), server_state: 'on_server', aired_seasons: 2, runtime_minutes: 59 })
];

// Movies: release_date is the theaters date of the catalog; runtime_minutes its running time.
const watchMovies = [
	base('movie', '900026', { position: 9, server_state: 'not_out_yet', in_cinemas: true, release_date: '2026-12-15' }),
	base('movie', '900016', { position: 10, title_id: 2, server_state: 'on_server', release_date: '2021-10-22', runtime_minutes: 155 }),
	base('movie', '900012', { position: 11, title_id: 9, server_state: 'on_server', release_date: '2019-10-11', runtime_minutes: 133 }),
	base('movie', '900004', { position: 12, release_date: '2016-11-11', runtime_minutes: 116 }),
	base('movie', '900017', { position: 13, release_date: '2015-05-15', runtime_minutes: 121 }),
	base('movie', '900009', { position: 14, title_id: 8, server_state: 'on_server', release_date: '2010-07-16', runtime_minutes: 148 }),
	base('movie', '900001', { position: 15, release_date: '2008-07-18', runtime_minutes: 152 }),
	base('movie', '900015', { position: 16, title_id: 10, server_state: 'on_server', release_date: '2002-09-20', runtime_minutes: 125 }),
	base('movie', '900005', { position: 17, title_id: 7, server_state: 'on_server', release_date: '1999-03-31', runtime_minutes: 136 }),
	base('movie', '900021', { position: 18, title_id: 3, server_state: 'on_server', release_date: '1995-11-22', runtime_minutes: 81 })
];

const watchAll = [...watchShows, ...watchMovies];

// Rainy Sundays, the featured list: 4 of its 9 titles are watched.
// Watched dates agree with the Watchlist: a watched title is never on the Watchlist.
const rainyItems = [
	base('show', '800004', { position: 1, title_id: 12, seen_episodes: 40, aired_episodes: 55, next_episode: ep(5, 1, 'Nail in the Coffin', '2025-09-09'), server_state: 'on_server', aired_seasons: 6, runtime_minutes: 33 }),
	base('movie', '900002', { position: 2, title_id: 1, watched: true, last_watched_at: '2026-12-20', server_state: 'on_server', release_date: '2014-11-04', runtime_minutes: 169 }),
	base('movie', '900016', { position: 3, title_id: 2, server_state: 'on_server', release_date: '2021-10-22', runtime_minutes: 155 }),
	base('movie', '900004', { position: 4, release_date: '2016-11-11', runtime_minutes: 116 }),
	base('show', '800008', { position: 5, seen_episodes: 9, aired_episodes: 16, next_episode: ep(2, 1, 'Future Days', '2025-04-13'), aired_seasons: 2, runtime_minutes: 85 }),
	base('movie', '900012', { position: 6, title_id: 9, server_state: 'on_server', release_date: '2019-10-11', runtime_minutes: 133 }),
	base('movie', '900003', { position: 7, watched: true, last_watched_at: '2026-11-15', release_date: '1994-10-14', runtime_minutes: 154 }),
	base('show', '870001', { position: 8, title_id: 18, watched: true, seen_episodes: 16, aired_episodes: 16, last_watched_at: '2026-12-27', server_state: 'on_server', aired_seasons: 3, runtime_minutes: 27 }),
	base('movie', '970001', { position: 9, title_id: 15, watched: true, last_watched_at: '2026-03-08', server_state: 'on_server', release_date: '1972-03-24', runtime_minutes: 175 })
];

const count = (items, state) => items.filter((it) => it.server_state === state).length;

function watchlistList(items, over = {}) {
	return {
		id: 1,
		name: '',
		kind: 'watchlist',
		shared: false,
		sort: 0,
		cover_kind: 'show',
		cover_tmdb_id: '800001',
		cover_ref: 'tmdb:800001',
		owner_id: 0,
		owner_display_name: 'demo.owner',
		owner_avatar_url: '',
		items_count: items.length,
		next_episode: null,
		server_state: 'not_on_server',
		history_off: false,
		server_count: count(items, 'on_server'),
		not_out_count: count(items, 'not_out_yet'),
		missing_count: items.filter((it) => !it.watched && it.server_state === 'not_on_server').length,
		updated_at: '2026-12-27T09:00:00Z',
		first_item: { kind: 'show', tmdb_id: '800001' },
		...over
	};
}

const rainyList = {
	id: 2,
	name: 'Rainy Sundays',
	kind: 'personal',
	shared: true,
	sort: 1,
	cover_kind: 'movie',
	cover_tmdb_id: '900016',
	cover_ref: 'tmdb:900016',
	owner_id: 0,
	owner_display_name: 'demo.owner',
	owner_avatar_url: '',
	watched: 4,
	total: 9,
	items_count: 9,
	next_episode: null,
	server_state: 'not_on_server',
	history_off: false,
	server_count: 6,
	not_out_count: 0,
	missing_count: 2,
	updated_at: '2026-12-27T18:30:00Z',
	first_item: { kind: 'movie', tmdb_id: '900016' }
};

const favouriteList = {
	id: 3,
	name: 'Favourite series',
	kind: 'personal',
	shared: false,
	sort: 2,
	cover_kind: 'show',
	cover_tmdb_id: '800001',
	cover_ref: 'tmdb:800001',
	owner_id: 0,
	owner_display_name: 'demo.owner',
	owner_avatar_url: '',
	watched: 9,
	total: 14,
	items_count: 14,
	next_episode: null,
	server_state: 'on_server',
	history_off: false,
	server_count: 11,
	not_out_count: 0,
	missing_count: 1,
	updated_at: '2026-12-10T12:00:00Z',
	first_item: { kind: 'show', tmdb_id: '800001' }
};

const scifiList = {
	id: 4,
	name: 'Sci-fi night',
	kind: 'personal',
	shared: true,
	sort: 3,
	cover_kind: 'movie',
	cover_tmdb_id: '900002',
	cover_ref: 'tmdb:900002',
	owner_id: 0,
	owner_display_name: 'demo.owner',
	owner_avatar_url: '',
	watched: 5,
	total: 11,
	items_count: 11,
	next_episode: null,
	server_state: 'on_server',
	history_off: false,
	server_count: 8,
	not_out_count: 0,
	missing_count: 2,
	updated_at: '2026-11-30T12:00:00Z',
	first_item: { kind: 'movie', tmdb_id: '900002' }
};

// A Watchlist demo.member shares with demo.owner: a side card and a tile, never featured.
const sharedWatchlist = {
	id: 5,
	name: '',
	kind: 'watchlist',
	shared: true,
	sort: 4,
	cover_kind: 'show',
	cover_tmdb_id: '800002',
	cover_ref: 'tmdb:800002',
	owner_id: 2,
	owner_display_name: 'demo.member',
	owner_avatar_url: '',
	items_count: 6,
	next_episode: null,
	server_state: 'not_on_server',
	history_off: false,
	server_count: 4,
	not_out_count: 0,
	missing_count: 2,
	updated_at: '2026-12-15T12:00:00Z',
	first_item: { kind: 'show', tmdb_id: '800002' }
};

// Items of the side lists, so the stack and collage forms draw real posters.
const favouriteItems = [
	base('show', '800001', { position: 1, title_id: 5, seen_episodes: 12, aired_episodes: 19, server_state: 'on_server', aired_seasons: 2, runtime_minutes: 57 }),
	base('show', '800004', { position: 2, title_id: 12, seen_episodes: 40, aired_episodes: 55, server_state: 'on_server', aired_seasons: 6, runtime_minutes: 33 }),
	base('show', '800003', { position: 3, title_id: 11, seen_episodes: 2, aired_episodes: 5, server_state: 'on_server', aired_seasons: 1, runtime_minutes: 65 }),
	base('show', '800006', { position: 4, seen_episodes: 10, aired_episodes: 26, aired_seasons: 3, runtime_minutes: 52 })
];

const scifiItems = [
	base('movie', '900002', { position: 1, title_id: 1, watched: true, last_watched_at: '2026-12-20', server_state: 'on_server', release_date: '2014-11-04', runtime_minutes: 169 }),
	base('movie', '900016', { position: 2, title_id: 2, server_state: 'on_server', release_date: '2021-10-22', runtime_minutes: 155 }),
	base('movie', '900012', { position: 3, title_id: 9, server_state: 'on_server', release_date: '2019-10-11', runtime_minutes: 133 }),
	base('movie', '900004', { position: 4, release_date: '2016-11-11', runtime_minutes: 116 })
];

const sharedWatchItems = [
	base('show', '800002', { position: 1, title_id: 6, aired_episodes: 16, server_state: 'on_server', aired_seasons: 2, runtime_minutes: 59 }),
	base('show', '800007', { position: 2, seen_episodes: 20, aired_episodes: 24, aired_seasons: 2, runtime_minutes: 39 }),
	base('show', '800041', { position: 3, title_id: 22, aired_episodes: 22, server_state: 'on_server', aired_seasons: 3, runtime_minutes: 60 }),
	base('show', '800008', { position: 4, seen_episodes: 9, aired_episodes: 16, aired_seasons: 2, runtime_minutes: 85 })
];

// The lists answer and the detail reads of the main states.
function mainAnswers(watchItems = watchAll, watchOver = {}) {
	const wl = watchlistList(watchItems, watchOver);
	return {
		'GET /api/v1/my/lists': { lists: [wl, rainyList, favouriteList, scifiList, sharedWatchlist] },
		'GET /api/v1/my/lists/1': { list: wl, items: watchItems },
		'GET /api/v1/my/lists/2': { list: rainyList, items: rainyItems },
		'GET /api/v1/my/lists/3': { list: favouriteList, items: favouriteItems },
		'GET /api/v1/my/lists/4': { list: scifiList, items: scifiItems },
		'GET /api/v1/my/lists/5': { list: sharedWatchlist, items: sharedWatchItems }
	};
}

// The Kid account: demo.member with a PG limit, ask-only. No shared list reaches them,
// and only titles with a G or PG rating are on their lists. No show rating is known
// in the catalog, so their Watchlist holds movies only.
const kidWatchItems = [
	base('movie', '900022', { position: 1, title_id: 4, server_state: 'on_server', release_date: '1999-11-24', runtime_minutes: 92 }),
	base('movie', '900024', { position: 2, release_date: '2010-06-18', runtime_minutes: 103 }),
	base('movie', '900015', { position: 3, title_id: 10, server_state: 'on_server', release_date: '2002-09-20', runtime_minutes: 125 })
];

const kidMovieNightItems = [
	base('movie', '900021', { position: 1, title_id: 3, watched: true, last_watched_at: '2026-12-20', server_state: 'on_server', release_date: '1995-11-22', runtime_minutes: 81 }),
	base('movie', '900022', { position: 2, title_id: 4, server_state: 'on_server', release_date: '1999-11-24', runtime_minutes: 92 }),
	base('movie', '900015', { position: 3, title_id: 10, server_state: 'on_server', release_date: '2002-09-20', runtime_minutes: 125 }),
	base('movie', '900024', { position: 4, release_date: '2010-06-18', runtime_minutes: 103 })
];

const kidWatchlist = watchlistList(kidWatchItems, { cover_kind: 'movie', cover_tmdb_id: '900022', cover_ref: 'tmdb:900022', first_item: { kind: 'movie', tmdb_id: '900022' }, updated_at: '2026-12-26T10:00:00Z' });

const kidMovieNight = {
	...rainyList,
	id: 2,
	name: 'Movie night',
	shared: false,
	cover_tmdb_id: '900021',
	cover_ref: 'tmdb:900021',
	watched: 1,
	total: 4,
	items_count: 4,
	server_count: 3,
	missing_count: 1,
	updated_at: '2026-12-26T11:00:00Z',
	first_item: { kind: 'movie', tmdb_id: '900021' }
};

const kidCartoons = {
	...favouriteList,
	id: 3,
	name: 'Cartoons',
	cover_kind: 'movie',
	cover_tmdb_id: '900022',
	cover_ref: 'tmdb:900022',
	watched: 1,
	total: 2,
	items_count: 2,
	server_count: 1,
	missing_count: 1,
	updated_at: '2026-12-20T12:00:00Z',
	first_item: { kind: 'movie', tmdb_id: '900022' }
};

const kidAnswers = {
	'GET /api/v1/auth/me': async ({ real }) => {
		const me = await real();
		return { ...me, id: 2, name: 'demo.member', max_rating: 'PG', role: 'member', perms: ['ask'] };
	},
	'GET /api/v1/my/lists': { lists: [kidWatchlist, kidMovieNight, kidCartoons] },
	'GET /api/v1/my/lists/1': { list: kidWatchlist, items: kidWatchItems },
	'GET /api/v1/my/lists/2': { list: kidMovieNight, items: kidMovieNightItems }
};

const coversMe = async ({ real }) => {
	const me = await real();
	return { ...me, views: { ...(me.views ?? {}), 'lists.view': 'covers' } };
};

export default {
	// The present card, alone, three lists with different shapes.
	'part-now': {
		path: '/variant-part?v=now',
		answers: mainAnswers(),
		crop: '[data-part]'
	},
	// Variant A: poster stack.
	'part-A': {
		path: '/variant-part?v=A',
		answers: mainAnswers(),
		crop: '[data-part]'
	},
	// Variant B: backdrop banner.
	'part-B': {
		path: '/variant-part?v=B',
		answers: mainAnswers(),
		crop: '[data-part]'
	},
	// Variant C: icon row.
	'part-C': {
		path: '/variant-part?v=C',
		answers: mainAnswers(),
		crop: '[data-part]'
	},
	// Variant D: ring card.
	'part-D': {
		path: '/variant-part?v=D',
		answers: mainAnswers(),
		crop: '[data-part]'
	},
	// Variant E: collage tile.
	'part-E': {
		path: '/variant-part?v=E',
		answers: mainAnswers(),
		crop: '[data-part]'
	},
	// The real Lists page with variant A in the side cards, scrolled to the personal lists.
	'page-A': {
		path: '/lists?variant=A',
		answers: mainAnswers(),
		steps: async (page) => {
			await page.evaluate(() => document.querySelector('#personal')?.scrollIntoView({ block: 'start' }));
		}
	},
	// The real Lists page with variant B.
	'page-B': {
		path: '/lists?variant=B',
		answers: mainAnswers(),
		steps: async (page) => {
			await page.evaluate(() => document.querySelector('#personal')?.scrollIntoView({ block: 'start' }));
		}
	},
	// The real Lists page with variant C.
	'page-C': {
		path: '/lists?variant=C',
		answers: mainAnswers(),
		steps: async (page) => {
			await page.evaluate(() => document.querySelector('#personal')?.scrollIntoView({ block: 'start' }));
		}
	},
	// The real Lists page with variant D.
	'page-D': {
		path: '/lists?variant=D',
		answers: mainAnswers(),
		steps: async (page) => {
			await page.evaluate(() => document.querySelector('#personal')?.scrollIntoView({ block: 'start' }));
		}
	},
	// The real Lists page with variant E.
	'page-E': {
		path: '/lists?variant=E',
		answers: mainAnswers(),
		steps: async (page) => {
			await page.evaluate(() => document.querySelector('#personal')?.scrollIntoView({ block: 'start' }));
		}
	}
};
