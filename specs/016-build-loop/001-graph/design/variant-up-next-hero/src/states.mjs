// The states of the Watch page and its parts.
// One source for every picture: SHOWS and the answers come from the watch tab
// and movies mockup, so the titles, counts and dates agree across the pictures.
// Posters and backdrops are the demo server's own pictures, addressed without
// a scheme so the Poster part draws them over plain http. The tool fixes the
// clock at noon UTC.

import { readFileSync, writeFileSync } from 'node:fs';

// The show's own logo, as a real Library has it.
const LOGO = `data:image/png;base64,${readFileSync(new URL('./logo.png', import.meta.url)).toString('base64')}`;

export default (run) => {
	const api = new URL(run.url);
	const pic = (f) => `//${api.hostname}:${Number(api.port) + 1}/images/w500/${f}`;
	const wide = (f) => `//${api.hostname}:${Number(api.port) + 1}/images/w1280/${f}`;

	// The eight shows in progress, newest last watched first. Same data as the
	// watch tab and movies mockup, so the pictures tell one story.
	const SHOWS = [
		{
			title_id: 12,
			tmdb_id: '800004',
			name: 'Only Murders in the Building',
			year: 2021,
			poster: pic('s48830-p.jpg'),
			backdrop: wide('s48830-b0.jpg'),
			logo: LOGO,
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

	// The plays behind the list, one answer per show.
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

	// The lists, copied from the watch tab and movies mockup.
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

	const WATCHLIST_ITEMS = [
		item(301, 'movie', '900002', null, 1, 0, 1, false, null, { server_state: 'not_on_server', release_date: '2014-11-07' }),
		item(302, 'movie', '900021', null, 2, 0, 1, false, null, { server_state: 'not_on_server', release_date: '1995-11-22' }),
		item(303, 'movie', '900015', null, 3, 0, 1, false, null, { server_state: 'not_on_server', release_date: '2001-07-20' }),
		item(304, 'movie', '900004', 104, 4, 0, 1, false, null, { server_state: 'on_server', release_date: '2016-11-11' }),
		item(305, 'movie', '900026', 106, 5, 0, 1, false, null, { server_state: 'not_out_yet', in_cinemas: true, release_date: '2026-12-18' }),
		item(306, 'movie', '900027', 107, 6, 0, 1, false, null, { server_state: 'not_out_yet', release_date: '2027-01-15' })
	];
	const WATCHLIST_DETAIL = { list: WATCHLIST, items: WATCHLIST_ITEMS };

	const BRIEF = {
		titles: [
			{ id: 104, kind: 'movie', name: 'Arrival', artwork: [pic('m329865-p.jpg')] },
			{ id: 106, kind: 'movie', name: 'Dune: Part Three', artwork: [pic('m1170608-p.jpg')] },
			{ id: 107, kind: 'movie', name: 'Marty Supreme', artwork: [pic('m1317288-p.jpg')] }
		]
	};

	const META = {
		'GET /api/v1/metadata/movie/900002': { name: 'Interstellar', year: 2014, poster: pic('m157336-p.jpg') },
		'GET /api/v1/metadata/movie/900021': { name: 'Toy Story', year: 1995, poster: pic('m862-p.jpg') },
		'GET /api/v1/metadata/movie/900015': { name: 'Spirited Away', year: 2001, poster: pic('m129-p.jpg') },
		'GET /api/v1/metadata/movie/900012': { name: 'Parasite', year: 2019, poster: pic('m496243-p.jpg') },
		'GET /api/v1/metadata/movie/900017': { name: 'Mad Max: Fury Road', year: 2015, poster: pic('m76341-p.jpg') },
		'GET /api/v1/metadata/movie/970001': { name: 'The Godfather', year: 1972, poster: pic('m238-p.jpg') }
	};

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

	const FOR_TITLE = {
		lists: [
			{ list_id: 1, name: 'Watchlist', kind: 'watchlist', present: false, item_id: null, owner_id: 0, owner_display_name: '' },
			{ list_id: 2, name: 'Rainy Sundays', kind: 'personal', present: true, item_id: 201, owner_id: 0, owner_display_name: '' },
			{ list_id: 3, name: 'Documentaries', kind: 'personal', present: false, item_id: null, owner_id: 0, owner_display_name: '' },
			{ list_id: 4, name: 'Film night', kind: 'personal', present: false, item_id: null, owner_id: 0, owner_display_name: '' },
			{ list_id: 5, name: 'Late shows', kind: 'personal', present: false, item_id: null, owner_id: 7, owner_display_name: 'demo.member' }
		]
	};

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

	const base = {
		'GET /api/v1/my/views': {},
		...WATCHED
	};

	const BUSY = { downloads: [SQUID_DOWNLOAD, { ...SQUID_DOWNLOAD, id: 5002, title_id: 19, title: 'Below Deck', progress: 0.31, episodes: [{ slot_id: 7501, season: 13, episode: 10, label: 'S13 E10', state: 'downloading' }] }, { ...SQUID_DOWNLOAD, id: 5003, title_id: 21, title: 'Home Town', progress: 0.08, episodes: [{ slot_id: 7601, season: 11, episode: 1, label: 'S11 E1', state: 'downloading' }] }] };
	const DROPPED = [['95396', 'Severance', '2026-12-28', 11, 19, 2, 2], ['119051', 'Wednesday', '2026-12-20', 5, 16, 1, 5], ['70523', 'Dark', '2026-10-04', 10, 26, 1, 10]].map(([tmdb_id, name, on, watched, total, season, episode]) => ({ watched, total, last: { season, episode }, kind: 'show', tmdb_id, ref: '', title_id: null, name, poster: pic(`s${tmdb_id}-p.jpg`), dropped_at: `${on}T12:00:00Z` }));

	// What the page gets when someone dropped three shows, as on the approved pictures of the whole page.
	const withDropped = (shows = SHOWS) => ({ 'GET /api/v1/my/up-next': upNext(shows, { dropped: 3 }), 'GET /api/v1/my/dropped': { titles: DROPPED } });

	// The same shows with a wide picture each, as the metadata of a real library has it.
	const WIDE = SHOWS.map((s) => ({ ...s, backdrop: s.backdrop ?? wide(s.poster.split('/').pop().replace('-p.jpg', /93405|83867/.test(s.poster) ? '-b.jpg' : '-b0.jpg')) }));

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
		'GET /api/v1/media-servers/watch-links': { links: [{ server: 'Home', kind: 'plex', url: 'https://app.plex.tv/' }] },
		...extra
	});

	const coverChoices = [
		{ kind: 'show', tmdb_id: '800006', name: 'Dark', backdrop: wide('s70523-b.jpg') },
		{ kind: 'movie', tmdb_id: '900011', name: 'Blade Runner 2049', backdrop: wide('m335984-b.jpg') },
		{ kind: 'movie', tmdb_id: '900002', name: 'Interstellar', backdrop: wide('m157336-b.jpg') },
		{ kind: 'show', tmdb_id: '800001', name: 'Severance', backdrop: wide('s95396-b.jpg') },
		{ kind: 'movie', tmdb_id: '900016', name: 'Dune', backdrop: wide('m438631-b.jpg') }
	];
	const settingsAnswer = { favourites: true, shared_lists: true, totals: false, activity: false, scores: false, cover: { kind: 'show', tmdb_id: '800001' }, cover_url: wide('s95396-b.jpg'), cover_choices: coverChoices };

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
			{ kind: 'show', tmdb_id: '800006', ref: 'tmdb:800006', name: 'Dark', year: 2017, poster: pic('s70523-p.jpg'), on_server: false, created_at: '2026-12-24T10:00:00Z' },
			{ kind: 'show', tmdb_id: '800001', ref: 'tmdb:800001', title_id: 5, name: 'Severance', year: 2022, poster: pic('s95396-p.jpg'), on_server: true, created_at: '2026-12-20T10:00:00Z' },
			{ kind: 'show', tmdb_id: '800002', ref: 'tmdb:800002', title_id: 6, name: 'Wednesday', year: 2022, poster: pic('s119051-p.jpg'), on_server: true, created_at: '2026-12-18T10:00:00Z' },
			{ kind: 'show', tmdb_id: '800041', ref: 'tmdb:800041', title_id: 22, name: 'Squid Game', year: 2021, poster: pic('s93405-p.jpg'), on_server: true, created_at: '2026-12-15T10:00:00Z' },
			{ kind: 'show', tmdb_id: '800003', ref: 'tmdb:800003', title_id: 11, name: 'Chernobyl', year: 2019, poster: pic('s87108-p.jpg'), on_server: true, created_at: '2026-12-10T10:00:00Z' },
			{ kind: 'movie', tmdb_id: '900011', ref: 'tmdb:900011', name: 'Blade Runner 2049', year: 2017, poster: pic('m335984-p.jpg'), on_server: false, created_at: '2026-12-24T10:00:00Z' },
			{ kind: 'movie', tmdb_id: '900002', ref: 'tmdb:900002', title_id: 1, name: 'Interstellar', year: 2014, poster: pic('m157336-p.jpg'), on_server: true, created_at: '2026-12-22T10:00:00Z' },
			{ kind: 'movie', tmdb_id: '900016', ref: 'tmdb:900016', title_id: 2, name: 'Dune', year: 2021, poster: pic('m438631-p.jpg'), on_server: true, created_at: '2026-12-19T10:00:00Z' }
		]
	};

	const severance = { key: 'show:800001', tmdb_id: '800001', ref: 'tmdb:800001', title_id: 5, name: 'Severance', year: 2022, poster: pic('s95396-p.jpg'), group: 'in_progress', watched: 11, total: 19, left: 8, seasons: 2, next: { season: 2, episode: 3, on_server: true, state: 'available' }, on_server: true, last_watched_at: '2026-12-27T20:00:00Z' };
	const darkShow = { key: 'show:800006', tmdb_id: '800006', ref: 'tmdb:800006', name: 'Dark', year: 2017, poster: pic('s70523-p.jpg'), group: 'in_progress', watched: 10, total: 26, left: 16, seasons: 3, next: { season: 2, episode: 1, on_server: false, state: 'missing' }, on_server: false, last_watched_at: '2026-12-22T20:00:00Z' };
	const onlyMurders = { key: 'show:800004', tmdb_id: '800004', ref: 'tmdb:800004', title_id: 12, name: 'Only Murders in the Building', year: 2021, poster: pic('s48830-p.jpg'), group: 'waiting', watched: 55, total: 55, left: 0, seasons: 6, upcoming: { season: 6, episode: 6, air_day: '2026-12-29' }, on_server: true, last_watched_at: '2026-12-20T20:00:00Z' };
	const chernobyl = { key: 'show:800003', tmdb_id: '800003', ref: 'tmdb:800003', title_id: 11, name: 'Chernobyl', year: 2019, poster: pic('s87108-p.jpg'), group: 'finished', watched: 5, total: 5, left: 0, seasons: 1, on_server: true, last_watched_at: '2026-12-14T20:00:00Z' };

	const showsAnswer = { enabled: true, linked: true, shows: [severance, darkShow, onlyMurders, chernobyl] };

	const levelAnswer = { enabled: true, level: 8, next: 9, points: 556, percent: 48, rank: 'regular', earned: 23, total: 60, partial: false, reached_on: '2026-12-22T20:00:00Z', badges: [] };

	const badgeCounts = { episodes: totals.episodes, movies: totals.movies, started: totals.shows, finished: 1,
		again: totals.rewatches, scores: 53, lists: 3, favourites: favouritesAnswer.favourites.length, hours: totals.minutes / 60, months: 8 };
	const words = JSON.parse(readFileSync(new URL('./app/lib/core/i18n/messages/en/profile.json', import.meta.url), 'utf8'));
	const badgeGoals = Object.keys(words).filter(key => key.startsWith('profile.level.badge.'));
	const profileState = (mode) => {
		const fresh = mode === 'new';
		const sheet = mode === 'server' || mode === 'account';
		const member = mode === 'member' || fresh;
		const plain = mode === 'no-favourites' || fresh;
		const bare = mode === 'no-cover' || plain;
		const badges = badgeGoals.map(key => {
			const [, , , family, number] = key.split('.');
			const goal = Number(number);
			const current = fresh ? 0 : badgeCounts[family];
			return { id: family + '-' + goal, family, goal, current, earned: current >= goal };
		});
		const level = fresh ? { ...levelAnswer, level: 1, next: 2, rank: 'opening', earned: 0, points: 0, percent: 0, reached_on: null } : levelAnswer;
		const answers = watchAnswers({
			'GET /api/v1/auth/me': async ({ real }) => ({
				...(await real()), avatar: mode === 'no-avatar' || fresh ? '' : pic('s119051-p.jpg'),
				...(member ? { role: 'member', perms: [], name: 'demo.member' } : {})
			}),
			'GET /api/v1/my/profile': { ...profileAnswer, username: member ? 'demo.member' : profileAnswer.username },
			'GET /api/v1/my/profile-totals': fresh ? { ...totals, episodes: 0, movies: 0, shows: 0, rewatches: 0, minutes: 0 } : totals,
			'GET /api/v1/my/ratings/still?limit=1': fresh ? { ...stillAnswer, total: 0 } : stillAnswer,
			'GET /api/v1/my/ratings/still': fresh ? { ...stillAnswer, total: 0 } : {
				...stillAnswer, items: favouritesAnswer.favourites.filter(f => f.kind === 'movie').map(f => ({ ...f, season: 0 }))
			},
			'GET /api/v1/downloads/view': downloadsAnswer,
			'GET /api/v1/downloads/view?limit=100&rest=0': downloadsAnswer,
			'GET /api/v1/my/favourites': plain ? { favourites: [] } : favouritesAnswer,
			'GET /api/v1/my/shows': fresh ? { ...showsAnswer, shows: [] } : showsAnswer,
			'GET /api/v1/my/level': { ...level, badges },
			'GET /api/v1/my/profile-settings': bare ? { ...settingsAnswer, cover: null, cover_url: null, cover_choices: plain ? [] : settingsAnswer.cover_choices } : settingsAnswer,
			'GET /api/v1/my/level/settings': { enabled: true },
			'GET /api/v1/my/lists': fresh || mode === 'no-lists' ? { lists: [] } : LISTS,
			'GET /api/v1/my/lists/4': { list: FILM_NIGHT, items: [
				item(401, 'movie', '900012', null, 1, 1, 1, true),
				item(402, 'movie', '900017', null, 2, 0, 1, false),
				item(403, 'movie', '970001', null, 3, 0, 1, false),
				FILM_NIGHT_ITEMS[3]
			] },
			'GET /api/v1/titles': { titles: [...BRIEF.titles, { id: 12, name: onlyMurders.name, artwork: [onlyMurders.poster] }] },
			...favouritesAnswer.favourites.reduce((map, item) => {
				map['GET /api/v1/metadata/' + item.kind + '/' + item.tmdb_id] = item;
				return map;
			}, {})
		});
		return {
			path: '/profile', answers,
			...(sheet || /scrolled|first/.test(mode) ? {} : { full: 'main' }),
			steps: async (page, view) => {
				await page.locator('main h1').first().waitFor();
				await page.waitForTimeout(1400);
				await page.evaluate((scroll) => window.scrollTo(0, scroll ? 490 : 0), view.phone && mode === 'scrolled');
				if (sheet && view.phone) {
					const row = page.locator(`[data-profile="${mode}"]`);
					await row.evaluate(el => el.scrollIntoView({ block: 'center' }));
					await row.click();
					await page.locator('dialog[open]').first().waitFor();
				}
				await page.waitForTimeout(350);
				await still(page);
			}
		};
	};

	// The page states: the real Watch page, scrolled to the top so the hero
	// is well in view.
	const pageState = () => ({
		full: '[data-testid="watch-hero"]',
		path: '/watch?marked',
		answers: watchAnswers(withDropped()),
		steps: async (page) => {
			await page.locator('[data-testid="up-next-row"]').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
			await page.evaluate(() => window.scrollTo(0, 0));
			await page.mouse.move(1, 1);
		}
	});

	// The panels beside the list start and end level with it, or the picture run stops.
	const level = (part) => async (page, view) => {
		await pageState().steps(page, view);
		if (view.phone) return;
		const off = await page.evaluate((q) => {
			const box = (n) => n.getBoundingClientRect();
			const list = [...document.querySelectorAll(q)].map(box);
			const side = [...document.querySelectorAll('.watch-side > *')].map(box);
			return [side[0].top - list[0].top, side.at(-1).bottom - list.at(-1).bottom];
		}, part);
		if (off.some((n) => Math.abs(n) > 1)) throw new Error(`panels are off by ${off.join(' and ')}`);
	};

	// The last icon of the bar ends at the right edge of the list or the posters under it.
	const barEdge = async (page, view, name) => {
		if (view.phone) return;
		const [end, under] = await page.evaluate(() => {
			const svg = [...document.querySelectorAll('.head > .ui-bar svg')].at(-1)?.getBoundingClientRect();
			const box = document.querySelector('.watch-main .list, .watch-main .grid, .watch-main .sheet, .watch-main .v-small, .watch-main .v-pictures')?.getBoundingClientRect();
			return [svg?.right ?? null, box?.right ?? null];
		});
		console.log(name, view.name, 'bar right edge', end, 'content right edge', under);
		if (end === null || under === null || Math.abs(end - under) > 1) throw new Error(`the bar ends at ${end} but the content under it at ${under}`);
	};

	// A phone form of the bar: the head scrolled near the top, and on a phone a
	// second picture at 360px, where the bar must still fit on one line.
	const barState = (name, extra) => ({
		path: `/watch?marked${extra}`,
		answers: watchAnswers(withDropped(WIDE)),
		steps: async (page, view) => {
			await page.locator('.watch-body > .head').waitFor({ state: 'visible', timeout: 15000 });
			await page.evaluate(() => { document.querySelector('.watch-body > .head').scrollIntoView({ block: 'start' }); scrollBy(0, -160); });
			await page.waitForTimeout(300);
			await page.mouse.move(1, 1);
			if (!view.phone) return;
			await page.setViewportSize({ width: 360, height: 785 });
			await page.waitForTimeout(300);
			const cut = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
			if (cut > 0) throw new Error(`the page is ${cut} wider than the screen at 360px`);
			writeFileSync(new URL(`../v1-${name}-360-${view.mode}.png`, import.meta.url), await page.screenshot({ type: 'png' }));
			await page.setViewportSize({ width: 390, height: 785 });
			await page.waitForTimeout(200);
		}
	});

	// Opens the filter, with its line near the top of the picture.
	const openFilter = async (page, view) => {
		const open = page.getByRole('button', { name: /^Filter/ });
		await open.waitFor();
		await page.evaluate(() => document.querySelector('.watch-body .head').scrollIntoView({ block: 'start' }));
		await page.evaluate(() => window.scrollBy(0, -160));
		await (view.phone ? open.tap({ timeout: 5000 }) : open.click({ timeout: 5000 }));
		const box = page.getByRole('dialog', { name: /^Filter/ });
		await box.locator('button[aria-pressed]:has-text("Rainy Sundays")').first().waitFor({ state: 'attached', timeout: 8000 });
		if (!view.phone) {
			// The panel is as wide as its longest text, no text breaks unless the panel is at its limit, and nothing sticks out.
			await page.waitForTimeout(300);
			const size = await box.evaluate((n) => ({ width: n.offsetWidth, cut: n.scrollWidth > n.clientWidth, broken: [...n.querySelectorAll('.list .word')].filter((w) => w.offsetHeight > 24).length }));
			console.log('filter panel', JSON.stringify(size));
			if (size.cut || (size.broken && size.width < 320)) throw new Error('the filter panel is too narrow for its text');
		}
		return box;
	};
	const still = async (page) => {
		await page.evaluate(() => document.activeElement?.blur());
		await page.mouse.move(1, 1);
	};
	// Two choices on: Not on server and Drama. The numbers beside the choices are the shows that are left.
	const pickFilters = async (page, view, keep = false) => {
		const box = await openFilter(page, view);
		const wide = () => box.evaluate((n) => n.offsetWidth);
		const before = await wide();
		if (view.phone) await box.getByRole('button', { name: /^Next episode/ }).tap();
		await box.getByRole('button', { name: /^Not on server/ }).click();
		if (view.phone) await box.getByRole('button', { name: /^Next episode/ }).tap();
		await box.getByRole('button', { name: /^Drama/ }).click();
		if ((await wide()) !== before) throw new Error('the filter panel changed its width');
		if (!keep) await (view.phone ? box.getByRole('button', { name: 'Show 4 shows' }).tap({ timeout: 5000 }) : page.keyboard.press('Escape'));
		await page.waitForTimeout(300);
		await still(page);
	};
	const LONG = 'Documentaries about nature, travel and faraway places';

	// Every check stands in the middle of its circle, and every circle at the same place on its poster.
	const centred = async (page) => {
		const off = await page.evaluate(() => [...document.querySelectorAll('[data-testid="poster-cell"]')].map((cell) => {
			const mid = (r) => [r.left + r.width / 2, r.top + r.height / 2];
			const poster = cell.querySelector('.poster').getBoundingClientRect();
			const button = mid(cell.querySelector('.tick').getBoundingClientRect());
			const icon = mid(cell.querySelector('.tick svg').getBoundingClientRect());
			return [icon[0] - button[0], icon[1] - button[1], poster.right - button[0], button[1] - poster.top].map((n) => Math.round(n * 10) / 10);
		}));
		console.log('check offsets', [...new Set(off.map(String))].join(' | '));
		if (off.some(([x, y, a, b]) => Math.abs(x) > 0.3 || Math.abs(y) > 0.3 || Math.abs(a - b) > 0.6)) throw new Error('a check is off its centre');
	};

	// Each approved part alone, for the picture in its folder of the design system.
	const LIBRARY = ['colours', 'controls', 'button', 'icon-button', 'action-button', 'state-button', 'progress-bar', 'control-group', 'segmented-control', 'status-pill', 'status-label', 'filter-chip', 'title-tabs', 'next-action', 'popover', 'menu'];
	const library = Object.fromEntries(LIBRARY.map((part) => [`lib-${part}`, { path: `/variant-library?part=${part}`, answers: watchAnswers(), crop: `[data-lib="${part}"]`, steps: async (page) => { await page.locator(`[data-lib="${part}"]`).waitFor(); await page.evaluate(() => document.activeElement?.blur()); await page.mouse.move(1, 1); } }]));

	// The kept-view forms: the picks ride on the session answer, and every save is answered with {}.
	const meWithViews = (views) => async ({ real }) => ({ ...(await real()), views });
	const prefAnswers = (views, extra = {}) => watchAnswers({ ...extra, 'GET /api/v1/auth/me': meWithViews(views), 'PUT /api/v1/my/views': {} });

	// Opens the View menu and leaves it open, the way the switch-menu state starts.
	const openViewMenu = async (page, view) => {
		const open = page.getByRole('button', { name: /^View:/ });
		await open.waitFor();
		await page.evaluate(() => { document.querySelector('.watch-body .head').scrollIntoView({ block: 'start' }); scrollBy(0, -160); });
		await (view.phone ? open.tap() : open.click());
		await page.locator('[role="menu"]:visible, [data-testid="menu-sheet"]:visible').waitFor();
		await page.waitForTimeout(400);
		await page.mouse.move(1, 1);
	};


	return {
		...library,
		'part-F': { path: '/variant-part', answers: watchAnswers(), crop: '[data-part]', steps: async (page) => { await page.locator('[data-part]').waitFor({ state: 'visible', timeout: 15000 }); await page.mouse.move(1, 1); } },
		'page-F': pageState(),
		'page-row': { ...pageState(), path: '/watch?marked', steps: level('.watch-main .list') },
		'menu-row': { path: '/variant-row', answers: watchAnswers(), crop: '[data-rows]', steps: async (page) => { await page.getByRole('button', { name: 'Below Deck S13 E10: Downloading' }).first().click(); await page.locator('[role="menu"]:visible, [data-testid="menu-sheet"]:visible').waitFor(); } },
		'page-posters': { ...pageState(), path: '/watch?view=grid&marked', steps: level('.watch-main .grid') },
		'page-filter': { ...pageState(), path: '/watch?marked', steps: async (page, view) => { await pickFilters(page, view); await pageState().steps(page, view); } },
		'filter-off': { path: '/watch', answers: watchAnswers(), crop: '.watch-body > .head', steps: async (page) => { await page.getByRole('button', { name: /^Filter/ }).waitFor(); } },
		'filter-open': { path: '/watch?marked', answers: watchAnswers(), steps: async (page, view) => { await pickFilters(page, view, true); } },
		'filter-posters': { ...pageState(), path: '/watch?view=grid&marked&picks', steps: level('[data-testid="poster-cell"]') },
		'filter-empty': { ...pageState(), path: '/watch?marked&picks', answers: watchAnswers({ 'GET /api/v1/my/up-next': upNext(SHOWS.map((s) => ({ ...s, genres: ['Comedy'] }))) }), steps: async (page) => { await page.getByText('No shows match.').first().waitFor(); await page.evaluate(() => document.querySelector('.watch-body .head').scrollIntoView({ block: 'center' })); await still(page); } },
		'filter-search': { path: '/watch?marked', answers: watchAnswers(), steps: async (page, view) => {
			const box = await openFilter(page, view);
			if (view.phone) return still(page);
			const before = await box.evaluate((n) => n.offsetWidth);
			await box.getByRole('searchbox').fill('zzz');
			await box.getByText('No shows match.').waitFor();
			if ((await box.evaluate((n) => n.offsetWidth)) !== before) throw new Error('the filter panel changed its width');
			await still(page);
		} },
		...Object.fromEntries([['top', 90], ['middle', 250], ['bottom', 440]].map(([name, y]) => [`filter-short-${name}`, { path: '/watch?marked&picks', answers: watchAnswers(), steps: async (page, view) => {
			if (view.phone) return;
			await page.setViewportSize({ width: 1280, height: 520 });
			const open = page.getByRole('button', { name: /^Filter/ });
			await open.waitFor();
			await page.evaluate((to) => { const b = [...document.querySelectorAll('button')].find((n) => /^Filter/.test(n.getAttribute('aria-label') ?? '')); window.scrollBy(0, b.getBoundingClientRect().top - to); }, y);
			await open.click();
			const box = page.getByRole('dialog', { name: /^Filter/ });
			await box.waitFor();
			await page.waitForTimeout(400);
			console.log(`short ${name}`, JSON.stringify(await box.evaluate((n) => { const r = n.getBoundingClientRect(); const l = n.querySelector('.list').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, list: l.height, rows: +(l.height / 36).toFixed(1) }; })));
			if ((await box.evaluate((n) => n.querySelector('.list').offsetHeight)) < 200) throw new Error('the list of choices is too low');
			await still(page);
		} }])),
		'filter-long': { path: '/watch?marked', answers: watchAnswers({ 'GET /api/v1/my/up-next': upNext(SHOWS.map((s, i) => (i ? s : { ...s, genres: [...s.genres, LONG] }))) }), steps: async (page, view) => { await openFilter(page, view); await still(page); } },
		'page-busy': { ...pageState(), answers: watchAnswers({ ...withDropped(), 'GET /api/v1/downloads/view': BUSY }) },
		...Object.fromEntries(['dropped', 'dropped-open'].map((name) => [name, {
			full: '[data-testid="watch-hero"]',
			path: '/watch?marked',
			answers: watchAnswers(withDropped()),
			steps: async (page, view) => {
				const line = page.getByRole('button', { name: /Dropped/ });
				await line.waitFor();
				await page.waitForFunction(() => document.querySelectorAll('[data-testid="dropped-section"] img').length >= 2);
				if (name !== 'dropped') { await (view.phone ? line.tap() : line.click()); await page.getByRole('button', { name: /^Bring back/ }).first().waitFor(); }
				await page.waitForTimeout(400);
				await page.evaluate(() => window.scrollTo(0, 0));
				await still(page);
			}
		}])),
		'lib-downloading-panel': { ...library['lib-menu'], path: '/variant-library?part=downloading-panel', crop: '[data-lib="downloading-panel"]', answers: watchAnswers({ 'GET /api/v1/downloads/view': BUSY }), steps: async (page) => { await page.locator('[data-testid="watch-downloads-panel"]:visible').waitFor(); await still(page); } },
		'lib-movies-to-watch': { ...library['lib-menu'], path: '/variant-library?part=movies-to-watch', crop: '[data-lib="movies-to-watch"]', steps: async (page) => { await page.locator('[data-testid^="watch-movies"]:visible').waitFor(); await still(page); } },
		// The dropped shows, closed, open, with forty of them, and after bringing one back.
		...Object.fromEntries([['drop-1', 1], ['drop-1-open', 1], ['drop-1-many', 1, 40], ['drop-back', 1], ['drop-side', 1], ['drop-side-posters', 1], ['drop-side-back', 1]].map(([name, form, many = 3]) => [name, {
			path: `/watch?marked${/posters/.test(name) ? '&view=grid' : ''}`,
			answers: watchAnswers({
				...withDropped(WIDE), 'DELETE /api/v1/my/dropped/show/95396': {},
				...(many > 3 ? { 'GET /api/v1/my/up-next': upNext(WIDE, { dropped: many }), 'GET /api/v1/my/dropped': { titles: Array.from({ length: many }, (_, i) => ({ ...DROPPED[i % 3], tmdb_id: String(900000 + i), dropped_at: new Date(Date.UTC(2026, 11 - Math.floor(i / 5), 28 - (i % 5) * 3)).toISOString() })) } } : {})
			}),
			steps: async (page, view) => {
				const line = page.getByRole('button', { name: /Dropped \(/ }).first();
				await line.waitFor({ timeout: 15000 });
				await page.waitForFunction(() => document.querySelectorAll('[data-testid="dropped-section"] img').length >= 2);
				await page.evaluate(() => { document.querySelector('.watch-body').scrollIntoView({ block: 'start' }); scrollBy(0, -150); });
				if (/open|many|back/.test(name)) {
					const near = name === 'drop-side-back' && !view.phone;
					if (!near) await (view.phone ? line.tap() : line.click());
					const back = page.locator(near ? '[data-testid="dropped-panel"]' : '[data-testid="dropped-row"]').getByRole('button', { name: /^Bring back/ }).first();
					await back.waitFor({ timeout: 8000 });
					await page.waitForTimeout(500);
					if (/back/.test(name)) { await (view.phone ? back.tap() : back.click()); const undo = page.getByRole('button', { name: 'Undo' }); await undo.waitFor({ timeout: 8000 }); await page.waitForTimeout(400);
						const b = await undo.boundingBox();
						const on = await undo.evaluate((n) => { const r = n.getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return n === e || n.contains(e); });
						console.log('undo', view.name, JSON.stringify(b), on);
						if (!on) throw new Error('something covers Undo, or it stands outside the screen');
					}
				}
				await page.waitForTimeout(200);
				await page.mouse.move(1, 1);
			}
		}])),
		// The modal in its four other uses, over the Watch page.
		...Object.fromEntries(['delete', 'question', 'leave', 'form', 'list', 'menu'].map((kind) => [`modal-${kind}`, {
			path: `/watch?marked&modal=${kind}`,
			answers: watchAnswers({ ...withDropped(WIDE), 'POST /api/v1/titles/1/delete': { title_id: 1, name: 'Arrival', scope: 'title', choice: { delete_files: false, never_add: false }, applied: false, held: [], kept: [{ file_id: 1, origin: 'adopted', path: 'a', why: '' }], holding_days: 14, active_downloads: 0 } }),
			steps: async (page, view) => {
				if (kind === 'list') await page.getByRole('button', { name: /Dropped \(/ }).first().click({ timeout: 15000 });
				if (kind === 'menu') {
					await page.evaluate(() => { document.querySelector('.watch-body').scrollIntoView({ block: 'start' }); scrollBy(0, -150); });
					await page.getByRole('button', { name: /^View: / }).first().click({ timeout: 15000 });
					if (!view.phone) return page.waitForTimeout(500);
				}
				await page.locator('dialog[open]').waitFor({ timeout: 15000 });
				await page.waitForTimeout(900);
				const cut = await page.evaluate(() => { const d = document.querySelector('dialog[open]'); return { high: Math.round(d.offsetHeight), wide: d.scrollWidth > d.clientWidth + 1, buttons: [...d.querySelectorAll('footer button')].map((b) => `${Math.round(b.offsetWidth)}x${Math.round(b.offsetHeight)}`) }; });
				console.log('modal', kind, view.name, JSON.stringify(cut));
				await still(page);
			}
		}])),
		// The phone bar over the posters, and over the large card.
		...Object.fromEntries(['posters', 'card'].map((n) => [`nav-${n}`, {
			path: '/watch?marked&view=grid',
			answers: watchAnswers(withDropped(WIDE)),
			steps: async (page, view) => {
				await page.locator('[data-testid="poster-cell"]').first().waitFor({ timeout: 15000 });
				if (n === 'posters') await page.evaluate(() => { document.querySelector('[data-testid="poster-cell"]').scrollIntoView({ block: 'start' }); scrollBy(0, 120); });
				await page.waitForTimeout(700);
				if (view.phone) console.log('nav', n, view.name, JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.tabbar .tab')].map((t) => { const b = t.getBoundingClientRect(); return `${t.getAttribute('title')} ${Math.round(b.width)}x${Math.round(b.height)}${t.scrollWidth > t.clientWidth + 1 ? ' cut' : ''}`; }))));
				await still(page);
			}
		}])),
		// Profile: the whole page, its first screen, scrolled, both sheets, a member without rights and a new person.
		...Object.fromEntries(['top', 'first', 'scrolled', 'server', 'account', 'member', 'new', 'no-avatar', 'no-cover', 'no-favourites', 'no-lists'].map((mode) => [mode === 'top' ? 'profile' : `profile-${mode}`, profileState(mode)])),
		// The places behind the phone bar.
		...Object.fromEntries(Object.entries({ 'library-1': '/watch?marked&view=grid', movies: '/library?kind=movie', shows: '/library?kind=show', calendar: '/calendar', settings: '/settings', lists: '/lists', search: '/search?owned=1' }).map(([name, path]) => [`place-${name}`, {
			path, ...(name === 'settings' ? { full: 'main' } : {}),
			answers: watchAnswers(withDropped(WIDE)),
			steps: async (page, view) => {
				await page.locator('main :is(a, button):visible').first().waitFor({ timeout: 15000 });
				await page.waitForTimeout(1500);
				if (view.phone && /library|movies/.test(name)) console.log('pills', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.places a')].map((n) => { const b = n.getBoundingClientRect(), p = n.firstElementChild.getBoundingClientRect(); return `${n.textContent.trim()} tap ${Math.round(b.left)}-${Math.round(b.right)}x${Math.round(b.height)} seen ${Math.round(p.width)}x${Math.round(p.height)}`; }))));
				if (view.phone) console.log('place', name, view.name, JSON.stringify(await page.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, high: document.documentElement.scrollHeight }))));
				await still(page);
			}
		}])),
		'lib-dropped-shows': { path: '/variant-library?part=dropped-shows', crop: '[data-lib="dropped-shows"]', answers: watchAnswers(withDropped()), steps: async (page, view) => {
			const line = page.getByRole('button', { name: /Dropped/ }).last();
			await line.waitFor();
			await (view.phone ? line.tap() : line.click());
			await page.getByRole('button', { name: /^Bring back/ }).first().waitFor();
			await page.waitForTimeout(400);
			const rows = await page.evaluate(() => [...document.querySelectorAll('[data-testid="dropped-row"]')].map((n) => n.offsetHeight / 16));
			console.log('dropped rows in rem', rows.join(' '));
			await still(page);
		} },
		'lib-mark-as-watched': { path: '/variant-library?part=mark-as-watched', answers: watchAnswers(), crop: '[data-lib="mark-as-watched"]', steps: async (page) => { await page.getByRole('button', { name: 'Mark as watched' }).click(); await page.locator('[data-mark]:visible').waitFor(); await page.waitForTimeout(300); await still(page); } },
		'lib-filter': { path: '/variant-library?part=filter', answers: watchAnswers(), crop: '[data-lib="filter"]', steps: async (page) => { const open = page.getByRole('button', { name: /^Filter/ }).last(); await open.click(); await page.locator('[data-form]:visible').waitFor(); await page.waitForTimeout(300); await still(page); } },
		// The dots of a poster, of a row and of the large card, each open.
		...Object.fromEntries([['dots-hero', '', '[data-testid="watch-hero"]'], ['dots-poster', '&view=grid', '[data-testid="poster-cell"]'], ['dots-row', '', '[data-testid="up-next-row"]'], ['dots-compact', '&more=compact', '[data-testid="extra-compact"]'], ['dots-movie', '&view=grid', '[data-testid="movie-cell"]'], ['menu-state', '', '[data-testid="up-next-row"]:nth-child(2)', /Downloading/], ['menu-sort', '', '.watch-body > .head', /^Sort/]].map(([name, query, part, button = /^More/]) => [name, {
			path: `/watch?marked${query}`,
			answers: watchAnswers({ ...withDropped(), 'PUT /api/v1/my/views': {} }),
			steps: async (page, view) => {
				// Movies are posters on a phone alone.
				if (name === 'dots-movie' && !view.phone) return;
				const dots = page.locator(part).first().getByRole('button', { name: button }).last();
				await dots.waitFor();
				await dots.evaluate((n) => window.scrollBy(0, n.getBoundingClientRect().top - innerHeight / 2));
				await (view.phone ? dots.tap() : dots.click());
				await page.waitForTimeout(500);
				console.log(name, view.name, JSON.stringify(await page.locator('[role="menuitem"]:visible, dialog[open] button').allInnerTexts()));
				// A tap on an entry closes the sheet and does its work, then the menu opens again for the picture.
				if (name === 'menu-sort' && view.phone) {
					await page.getByRole('button', { name: 'Name', exact: true }).tap();
					await page.waitForFunction(() => !document.querySelector('dialog[open]'));
					await page.getByRole('button', { name: 'Sort: Name' }).tap();
					await page.locator('dialog[open] [aria-pressed="true"]', { hasText: 'Name' }).waitFor({ timeout: 4000 });
				}
				await page.mouse.move(1, 1);
			}
		}])),
		// The Watched button of the large card: the two questions, and for a movie what follows after saving.
		...Object.fromEntries([['mark'], ['mark-film', '?film'], ['mark-season', '', /^Season 2/], ['mark-day', '', /^Pick a date/], ['mark-seen', '?film'], ['mark-change', '?film', /^Change date/], ['mark-gone', '?film', /^Not watched/], ['mark-again', '?film', /^Watched again/], ['mark-twice', '?film', /^Watched again/], ['mark-show', '', /^Whole show/]].map(([name, query = '', press]) => [name, {
			path: `/watch${query}`,
			answers: watchAnswers(withDropped(SHOWS.map((s, i) => (i ? s : { ...s, next: { ...s.next, season: 2, episode: 4, tmdb_season: 2, tmdb_episode: 4, name: "Here's Looking at You", air_date: '2022-07-12T01:00:00Z' }, left: 42, watched: 13 })))),
			steps: async (page, view) => {
				const button = page.locator('[data-testid="watch-hero"]').getByRole('button', { name: 'Mark as watched' });
				await button.waitFor();
				await button.evaluate((n) => window.scrollBy(0, n.getBoundingClientRect().top - innerHeight / 4));
				const go = (part) => (view.phone ? part.tap() : part.click());
				await go(button);
				const panel = page.locator('[data-mark]:visible');
				await panel.waitFor();
				// Saved first, then the same button opens what can still be changed.
				if (/seen|change|gone|again|twice/.test(name)) {
					await go(page.locator('.act:visible').getByRole('button'));
					await panel.waitFor({ state: 'hidden' });
					await go(page.locator('[data-testid="watch-hero"]').getByRole('button', { name: 'Watched', exact: true }));
					await panel.waitFor();
				}
				if (press) await go(panel.getByRole('button', { name: press }));
				// A whole show gets the same steps as a movie.
				if (name === 'mark-show') {
					await go(page.locator('.act:visible').getByRole('button', { name: 'Mark 42 episodes as watched' }));
					await panel.waitFor({ state: 'hidden' });
					await go(page.locator('[data-testid="watch-hero"]').getByRole('button', { name: 'Watched', exact: true }));
					await panel.getByRole('button', { name: /^Not watched/ }).waitFor();
				}
				// A second time counts, and not watched brings the first question back.
				if (name === 'mark-twice') {
					await go(page.locator('.act:visible').getByRole('button'));
					await panel.waitFor({ state: 'hidden' });
					const watched = page.locator('[data-testid="watch-hero"]').getByRole('button', { name: 'Watched', exact: true });
					await go(watched);
					await page.getByText('Watched 2 times').first().waitFor();
					await go(panel.getByRole('button', { name: /^Not watched/ }));
					await page.getByText('All 2 dates go from your history.').waitFor();
					await go(page.locator('.act:visible').getByRole('button'));
					await panel.waitFor({ state: 'hidden' });
					await go(button);
					await page.getByText('When did you watch it?').waitFor();
				}
				await page.waitForTimeout(500);
				const box = await page.evaluate(() => { const b = (document.querySelector('dialog[open]') ?? document.querySelector('.mark-panel')).getBoundingClientRect(); const a = document.querySelector('[data-mark] .ask, .ask[data-mark]'); const s = a.closest('.body') ?? a; return { top: b.top, bottom: b.bottom, high: innerHeight, hidden: s.scrollHeight - s.clientHeight }; });
				console.log(name, view.name, JSON.stringify(box));
				if (!view.phone) await page.mouse.move(1, 1);
			}
		}])),
		// Real touches on the sheets of a phone: what closes them, what does not, and that no row takes a drag for a tap.
		'sheet-drag': {
			path: '/watch?marked',
			answers: watchAnswers(),
			steps: async (page, view) => {
				if (!view.phone) return;
				const cdp = await page.context().newCDPSession(page);
				const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
				// Moves by each [dx, dy] in turn, in small steps with a pause in ms between them, and a rest before letting go.
				const pull = async (x, y, parts, rest = 0) => {
					await touch('touchStart', x, y);
					for (const [dx, dy, pause = 16, steps = 10] of parts) {
						for (let i = 1; i <= steps; i++) { await touch('touchMove', x + (dx * i) / steps, y + (dy * i) / steps); await page.waitForTimeout(pause); }
						x += dx; y += dy;
					}
					// A flick lets go at once: a finger that rests first has no speed left.
					if (rest) await page.waitForTimeout(rest);
					const moved = rest ? await page.evaluate(() => document.querySelector('dialog[open]')?.style.transform ?? '') : '';
					await touch('touchEnd');
					await page.waitForTimeout(450);
					return moved;
				};
				const sheet = page.locator('dialog[open]');
				const is = async (what, open, more = true) => {
					const now = (await sheet.count()) === 1;
					const loose = now ? await sheet.evaluate((n) => n.style.transform) : '';
					if (now !== open || loose || !more) throw new Error(`sheet drag, ${what}: open ${now}, left at "${loose}", rest ${more}`);
					console.log('drag ok', view.name, what);
				};
				const show = async (button) => {
					if (await sheet.count()) return;
					await button.evaluate((n) => window.scrollBy(0, n.getBoundingClientRect().top - innerHeight / 2));
					await button.tap();
					await page.waitForTimeout(500);
				};
				const mid = async (part) => { const b = await part.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
				const dots = page.locator('[data-testid="up-next-row"]').first().getByRole('button', { name: /^More/ }).last();
				const filter = page.locator('.watch-body').getByRole('button', { name: /^Filter/ }).first();
				for (const motion of ['no-preference', 'reduce']) {
					await page.emulateMedia({ reducedMotion: motion });
					await show(dots);
					const url = page.url();
					const title = await mid(sheet.locator('h2'));
					const row = await mid(sheet.locator('.row').first());
					const bar = () => page.evaluate(() => document.querySelector('meta[name=theme-color]').content);
					const dimmed = await bar();
					await is(`the status bar darkens (${dimmed})`, true, /^rgb\(/.test(dimmed));
					await is('opens without a visible button', true, (await sheet.locator('header button').evaluate((n) => n.parentElement.offsetWidth)) === 1);
					const near = await pull(...title, [[0, 40, 30]], 150);
					await is(`short slow pull follows (${near}) and springs back`, true, near.includes('px') && near !== 'translateY(0px)');
					await pull(...title, [[0, -60, 16]]);
					await is('pull up stays', true);
					await pull(...row, [[0, 40, 30]], 150);
					await is('short pull on a row springs back and opens nothing', true, page.url() === url);
					await pull(...row, [[60, 4, 16]]);
					await is('sideways on a row does nothing', true, page.url() === url);
					await pull(...title, [[0, 180, 16], [0, -80, 5, 8]]);
					await is('flick back up stays', true);
					await pull(...title, [[0, 70, 5, 5]]);
					await is('flick on the title closes', false);
					await is(`the status bar is back (${await bar()})`, false, (await bar()) !== dimmed);
					await show(dots);
					await pull(title[0], title[1] - 26, [[0, 200, 16]], 150);
					await is('long pull on the handle closes', false);
					await show(dots);
					await pull(...row, [[0, 200, 16]], 150);
					await is('long pull on a row closes and opens nothing', false, page.url() === url);
					await show(filter);
					const body = sheet.locator('.body');
					const list = await mid(body);
					const top = () => body.evaluate((n) => n.scrollTop);
					// Short content ends before the finger does, and then it stands at its end.
					const end = await body.evaluate((n) => n.scrollHeight - n.clientHeight);
					await pull(...list, [[0, -150, 16]], 100);
					const down = await top();
					await is(`content scrolls up (${down} of ${end})`, true, end > 0 && down >= Math.min(end, 100) - 1);
					await pull(...list, [[0, 60, 16]], 100);
					await is('content scrolls back, the sheet stays', true, (await top()) < down);
					await body.evaluate((n) => n.scrollTo(0, 0));
					await pull(...list, [[0, 250, 16]], 150);
					await is('pull on the content at its top closes', false);
				}
				await show(dots);
				await sheet.locator('.row').first().tap();
				await page.waitForTimeout(400);
				await is('a tap still works after the drags', false);
			}
		},
		// The proposals for more views: each view on the whole page, the way to switch, and the groups.
		...Object.fromEntries([...['compact', 'small', 'pictures', 'shelves'].map((v) => [`more-${v}`, `&more=${v}`])].map(([name, query]) => [name, {
			...pageState(),
			path: `/watch?marked${query}`,
			answers: watchAnswers(withDropped(WIDE)),
			steps: async (page, view) => {
				await page.getByRole('button', { name: /^View:/ }).waitFor();
				await pageState().steps(page, view);
				await barEdge(page, view, name);
				const cut = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
				console.log(name, view.name, 'list top', await page.evaluate(() => Math.round(document.querySelector('.watch-body').getBoundingClientRect().top + scrollY)));
				if (cut > 0) throw new Error(`the page is ${cut} wider than the screen`);
			}
		}])),
		'switch-menu': {
			path: '/watch?marked',
			answers: watchAnswers({ ...withDropped(WIDE), 'PUT /api/v1/my/views': {} }),
			steps: async (page, view) => {
				const open = page.getByRole('button', { name: /^View:/ });
				await open.waitFor();
				await page.evaluate(() => { document.querySelector('.watch-body .head').scrollIntoView({ block: 'start' }); scrollBy(0, -160); });
				await barEdge(page, view, 'switch-menu');
				const go = (part) => (view.phone ? part.tap() : part.click());
				const pick = (name) => page.locator('[role="menuitemradio"]:visible, [role="radio"]:visible, dialog[open] .row').filter({ hasText: name });
				await go(open);
				// Every view opens from the switch, and the page is back on the list for the picture.
				for (const [name, test] of [['Compact', 'extra-compact'], ['List', 'up-next-row']]) {
					await go(pick(new RegExp(`^\\s*${name}\\s*$`)));
					await page.locator(`[data-testid="${test}"]`).first().waitFor();
					await page.waitForTimeout(350);
					await go(page.getByRole('button', { name: /^View:/ }));
				}
				await page.waitForTimeout(400);
				await page.mouse.move(1, 1);
			}
		},
		// The bar above the list, with and without a filter.
		'bar-b': barState('bar-b', ''),
		'bar-b-picks': barState('bar-b-picks', '&picks'),
		// Every button of the page answers a tap anywhere within 44px around its middle. Only a neighbour may cut that short.
		...Object.fromEntries(['', '&view=grid', '&more=compact', '&more=small', '&more=pictures', '&picks'].map((q, i) => [`tap-size-${i}`, {
			path: `/watch?marked${q}`,
			answers: watchAnswers(withDropped(WIDE)),
			steps: async (page, view) => {
				await page.locator('.group').first().waitFor({ timeout: 15000 });
				if (!view.phone || view.mode === 'dark') return;
				const small = await page.evaluate(async () => {
					const out = new Map();
					for (const b of document.querySelectorAll('.content button, .content [role="button"], main button')) {
						b.scrollIntoView({ block: 'center' });
						const r = b.getBoundingClientRect();
						if (!r.width || b.closest('[inert]')) continue;
						const x = r.x + r.width / 2, y = r.y + r.height / 2;
						const miss = [[0, -21], [0, 21], [-21, 0], [21, 0]].filter(([dx, dy]) => { const e = document.elementFromPoint(x + dx, y + dy); return !(e && (b === e || b.contains(e) || (e.closest('button') && e.closest('button') !== b))); });
						if (miss.length) out.set(`${b.className} ${(b.getAttribute('aria-label') ?? b.textContent).trim().slice(0, 30)}`, `${Math.round(r.width)}x${Math.round(r.height)} ${JSON.stringify(miss)}`);
					}
					return [...out].slice(0, 12);
				});
				console.log('tap', q || 'list', small.length, JSON.stringify(small));
			}
		}])),
		'chip-tap': {
			...barState('chip-tap', '&picks'),
			steps: async (page, view) => {
				const chips = page.locator('.ui-filter-chip');
				await chips.first().waitFor({ timeout: 15000 });
				await page.evaluate(() => { document.querySelector('.watch-body > .head').scrollIntoView({ block: 'start' }); scrollBy(0, -160); });
				const before = await chips.count();
				const box = await chips.first().boundingBox();
				const out = view.phone ? 9 : 3;
				if (view.phone) await page.touchscreen.tap(box.x + box.width / 2, box.y - out);
				else await page.mouse.click(box.x + box.width / 2, box.y - out);
				await page.waitForTimeout(300);
				const after = await chips.count();
				console.log('chip', view.name, `${box.width}x${box.height}`, `tap ${out}px above it: ${before} to ${after}`);
				if (after !== before - 1) throw new Error('a tap just outside the chip did nothing');
			}
		},
		// The kept-view forms: the opening rows in the View menu, the Settings page, and the question after a pick.
		'pref-a': {
			path: '/watch?marked',
			answers: prefAnswers({ 'watch.view': 'compact', 'watch.open': 'last' }, withDropped(WIDE)),
			steps: openViewMenu
		},
		'pref-a-fixed': {
			path: '/watch?marked',
			answers: prefAnswers({ 'watch.view': 'compact', 'watch.open': 'grid' }, withDropped(WIDE)),
			steps: openViewMenu
		},
		'pref-signin': {
			...pageState(),
			path: '/watch?marked',
			answers: prefAnswers({ 'watch.view': 'small' }, withDropped(WIDE)),
			steps: async (page) => {
				await page.locator('[data-testid="extra-small"]').first().waitFor({ timeout: 15000 });
				await page.evaluate(() => { document.querySelector('.watch-body .head')?.scrollIntoView({ block: 'start' }); scrollBy(0, -160); });
				await page.waitForTimeout(300);
				await page.mouse.move(1, 1);
			}
		},
		'part-movie-cell': { path: '/variant-cell?movies', answers: watchAnswers(), crop: '[data-cards]', steps: async (page) => { await page.locator('[data-movies] [data-testid="movie-cell"]').nth(8).waitFor(); await still(page); } },
		'part-cell': { path: '/variant-cell', answers: watchAnswers(), crop: '[data-cards]', steps: async (page) => { await page.locator('[data-testid="poster-cell"]').nth(9).waitFor(); await page.mouse.move(1, 1); await centred(page); } },
		'part-row': { path: '/variant-row', answers: watchAnswers(), crop: '[data-rows]', steps: async (page) => { await page.locator('[data-testid="up-next-row"]').nth(9).waitFor(); await page.mouse.move(1, 1); } },
		'ready-F': { ...pageState(), answers: watchAnswers(withDropped(SHOWS.map((s, i) => (i ? s : { ...s, next: { ...s.next, state: 'in_library' } })))) }
	};
};
