// The states of the watch tab and movies mockup.
// One source for every picture: SHOWS and WATCHED are the dropped and
// rewatched mockup's own data, the lists come from the lists mockup of this
// clone, and WATCHLIST_ITEMS holds the six Watchlist movies, so every count,
// name and date agrees across the pictures. Posters and backdrops are the demo
// server's own pictures, addressed without a scheme so the Poster part draws
// them over plain http. The tool fixes the clock at noon UTC.

export default (run) => {
	const api = new URL(run.url);
	const pic = (f) => `//${api.hostname}:${Number(api.port) + 1}/images/w500/${f}`;
	const wide = (f) => `//${api.hostname}:${Number(api.port) + 1}/images/w1280/${f}`;

	// The eight shows in progress, newest last watched first. Same data as the
	// dropped and rewatched mockup, so the pictures tell one story.
	const SHOWS = [
		{
			title_id: 12,
			tmdb_id: '800004',
			name: 'Only Murders in the Building',
			year: 2021,
			poster: pic('s48830-p.jpg'),
			backdrop: wide('s48830-b0.jpg'),
			logo: null,
			genres: ['Comedy', 'Crime', 'Mystery'],
			single_season: false,
			next: { item_id: 102, season: 6, episode: 4, tmdb_season: 6, tmdb_episode: 4, name: 'Doubles', air_date: '2026-12-15T01:00:00Z', state: 'wanted', keep_up_to_date: true },
			left: 2,
			watched: 53,
			total: 55,
			last_watched_at: '2026-12-27T20:30:00Z'
		},
		{
			title_id: 22,
			tmdb_id: '800041',
			name: 'Squid Game',
			year: 2021,
			poster: pic('s93405-p.jpg'),
			backdrop: null,
			logo: null,
			genres: ['Action & Adventure', 'Mystery', 'Drama'],
			single_season: false,
			next: { item_id: 742, season: 3, episode: 3, tmdb_season: 3, tmdb_episode: 3, name: "It's Not Your Fault", air_date: '2025-06-27T01:00:00Z', state: 'downloading', keep_up_to_date: true },
			left: 4,
			watched: 18,
			total: 22,
			last_watched_at: '2026-12-26T19:00:00Z'
		},
		{
			title_id: 19,
			tmdb_id: '870002',
			name: 'Below Deck',
			year: 2013,
			poster: pic('s2900-p.jpg'),
			backdrop: null,
			logo: null,
			genres: ['Drama', 'Travel'],
			single_season: false,
			next: { item_id: 401, season: 13, episode: 10, tmdb_season: 13, tmdb_episode: 10, name: 'Nauti Boys', air_date: '2026-12-14T01:00:00Z', state: 'wanted', keep_up_to_date: true },
			left: 3,
			watched: 195,
			total: 198,
			last_watched_at: '2026-12-24T21:00:00Z'
		},
		{
			title_id: 18,
			tmdb_id: '870001',
			name: "It's Florida, Man",
			year: 2024,
			poster: pic('s80035-p.jpg'),
			backdrop: null,
			logo: null,
			genres: ['Comedy'],
			single_season: false,
			next: { item_id: 175, season: 3, episode: 3, tmdb_season: 3, tmdb_episode: 3, name: 'Cobra', air_date: '2026-12-18T01:00:00Z', state: 'held', keep_up_to_date: true },
			left: 2,
			watched: 14,
			total: 16,
			last_watched_at: '2026-12-18T20:00:00Z'
		},
		{
			title_id: 21,
			tmdb_id: '870004',
			name: 'Home Town',
			year: 2017,
			poster: pic('s12135-p.jpg'),
			backdrop: null,
			logo: null,
			genres: ['DIY'],
			single_season: false,
			next: { item_id: 719, season: 11, episode: 1, tmdb_season: 11, tmdb_episode: 1, name: 'House Full of Memories', air_date: '2026-12-27T01:00:00Z', state: 'searching', keep_up_to_date: true },
			left: 1,
			watched: 144,
			total: 145,
			last_watched_at: '2026-12-15T20:00:00Z'
		},
		{
			title_id: 20,
			tmdb_id: '870003',
			name: 'Expedition Unknown',
			year: 2015,
			poster: pic('s612-p.jpg'),
			backdrop: null,
			logo: null,
			genres: ['Adventure', 'Mystery', 'History'],
			single_season: false,
			next: { item_id: 568, season: 17, episode: 7, tmdb_season: 17, tmdb_episode: 7, name: 'Chasing Civil War Gold', air_date: '2026-08-12T01:00:00Z', state: 'wanted', keep_up_to_date: true },
			left: 1,
			watched: 160,
			total: 161,
			last_watched_at: '2026-12-10T20:00:00Z'
		},
		{
			title_id: 13,
			tmdb_id: '800005',
			name: 'P-Valley',
			year: 2020,
			poster: pic('s19678-p.jpg'),
			backdrop: null,
			logo: null,
			genres: ['Drama', 'Crime'],
			single_season: false,
			next: { item_id: 127, season: 3, episode: 1, tmdb_season: 3, tmdb_episode: 1, name: 'Stack City', air_date: '2026-12-04T01:00:00Z', state: 'wanted', keep_up_to_date: true },
			left: 5,
			watched: 18,
			total: 23,
			last_watched_at: '2026-12-05T20:00:00Z'
		},
		{
			title_id: 23,
			tmdb_id: '800007',
			name: 'Andor',
			year: 2022,
			poster: pic('s83867-p.jpg'),
			backdrop: wide('s83867-b.jpg'),
			logo: null,
			genres: ['Drama', 'Action & Adventure'],
			single_season: false,
			next: { item_id: 801, season: 2, episode: 6, tmdb_season: 2, tmdb_episode: 6, name: 'What a Festive Evening', air_date: '2025-04-29T01:00:00Z', state: 'wanted', keep_up_to_date: true },
			left: 9,
			watched: 15,
			total: 24,
			last_watched_at: '2026-12-20T20:00:00Z'
		}
	];

	// The plays behind the list, one answer per show. Copied from the dropped
	// and rewatched mockup, so the dates agree with its pictures.
	const plays = (titleId, tmdb, rows) => ({
		kind: 'show',
		tmdb_id: tmdb,
		ref: '',
		title_id: titleId,
		in_library: true,
		hidden: false,
		plays: rows.map(([id, season, episode, at]) => ({ id, season, episode, watched_at: at }))
	});
	const WATCHED = {
		'GET /api/v1/my/watched/show/800004': plays(12, '800004', [
			[9101, 6, 1, '2026-12-09T20:00:00Z'],
			[9102, 6, 2, '2026-12-16T20:00:00Z'],
			[9103, 6, 3, '2026-12-27T20:30:00Z']
		]),
		'GET /api/v1/my/watched/show/800041': plays(22, '800041', [
			[9201, 3, 1, '2026-12-20T19:00:00Z'],
			[9202, 3, 2, '2026-12-26T19:00:00Z']
		]),
		'GET /api/v1/my/watched/show/870002': plays(19, '870002', [
			[9301, 13, 1, '2026-10-12T21:00:00Z'],
			[9302, 13, 2, '2026-10-19T21:00:00Z'],
			[9303, 13, 3, '2026-10-26T21:00:00Z'],
			[9304, 13, 4, '2026-11-02T21:00:00Z'],
			[9305, 13, 5, '2026-11-09T21:00:00Z'],
			[9306, 13, 6, '2026-11-16T21:00:00Z'],
			[9307, 13, 7, '2026-11-23T21:00:00Z'],
			[9308, 13, 8, '2026-11-30T21:00:00Z'],
			[9309, 13, 9, '2026-12-24T21:00:00Z']
		]),
		'GET /api/v1/my/watched/show/870001': plays(18, '870001', [
			[9401, 3, 1, '2026-12-12T20:00:00Z'],
			[9402, 3, 2, '2026-12-18T20:00:00Z']
		]),
		'GET /api/v1/my/watched/show/870004': plays(21, '870004', [
			[9501, 10, 9, '2026-12-08T20:00:00Z'],
			[9502, 10, 10, '2026-12-15T20:00:00Z']
		]),
		'GET /api/v1/my/watched/show/870003': plays(20, '870003', [
			[9601, 17, 1, '2026-07-20T20:00:00Z'],
			[9602, 17, 2, '2026-07-27T20:00:00Z'],
			[9603, 17, 3, '2026-08-03T20:00:00Z'],
			[9604, 17, 4, '2026-08-10T20:00:00Z'],
			[9605, 17, 5, '2026-08-17T20:00:00Z'],
			[9606, 17, 6, '2026-12-10T20:00:00Z']
		]),
		'GET /api/v1/my/watched/show/800005': plays(13, '800005', [
			[9701, 2, 8, '2026-11-28T20:00:00Z'],
			[9702, 2, 9, '2026-12-05T20:00:00Z']
		]),
		'GET /api/v1/my/watched/show/800007': plays(23, '800007', [
			[9801, 1, 1, '2026-11-02T20:00:00Z'],
			[9802, 1, 2, '2026-11-02T20:00:00Z'],
			[9803, 1, 3, '2026-11-03T20:00:00Z'],
			[9804, 1, 4, '2026-11-03T20:00:00Z'],
			[9805, 1, 5, '2026-11-04T20:00:00Z'],
			[9806, 1, 6, '2026-11-04T20:00:00Z'],
			[9807, 1, 7, '2026-11-05T20:00:00Z'],
			[9808, 1, 8, '2026-11-05T20:00:00Z'],
			[9809, 1, 9, '2026-11-06T20:00:00Z'],
			[9810, 1, 10, '2026-11-06T20:00:00Z'],
			[9811, 1, 11, '2026-11-07T20:00:00Z'],
			[9812, 1, 12, '2026-11-07T20:00:00Z'],
			[9813, 2, 1, '2026-12-19T20:00:00Z'],
			[9814, 2, 4, '2026-12-19T21:00:00Z'],
			[9815, 2, 5, '2026-12-20T20:00:00Z']
		])
	};

	const upNext = (shows, extra = {}) => ({ enabled: true, linked: true, days: 7, dropped: 0, shows, ...extra });

	// The lists, copied from the lists mockup of this clone. Rainy Sundays is
	// the owner's shared list; Late shows belongs to demo.member.
	const WATCHLIST = { id: 1, name: 'Watchlist', kind: 'watchlist', shared: false, owner_id: 0, items_count: 6, history_off: false };
	const RAINY = {
		id: 2,
		name: 'Rainy Sundays',
		kind: 'personal',
		shared: true,
		owner_id: 0,
		watched: 4,
		total: 9,
		items_count: 9,
		history_off: false,
		by_name: 'demo.owner',
		shared_with_names: ['demo.member'],
		updated_at: '2026-12-28T09:30:00Z'
	};
	const DOCUMENTARIES = { id: 3, name: 'Documentaries', kind: 'personal', shared: false, owner_id: 0, watched: 0, total: 0, items_count: 0, history_off: false, by_name: 'demo.owner' };
	const FILM_NIGHT = { id: 4, name: 'Film night', kind: 'personal', shared: false, owner_id: 0, watched: 1, total: 4, items_count: 4, history_off: false, by_name: 'demo.owner' };
	const LATE_SHOWS = { id: 5, name: 'Late shows', kind: 'personal', shared: true, owner_id: 7, owner_display_name: 'demo.member', watched: 2, total: 5, items_count: 5, history_off: false, by_name: 'demo.member' };
	const LISTS = { lists: [WATCHLIST, RAINY, DOCUMENTARIES, FILM_NIGHT, LATE_SHOWS] };

	const item = (id, kind, tmdb, titleId, position, seen, aired, watched, last, extra = {}) => ({
		id,
		kind,
		tmdb_id: tmdb,
		ref: '',
		title_id: titleId,
		position,
		seen_episodes: seen,
		aired_episodes: aired,
		watched,
		...(last ? { last_watched_at: last } : {}),
		...extra
	});

	// The items of Rainy Sundays, copied from the lists mockup.
	const RAINY_ITEMS = [
		item(201, 'show', '800004', 12, 1, 53, 55, false, '2026-12-27T20:30:00Z'),
		item(202, 'show', '800001', null, 2, 19, 19, true, '2026-12-21T20:00:00Z'),
		item(203, 'movie', '900002', null, 3, 0, 1, false),
		item(204, 'show', '800002', null, 4, 16, 16, true, '2026-12-10T20:00:00Z'),
		item(205, 'show', '800006', null, 5, 3, 26, false),
		item(206, 'movie', '900003', null, 6, 1, 1, true, '2026-12-13T20:00:00Z'),
		item(207, 'movie', '900021', null, 7, 0, 1, false),
		item(208, 'show', '800003', 11, 8, 5, 5, true, '2026-12-28T09:00:00Z'),
		item(209, 'movie', '900015', null, 9, 0, 1, false)
	];

	// Film night and Late shows hold movies only, so no list name ever matches
	// an Up next show by accident. Their counts agree with their rows.
	const FILM_NIGHT_ITEMS = [
		item(401, 'movie', '900001', null, 1, 1, 1, true, '2026-12-19T20:00:00Z'),
		item(402, 'movie', '900005', null, 2, 0, 1, false),
		item(403, 'movie', '900006', null, 3, 0, 1, false),
		item(404, 'movie', '900009', null, 4, 0, 1, false)
	];
	const LATE_SHOWS_ITEMS = [
		item(501, 'movie', '900011', null, 1, 1, 1, true, '2026-12-12T21:00:00Z'),
		item(502, 'movie', '900016', null, 2, 1, 1, true, '2026-12-05T21:00:00Z'),
		item(503, 'movie', '900012', null, 3, 0, 1, false),
		item(504, 'movie', '900017', null, 4, 0, 1, false),
		item(505, 'movie', '900023', null, 5, 0, 1, false)
	];

	// The six Watchlist movies, in list order. Interstellar, Toy Story and
	// Spirited Away stand off the server, as the lists mockup has them. Arrival
	// is on the server. Dune: Part Three is in cinemas and Marty Supreme is not
	// out yet, both already in the Library, so they download by themselves.
	const WATCHLIST_ITEMS = [
		item(301, 'movie', '900002', null, 1, 0, 1, false, null, { server_state: 'not_on_server', release_date: '2014-11-07' }),
		item(302, 'movie', '900021', null, 2, 0, 1, false, null, { server_state: 'not_on_server', release_date: '1995-11-22' }),
		item(303, 'movie', '900015', null, 3, 0, 1, false, null, { server_state: 'not_on_server', release_date: '2001-07-20' }),
		item(304, 'movie', '900004', 104, 4, 0, 1, false, null, { server_state: 'on_server', release_date: '2016-11-11' }),
		item(305, 'movie', '900026', 106, 5, 0, 1, false, null, { server_state: 'not_out_yet', in_cinemas: true, release_date: '2026-12-18' }),
		item(306, 'movie', '900027', 107, 6, 0, 1, false, null, { server_state: 'not_out_yet', release_date: '2027-01-15' })
	];
	const WATCHLIST_DETAIL = { list: WATCHLIST, items: WATCHLIST_ITEMS };

	// The member's own Watchlist: three movies off the server, so his rows
	// offer Request.
	const MEMBER_WATCHLIST = { id: 6, name: 'Watchlist', kind: 'watchlist', shared: false, owner_id: 0, items_count: 3, history_off: false };
	const MEMBER_ITEMS = [
		item(601, 'movie', '900012', null, 1, 0, 1, false, null, { server_state: 'not_on_server', release_date: '2019-05-30' }),
		item(602, 'movie', '900017', null, 2, 0, 1, false, null, { server_state: 'not_on_server', release_date: '2015-05-15' }),
		item(603, 'movie', '970001', null, 3, 0, 1, false, null, { server_state: 'not_on_server', release_date: '1972-03-24' })
	];

	// The Library movies answer names and posters by title id.
	const BRIEF = {
		titles: [
			{ id: 104, kind: 'movie', name: 'Arrival', artwork: [pic('m329865-p.jpg')] },
			{ id: 106, kind: 'movie', name: 'Dune: Part Three', artwork: [pic('m1170608-p.jpg')] },
			{ id: 107, kind: 'movie', name: 'Marty Supreme', artwork: [pic('m1317288-p.jpg')] }
		]
	};

	// The off-server movies answer their metadata, one read per movie.
	const META = {
		'GET /api/v1/metadata/movie/900002': { name: 'Interstellar', year: 2014, poster: pic('m157336-p.jpg') },
		'GET /api/v1/metadata/movie/900021': { name: 'Toy Story', year: 1995, poster: pic('m862-p.jpg') },
		'GET /api/v1/metadata/movie/900015': { name: 'Spirited Away', year: 2001, poster: pic('m129-p.jpg') },
		'GET /api/v1/metadata/movie/900012': { name: 'Parasite', year: 2019, poster: pic('m496243-p.jpg') },
		'GET /api/v1/metadata/movie/900017': { name: 'Mad Max: Fury Road', year: 2015, poster: pic('m76341-p.jpg') },
		'GET /api/v1/metadata/movie/970001': { name: 'The Godfather', year: 1972, poster: pic('m238-p.jpg') }
	};

	// The header show's own record: seasons 4 to 6 have aired episodes the
	// Library does not have, which the header button names. The counts agree
	// with the row (53 of 55 watched, next S6 E4).
	const season = (number, aired, inLibrary, episodes = 10) => ({
		number,
		name: `Season ${number}`,
		keep_up_to_date: true,
		episodes,
		aired,
		in_library: inLibrary,
		missing: 0,
		not_out_yet: 0,
		better_wanted: 0
	});
	const HERO_TITLE = {
		id: 12,
		kind: 'show',
		name: 'Only Murders in the Building',
		keep_up_to_date: true,
		why_added: '',
		release_gate: '',
		gate_delay_days: 0,
		stage: 'released',
		gate_open: true,
		gate_reason: '',
		show: {
			details_source: 'tmdb',
			episode_order: 'aired',
			new_seasons: '',
			status: 'returning',
			seasons: [season(1, 10, 10), season(2, 10, 10), season(3, 10, 10), season(4, 10, 8), season(5, 10, 9), season(6, 5, 3)],
			episodes: 55,
			missing: 0,
			not_out_yet: 0,
			in_library: 50,
			better_wanted: 0
		}
	};

	// The lists of the header show: Rainy Sundays holds it, as the lists
	// mockup shows, so the pill reads 1 list with a filled bookmark.
	const FOR_TITLE = {
		lists: [
			{ list_id: 1, name: 'Watchlist', kind: 'watchlist', present: false, item_id: null, owner_id: 0, owner_display_name: '' },
			{ list_id: 2, name: 'Rainy Sundays', kind: 'personal', present: true, item_id: 201, owner_id: 0, owner_display_name: '' },
			{ list_id: 3, name: 'Documentaries', kind: 'personal', present: false, item_id: null, owner_id: 0, owner_display_name: '' },
			{ list_id: 4, name: 'Film night', kind: 'personal', present: false, item_id: null, owner_id: 0, owner_display_name: '' },
			{ list_id: 5, name: 'Late shows', kind: 'personal', present: false, item_id: null, owner_id: 7, owner_display_name: 'demo.member' }
		]
	};

	// One running download: Squid Game season 3, the four episodes its row
	// says are left, 62 percent far.
	const SQUID_DOWNLOAD = {
		id: 5001,
		state: 'downloading',
		label: 'Downloading',
		text: '',
		progress: 0.62,
		speed: 1048576,
		active: true,
		phase: 'downloading',
		name: 'Squid.Game.S03.1080p',
		title_id: 22,
		title: 'Squid Game',
		version: '',
		downloader: 'torrent',
		size: 4294967296,
		updated_at: '2026-12-28T11:00:00Z',
		can_act: true,
		episodes: [
			{ slot_id: 7421, season: 3, episode: 3, label: 'S3 E3', state: 'downloading' },
			{ slot_id: 7422, season: 3, episode: 4, label: 'S3 E4', state: 'downloading' },
			{ slot_id: 7423, season: 3, episode: 5, label: 'S3 E5', state: 'waiting' },
			{ slot_id: 7424, season: 3, episode: 6, label: 'S3 E6', state: 'waiting' }
		]
	};
	const DOWNLOADS = { downloads: [SQUID_DOWNLOAD] };

	// The answers every state shares.
	const base = {
		'GET /api/v1/my/views': {},
		...WATCHED
	};

	// The answers every Watch page state shares: the Up next list, the running
	// downloads, the lists with the Watchlist detail, the drops, the name and
	// poster reads, the header show's record and its lists and favourites.
	const watchAnswers = (extra = {}) => ({
		...base,
		'GET /api/v1/my/up-next': upNext(SHOWS),
		'GET /api/v1/downloads/view': DOWNLOADS,
		'GET /api/v1/my/lists': LISTS,
		'GET /api/v1/my/lists/1': WATCHLIST_DETAIL,
		'GET /api/v1/my/lists/2': { list: RAINY, items: RAINY_ITEMS },
		'GET /api/v1/my/lists/3': { list: DOCUMENTARIES, items: [] },
		'GET /api/v1/my/lists/4': { list: FILM_NIGHT, items: FILM_NIGHT_ITEMS },
		'GET /api/v1/my/lists/5': { list: LATE_SHOWS, items: LATE_SHOWS_ITEMS },
		'GET /api/v1/my/dropped': { titles: [] },
		'GET /api/v1/titles': BRIEF,
		...META,
		'GET /api/v1/titles/12': HERO_TITLE,
		'GET /api/v1/my/lists/for-title': FOR_TITLE,
		'GET /api/v1/my/favourites': { favourites: [] },
		...extra
	});

	// Scroll one part into the middle of the picture and park the mouse, so no
	// picture shows a hover ring a touch screen cannot produce.
	const showPart = (sel) => async (page) => {
		await page.locator(sel).first().waitFor({ state: 'visible', timeout: 15000 });
		await page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel);
		await page.mouse.move(1, 1);
	};

	return {
		// The header buttons on the desktop hero: Download seasons 4 to 6,
		// Check releases, then the tick, the lists pill and the heart. A phone
		// has no hero, so its picture shows the top of the page with both
		// section headings open.
		'header-buttons': {
			path: '/watch',
			answers: watchAnswers(),
			steps: async (page, view) => {
				if (view.phone) {
					await page.getByRole('heading', { name: 'TV shows', exact: true }).waitFor({ state: 'visible', timeout: 15000 });
					await page.getByRole('heading', { name: 'Movies', exact: true }).waitFor({ state: 'visible', timeout: 15000 });
				} else {
					await page.getByRole('button', { name: 'Download seasons 4 to 6' }).waitFor({ state: 'visible', timeout: 15000 });
					await page.getByText('Check releases').waitFor({ state: 'visible', timeout: 15000 });
					await page.locator('[data-testid="hero-lists"]').waitFor({ state: 'visible', timeout: 15000 });
					await page.locator('[data-testid="hero-favourite"]').waitFor({ state: 'visible', timeout: 15000 });
					await page.mouse.move(1, 1);
				}
			}
		},
		// The Movies to watch panel beside the list on desktop, the poster row
		// under the Movies heading on a phone: On server, Download and the
		// release words of the movies not out yet.
		'movies-panel': {
			path: '/watch',
			answers: watchAnswers(),
			steps: async (page, view) => {
				await showPart(view.phone ? '[data-testid="watch-movies-row"]' : '[data-testid="watch-movies-panel"]')(page);
			}
		},
		// The TV shows section folded on a phone: its heading stays with the
		// chevron down, the Downloading panel and the Movies section stay.
		'phone-folded': {
			path: '/watch',
			answers: watchAnswers(),
			steps: async (page, view) => {
				if (view.phone) {
					await page.getByRole('button', { name: 'Show or hide TV shows' }).click();
					await page.getByRole('heading', { name: 'Movies', exact: true }).waitFor({ state: 'visible', timeout: 15000 });
					await page.evaluate(() => window.scrollTo(0, 0));
				} else {
					await page.locator('[data-testid="watch-hero"]').waitFor({ state: 'visible', timeout: 15000 });
				}
				await page.mouse.move(1, 1);
			}
		},
		// The Movies section folded on a phone, the TV shows section open.
		'movies-folded': {
			path: '/watch',
			answers: watchAnswers(),
			steps: async (page, view) => {
				if (view.phone) {
					await page.getByRole('button', { name: 'Show or hide Movies' }).click();
					await page.evaluate(() => document.querySelectorAll('.section-head')[1]?.scrollIntoView({ block: 'center' }));
				} else {
					await page.locator('[data-testid="watch-hero"]').waitFor({ state: 'visible', timeout: 15000 });
				}
				await page.mouse.move(1, 1);
			}
		},
		// A member who may only ask: Request instead of Download on the movies,
		// no Downloading panel and neither header button on the desktop hero.
		'movies-request': {
			path: '/watch',
			answers: watchAnswers({
				'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), name: 'demo.member', role: 'member', perms: ['ask'] }),
				'GET /api/v1/downloads/view': { downloads: [] },
				'GET /api/v1/my/lists': { lists: [MEMBER_WATCHLIST] },
				'GET /api/v1/my/lists/6': { list: MEMBER_WATCHLIST, items: MEMBER_ITEMS },
				'GET /api/v1/my/lists/for-title': {
					lists: [{ list_id: 6, name: 'Watchlist', kind: 'watchlist', present: false, item_id: null, owner_id: 0, owner_display_name: '' }]
				}
			}),
			steps: async (page, view) => {
				await showPart(view.phone ? '[data-testid="watch-movies-row"]' : '[data-testid="watch-movies-panel"]')(page);
			}
		},
		// A Watchlist with shows only: no Movies to watch panel and no Movies
		// heading, on desktop and phone.
		'movies-empty': {
			path: '/watch',
			answers: watchAnswers({
				'GET /api/v1/my/lists': { lists: [{ ...WATCHLIST, items_count: 2 }, RAINY, DOCUMENTARIES, FILM_NIGHT, LATE_SHOWS] },
				'GET /api/v1/my/lists/1': {
					list: { ...WATCHLIST, items_count: 2 },
					items: [
						item(301, 'show', '800007', 23, 1, 15, 24, false),
						item(302, 'show', '870004', 21, 2, 144, 145, false)
					]
				}
			}),
			steps: async (page, view) => {
				if (view.phone) {
					await page.locator('[data-testid="up-next-row"]').first().waitFor({ state: 'visible', timeout: 15000 });
					await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
				} else {
					await showPart('[data-testid="watch-downloads-panel"]')(page);
				}
			}
		},
		// No show is up next: the TV shows section shows its empty state and
		// the Movies section still shows, on desktop and phone.
		'no-shows': {
			path: '/watch',
			answers: watchAnswers({ 'GET /api/v1/my/up-next': upNext([]) }),
			steps: async (page, view) => {
				if (view.phone) {
					await page.getByRole('heading', { name: 'Movies', exact: true }).waitFor({ state: 'visible', timeout: 15000 });
					await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
				} else {
					await showPart('[data-testid="watch-movies-panel"]')(page);
				}
				await page.mouse.move(1, 1);
			}
		},
		// The Up next search matches list names: typing Rainy Sundays leaves
		// Only Murders, the one Up next show on that list.
		'list-search': {
			path: '/watch/up-next',
			answers: watchAnswers(),
			steps: async (page) => {
				// The page's own search field, not the frame's global search.
				const input = page.locator('input[aria-label="Title, genre, year, list"]:visible').first();
				await input.waitFor({ state: 'visible', timeout: 15000 });
				await input.click();
				await input.fill('Rainy Sundays');
				await page.waitForFunction(() => document.querySelectorAll('[data-testid="poster-cell"]').length === 1, null, { timeout: 15000 });
				await page.mouse.move(1, 1);
			}
		}
	};
};
