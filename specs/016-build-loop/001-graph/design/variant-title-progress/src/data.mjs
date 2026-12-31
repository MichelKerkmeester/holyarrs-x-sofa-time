// One made-up dataset for the title page mockups of feature 02.
// The demo server holds the titles and their posters. Every fact below is
// made up, and every picture of the feature reads the same numbers from
// here, against the fixed clock of the picture tool.
export const NOW = '2026-12-28T12:00:00Z';
export const TODAY = '2026-12-28';

// The show: Only Murders in the Building, demo title 12, tmdb 800004.
// 6 seasons of 10 episodes. Against the clock, season 6 has 5 episodes aired
// and 5 still to come, so the show has 55 aired episodes of 60.
// On the server: seasons 1 and 2 complete, season 3 downloading at 62%,
// season 4 with two failed copies, season 6 with its first two episodes.
// Seasons 4 to 6 still have episodes to fetch, so the hero kept its words.
// A specials season of two unaired specials sorts last. Watched: all of
// season 1 and the first three episodes of season 2, so next up is S2 E4.
export const SHOW = {
	id: 12,
	tmdb: '800004',
	name: 'Only Murders in the Building',
	year: 2021,
	network: 'Hulu',
	status: 'Running',
	country: 'US',
	seasons: [
		{ number: 1, episodes: 10, aired: 10, inLibrary: 10, downloading: 0, notOutYet: 0, failed: 0, first: '2021-08-31', last: '2021-10-19' },
		{ number: 2, episodes: 10, aired: 10, inLibrary: 10, downloading: 0, notOutYet: 0, failed: 0, first: '2022-06-28', last: '2022-08-23' },
		{ number: 3, episodes: 10, aired: 10, inLibrary: 0, downloading: 10, notOutYet: 0, failed: 0, first: '2023-08-08', last: '2023-10-03', percent: 62 },
		{ number: 4, episodes: 10, aired: 10, inLibrary: 0, downloading: 0, notOutYet: 0, failed: 2, first: '2024-08-27', last: '2024-10-29' },
		{ number: 5, episodes: 10, aired: 10, inLibrary: 0, downloading: 0, notOutYet: 0, failed: 0, first: '2025-09-09', last: '2025-10-28' },
		{ number: 6, episodes: 10, aired: 5, inLibrary: 2, downloading: 0, notOutYet: 5, failed: 0, first: '2026-12-08', last: '2027-01-26' },
		{ number: 0, episodes: 2, aired: 0, inLibrary: 0, downloading: 0, notOutYet: 2, failed: 0, first: '2027-02-02', last: '2027-02-09' }
	],
	// One play per watched episode: season, episode, the day it was watched.
	plays: [
		{ season: 1, episode: 1, at: '2021-09-04' },
		{ season: 1, episode: 2, at: '2021-09-11' },
		{ season: 1, episode: 3, at: '2021-09-18' },
		{ season: 1, episode: 4, at: '2021-09-25' },
		{ season: 1, episode: 5, at: '2021-10-02' },
		{ season: 1, episode: 6, at: '2021-10-09' },
		{ season: 1, episode: 7, at: '2021-10-16' },
		{ season: 1, episode: 8, at: '2021-10-23' },
		{ season: 1, episode: 9, at: '2021-10-30' },
		{ season: 1, episode: 10, at: '2021-11-06' },
		{ season: 2, episode: 1, at: '2026-12-26' },
		{ season: 2, episode: 2, at: '2026-12-27' },
		{ season: 2, episode: 3, at: '2026-12-28' }
	]
};

export const airedOf = (s) => s.seasons.filter((x) => x.number > 0).reduce((n, x) => n + x.aired, 0);
export const episodesOf = (s) => s.seasons.filter((x) => x.number > 0).reduce((n, x) => n + x.episodes, 0);
export const inLibraryOf = (s) => s.seasons.filter((x) => x.number > 0).reduce((n, x) => n + x.inLibrary, 0);
export const watchedOf = (s) => s.plays.length;

// The movie not out yet: Dune: Part Three, tmdb 900026, not in the Library.
// In cinemas since 15 Dec 2026, no digital or disc date, so the button reads
// Download when released. The cast names are the public actors the demo
// server already serves for the other Dune titles.
export const MOVIE = {
	tmdb: '900026',
	name: 'Dune: Part Three',
	year: 2026,
	runtime: 151,
	rating: 'PG-13',
	score: 7.9,
	votes: 12840,
	tagline: 'The epic conclusion.',
	overview: 'Paul Atreides faces the consequences of his reign, and the story of his family comes to its end.',
	genres: ['Science Fiction', 'Drama', 'Action'],
	country: 'US',
	dates: { theaters: '2026-12-15' },
	cast: [
		{ name: 'Timothée Chalamet', character: 'Paul Atreides', id: '30614' },
		{ name: 'Zendaya', character: 'Chani', id: '224513' },
		{ name: 'Rebecca Ferguson', character: 'Lady Jessica', id: '3' },
		{ name: 'Florence Pugh', character: 'Princess Irulan', id: '543530' },
		{ name: 'Javier Bardem', character: 'Stilgar', id: '7499' },
		{ name: 'Josh Brolin', character: 'Gurney Halleck', id: '32' }
	],
	extras: [
		{ source: 'imdb', value: 7.9, max: 10, votes: 12840 },
		{ source: 'rt_critics', value: 92, max: 100, votes: 318 }
	]
};

// The released movie: Blade Runner 2049, tmdb 900011, not in the Library.
// Its digital date is long past, so the button reads Download.
export const RELEASED = { tmdb: '900011', name: 'Blade Runner 2049' };

// Outside scores for the show tiles.
export const SHOW_EXTRAS = [
	{ source: 'imdb', value: 8.2, max: 10, votes: 96400 },
	{ source: 'rt_critics', value: 95, max: 100, votes: 212 }
];

// The HolyArrs reviews answer of the show: one score out of 10 with votes and
// two made-up reviews from the made-up accounts, so the shelf the tile links
// to has content.
export const SHOW_REVIEWS = {
	source: 'tmdb',
	sources: [{ id: 'tmdb', name: 'TMDB', orders: ['newest'] }],
	order: 'newest',
	score: 8.1,
	votes: 412,
	reviews: [
		{ author: 'demo.member', date: '2026-12-20', rating: 9, text: 'The case of the week is thin, but the three of them carry it. Season 6 starts strong.' },
		{ author: 'demo.owner', date: '2026-12-26', rating: 8, text: 'Comfort viewing with a mystery on top. The building itself is the best character.' }
	],
	page: 1,
	pages: 1
};

// Outside scores of the released movie, made up like the rest.
export const RELEASED_EXTRAS = [
	{ source: 'imdb', value: 8.1, max: 10, votes: 540000 },
	{ source: 'rt_critics', value: 88, max: 100, votes: 431 }
];

// Season facts as the title record of the show carries them, with the aired
// counts this phase adds: aired_in_library is how many aired episodes are on
// the server. Every episode on the server here has aired, so it never counts
// more than in_library.
export function showSeasonFacts() {
	return SHOW.seasons.map((s) => ({
		number: s.number,
		name: s.number === 0 ? 'Specials' : `Season ${s.number}`,
		keep_up_to_date: false,
		episodes: s.episodes,
		aired: s.aired,
		aired_in_library: Math.min(s.inLibrary, s.aired),
		in_library: s.inLibrary,
		missing: Math.max(s.aired - s.inLibrary - s.downloading, 0),
		better_wanted: 0,
		not_out_yet: s.notOutYet,
		kept: 0,
		off: s.episodes - s.inLibrary - s.downloading,
		downloading: s.downloading,
		failed: s.failed ?? 0
	}));
}

// GET /api/v1/titles/12 with the made-up season facts. The totals stay the
// fields the real answer has; the aired count is summed from the seasons.
// The folder paths are made up, so no machine path reaches a picture.
export async function showTitleAnswer({ real }) {
	const r = await real();
	if (!r) return r;
	const seasons = showSeasonFacts();
	const regular = seasons.filter((s) => s.number > 0);
	const inLibrary = seasons.reduce((n, s) => n + s.in_library, 0);
	const downloading = seasons.reduce((n, s) => n + s.downloading, 0);
	const notOutYet = seasons.reduce((n, s) => n + s.not_out_yet, 0);
	const aired = regular.reduce((n, s) => n + s.aired, 0);
	const airedInLibrary = regular.reduce((n, s) => n + s.aired_in_library, 0);
	const folder = '/media/tv/Only Murders in the Building (2021)';
	return {
		...r,
		folder_path: folder,
		versions: (r.versions ?? []).map((v) => ({ ...v, folder_path: folder })),
		show: {
			...r.show,
			seasons,
			episodes: seasons.reduce((n, s) => n + s.episodes, 0),
			aired,
			aired_in_library: airedInLibrary,
			in_library: inLibrary,
			downloading,
			not_out_yet: notOutYet,
			missing: Math.max(aired - inLibrary - downloading, 0),
			failed: seasons.reduce((n, s) => n + (s.failed ?? 0), 0)
		}
	};
}

// One made-up trailer per title, so the Trailer button of the action row
// shows. The key never loads anywhere: the trailer cards of the mockup use
// the title's own art (see the TitleTrailers copy under src/app).
const VIDEOS = [{ key: 'trailer0001', name: 'Trailer', type: 'Trailer', official: true, language: 'en' }];

// GET /api/v1/metadata/show/800004 (also with ?region=): country and network
// added, the next episode computed against the fixed clock. The answer wraps
// its body in status and json, because the body itself carries a status word.
export async function showMetadataAnswer({ real }) {
	const r = await real();
	if (!r) return r;
	return {
		status: 200,
		json: {
			...r,
			seasons: (r.seasons ?? []).map((x, i) => ({ ...x, art: seasonArt(r.backdrop, i) })),
			origin_country: [SHOW.country],
			network: SHOW.network,
			streaming: [{ id: 11, name: 'Hulu' }],
			videos: VIDEOS,
			next_episode: { season: 6, episode: 6, name: 'London Bridges', air_date: '2026-12-29' }
		}
	};
}

// GET /api/v1/extras/show/800004: the outside scores of the tiles.
export function showExtrasAnswer() {
	return { scores: SHOW_EXTRAS, backgrounds: [] };
}

// GET /api/v1/metadata/show/800004/reviews: the HolyArrs reviews score.
export function showReviewsAnswer() {
	return SHOW_REVIEWS;
}

// GET /api/v1/metadata/movie/900026 (also with ?region=): the made-up facts
// of the movie not out yet. The demo server holds its poster and backdrop.
// The answer wraps its body in status and json, because the body itself
// carries a status word.
export async function movieMetadataAnswer({ real }) {
	const r = await real();
	if (!r) return r;
	return {
		status: 200,
		json: {
			...r,
			name: MOVIE.name,
			year: MOVIE.year,
			overview: MOVIE.overview,
			tagline: MOVIE.tagline,
			runtime_minutes: MOVIE.runtime,
			rating: MOVIE.rating,
			score: MOVIE.score,
			votes: MOVIE.votes,
			genres: MOVIE.genres,
			origin_country: [MOVIE.country],
			status: 'Released',
			dates: MOVIE.dates,
			people: MOVIE.cast.map((c) => ({ name: c.name, character: c.character, id: c.id })),
			videos: VIDEOS,
			streaming: []
		}
	};
}

// GET /api/v1/titles/lookup?term=tmdb:900026: the same facts as a lookup.
// No digital or disc date, so the button reads Download when released.
// Other lookups pass through untouched.
export async function movieLookupAnswer({ real, url }) {
	const r = await real();
	if (!r || !url.search.includes('900026')) return r;
	const m = r.movies?.[0];
	if (!m) return r;
	return {
		...r,
		movies: [
			{
				...m,
				name: MOVIE.name,
				year: MOVIE.year,
				overview: MOVIE.overview,
				runtime: MOVIE.runtime,
				score: MOVIE.score,
				votes: MOVIE.votes,
				genres: MOVIE.genres,
				cinema_date: '2026-12-15T00:00:00Z'
			}
		]
	};
}

// GET /api/v1/extras/movie/900026: the outside scores of the movie tiles.
export function movieExtrasAnswer() {
	return { scores: MOVIE.extras, backgrounds: [] };
}

// GET /api/v1/extras/movie/900011: the outside scores of the released movie.
export function releasedExtrasAnswer() {
	return { scores: RELEASED_EXTRAS, backgrounds: [] };
}

// GET /api/v1/metadata/movie/900011: the real answer plus the made-up trailer,
// so the Trailer button of the row shows. Wrapped in status and json because
// the body itself carries a status word.
export async function releasedMetadataAnswer({ real }) {
	const r = await real();
	if (!r) return r;
	return { status: 200, json: { ...r, videos: VIDEOS } };
}

// GET /api/v1/auth/me as the made-up member, who may ask but not manage.
export async function memberMeAnswer({ real }) {
	const r = await real();
	if (!r) return r;
	return { ...r, name: 'demo.member', role: 'member', perms: ['ask'] };
}

// GET /api/v1/library-folders with made-up paths, so no machine path reaches
// a picture.
export async function foldersAnswer({ real }) {
	const r = await real();
	if (!r) return r;
	const paths = { Movies: '/media/movies', 'TV shows': '/media/tv', Music: '/media/music' };
	return {
		...r,
		library_folders: (r.library_folders ?? []).map((f) => ({ ...f, path: paths[f.label] ?? '/media/other' }))
	};
}

// ---- Phase 003: the movie button states and the one-tap add ----

// Outside scores of the owned movies, made up like the rest. One set per
// title, so every picture of the same movie reads the same numbers.
export const DUNE_EXTRAS = [
	{ source: 'imdb', value: 8.0, max: 10, votes: 520000 },
	{ source: 'rt_critics', value: 90, max: 100, votes: 480 }
];
export const PARASITE_EXTRAS = [
	{ source: 'imdb', value: 8.5, max: 10, votes: 900000 },
	{ source: 'rt_critics', value: 99, max: 100, votes: 510 }
];
export const SPIRITED_EXTRAS = [
	{ source: 'imdb', value: 8.6, max: 10, votes: 800000 },
	{ source: 'rt_critics', value: 97, max: 100, votes: 300 }
];
export const TOY2_EXTRAS = [
	{ source: 'imdb', value: 7.9, max: 10, votes: 600000 },
	{ source: 'rt_critics', value: 100, max: 100, votes: 250 }
];
export const MARTY_EXTRAS = [
	{ source: 'imdb', value: 7.2, max: 10, votes: 45000 },
	{ source: 'rt_critics', value: 78, max: 100, votes: 320 }
];

const extrasAnswer = (scores) => () => ({ scores, backgrounds: [] });
export const duneExtrasAnswer = extrasAnswer(DUNE_EXTRAS);
export const parasiteExtrasAnswer = extrasAnswer(PARASITE_EXTRAS);
export const spiritedExtrasAnswer = extrasAnswer(SPIRITED_EXTRAS);
export const toy2ExtrasAnswer = extrasAnswer(TOY2_EXTRAS);
export const martyExtrasAnswer = extrasAnswer(MARTY_EXTRAS);

// The real title answer with made-up folder paths, so no machine path
// reaches a picture.
function withFolder(r, folder) {
	return {
		...r,
		folder_path: folder,
		versions: (r.versions ?? []).map((v) => ({ ...v, folder_path: folder }))
	};
}

// GET /api/v1/titles/2 (Dune): owned, the file is on the server.
export async function duneTitleAnswer({ real }) {
	const r = await real();
	if (!r) return r;
	return withFolder(r, '/media/movies/Dune (2021)');
}

// GET /api/v1/titles/9 (Parasite): a download at 62 percent, no file yet.
export async function parasiteTitleAnswer({ real }) {
	const r = await real();
	if (!r) return r;
	return {
		...withFolder(r, '/media/movies/Parasite (2019)'),
		slots: [
			{ id: 91, version: 'Main', version_id: 91, state: 'downloading', state_label: 'Downloading', reason: '', file: null, download: { active: true, progress: 0.62 } }
		]
	};
}

// GET /api/v1/titles/10 (Spirited Away): no file yet, a held release with a
// reason, so the button reads Looking for a release with the reason as hint.
export async function spiritedTitleAnswer({ real }) {
	const r = await real();
	if (!r) return r;
	return {
		...withFolder(r, '/media/movies/Spirited Away (2002)'),
		slots: [
			{ id: 101, version: 'Main', version_id: 101, state: 'held', state_label: 'Held', reason: 'No release fits the Pick rules yet', file: null }
		]
	};
}

// GET /api/v1/titles/4 (Toy Story 2): a failed download, no file.
export async function toy2TitleAnswer({ real }) {
	const r = await real();
	if (!r) return r;
	return {
		...withFolder(r, '/media/movies/Toy Story 2 (1999)'),
		slots: [
			{ id: 41, version: 'Main', version_id: 41, state: 'failed', state_label: 'Failed', reason: '', file: null }
		]
	};
}

// The title the one-tap add creates: Dune: Part Three as demo title 30, no
// file and no download yet, so the sheet offers Undo. Wanted slot as the
// demo server writes it, with the gate reason in the reason field.
export const CREATED = {
	id: 30,
	kind: 'movie',
	name: MOVIE.name,
	provider_name: MOVIE.name,
	custom_name: false,
	year: MOVIE.year,
	overview: MOVIE.overview,
	original_language: 'en',
	ids: { imdb: 'tt0900026', tmdb: MOVIE.tmdb },
	keep_up_to_date: true,
	why_added: 'by_hand',
	release_gate: 'released',
	gate_delay_days: 0,
	gate_driver: 'digital',
	gate_opens_at: null,
	cinema_date: '2026-12-15T00:00:00Z',
	digital_date: null,
	physical_date: null,
	refreshed_at: NOW,
	stage: 'in_cinemas',
	gate_open: false,
	gate_reason: 'The gate opens on the first digital or disc date. No date is set yet.',
	library_folder_id: 1,
	folder_path: '/media/movies/Dune: Part Three (2026)',
	pick_rules_id: 1,
	pick_rules_name: 'Standard',
	artwork: [],
	backdrop: null,
	genres: MOVIE.genres,
	runtime_minutes: MOVIE.runtime,
	rating: MOVIE.rating,
	people: [],
	score: MOVIE.score,
	votes: MOVIE.votes,
	tags: [],
	added_at: NOW,
	size_bytes: 0,
	last_activity: null,
	versions: [
		{ id: 30, label: 'Main', main: true, pick_rules_id: 1, pick_rules_name: 'Standard', library_folder_id: 1, folder_path: '/media/movies/Dune: Part Three (2026)', keep_up_to_date: true, edition: '', audio_languages: [], look_only: false, new_episodes: 'follow' }
	],
	slots: [
		{ id: 300, version: 'Main', version_id: 30, state: 'wanted', state_label: 'Missing', reason: 'release gate: searching from the first digital or disc date', file: null }
	],
	asks: []
};

// POST /api/v1/titles in one-tap mode: the created title at once.
export function postTitlesAnswer() {
	return { status: 201, json: { title: CREATED, job_id: 1 } };
}

// GET /api/v1/titles/30: the created title, read by the page and before Undo.
export function createdTitleAnswer() {
	return CREATED;
}

// PUT /api/v1/titles/30: a sheet change saves on the created title.
export function putCreatedAnswer({ body }) {
	const patch = {};
	if (typeof body?.pick_rules_id === 'number') patch.pick_rules_id = body.pick_rules_id;
	if (typeof body?.release_gate === 'string') patch.release_gate = body.release_gate;
	return { status: 200, json: { title: { ...CREATED, ...patch }, changes: [] } };
}

// POST /api/v1/titles/30/delete: Undo removes the empty add.
export function deleteCreatedAnswer() {
	return { status: 200, json: { active_downloads: 0 } };
}

// DELETE /api/v1/titles/30/follow: Undo takes back the follow the add made.
export function deleteFollowAnswer() {
	return { status: 200, json: { title_id: 30, following: false } };
}

// POST /api/v1/titles answering 409: a storage group leaves the folder
// choice to the person, so the full add form opens.
export function postTitlesConflictAnswer() {
	return {
		status: 409,
		json: {
			storage_group: 'Films',
			choices: [
				{ id: 1, path: '/media/movies', label: 'Movies', free_space: 0 },
				{ id: 4, path: '/media/films', label: 'Films', free_space: 0 }
			]
		}
	};
}

// GET /api/v1/library-folders with a second movie folder of the Films group.
export async function foldersGroupAnswer({ real }) {
	const r = await foldersAnswer({ real });
	if (!r) return r;
	return {
		...r,
		library_folders: [
			...(r.library_folders ?? []),
			{ id: 4, path: '/media/films', kind: 'movie', label: 'Films', default_pick_rules_id: null, free_space: 0, health: 'ok', health_reason: '', health_checked_at: NOW, copies_expected: false, new_title_tags: [], only_tagged_sources: false, new_title_audio: [], look_only: false, flat: false, process_recipe: {}, storage_group: 'Films' }
		]
	};
}

// GET /api/v1/auth/me as the made-up Kid: may ask, and an age rating limit.
export async function kidMeAnswer({ real }) {
	const r = await real();
	if (!r) return r;
	return { ...r, name: 'demo.kid', role: 'member', perms: ['ask'], max_rating: 'PG-13' };
}

// The movie not out yet at all: Marty Supreme, tmdb 900027, not in the
// Library. No title in the demo data is not out yet, so its cinema date is
// made up (14 Jan 2027) and there is no digital or disc date. The year stays
// the real one.
export const MARTY = { tmdb: '900027', name: 'Marty Supreme', cinema: '2027-01-14T00:00:00Z' };

// GET /api/v1/metadata/movie/900027: the real answer, the made-up cinema
// date and the made-up trailer. Wrapped in status and json because the body
// itself carries a status word.
export async function martyMetadataAnswer({ real }) {
	const r = await real();
	if (!r) return r;
	return { status: 200, json: { ...r, dates: { theaters: '2027-01-14' }, videos: VIDEOS } };
}

// GET /api/v1/titles/lookup?term=tmdb:900027: the same made-up cinema date,
// no digital or disc date. Other lookups pass through untouched.
export async function martyLookupAnswer({ real, url }) {
	const r = await real();
	if (!r || !url.search.includes('900027')) return r;
	const m = r.movies?.[0];
	if (!m) return r;
	return { ...r, movies: [{ ...m, cinema_date: MARTY.cinema, digital_date: null, physical_date: null }] };
}

// ---- Phase 004: season cards and episode rows ----

// The episodes of the show, read once with files=1. Names, air days and
// runtimes are the real demo answer. The slot states are made up and agree
// with the season facts above: seasons 1 and 2 on the server, season 3
// downloading, season 4 with two failed copies, season 6 with its first two
// episodes on the server and the rest to fetch or not aired yet.
export const EPISODES = [
	{"id": 100, "season": 1, "episode": 1, "name": "True Crime", "air_day": "2021-08-31", "air_date": "2021-08-31T01:00:00Z", "runtime": 33, "runtime_minutes": 33, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004101"}, "slots": [{"id": 6000, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7000, "file_missing": false, "file": {"ID": 7000, "RelativePath": "Season 1/E01.mkv", "Size": 350000000, "AddedAt": "2021-08-31T02:00:00Z"}}]},
	{"id": 101, "season": 1, "episode": 2, "name": "Who Is Tim Kono?", "air_day": "2021-08-31", "air_date": "2021-08-31T01:00:00Z", "runtime": 29, "runtime_minutes": 29, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004102"}, "slots": [{"id": 6001, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7001, "file_missing": false, "file": {"ID": 7001, "RelativePath": "Season 1/E02.mkv", "Size": 351000000, "AddedAt": "2021-08-31T02:00:00Z"}}]},
	{"id": 102, "season": 1, "episode": 3, "name": "How Well Do You Know Your Neighbors?", "air_day": "2021-08-31", "air_date": "2021-08-31T01:00:00Z", "runtime": 35, "runtime_minutes": 35, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004103"}, "slots": [{"id": 6002, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7002, "file_missing": false, "file": {"ID": 7002, "RelativePath": "Season 1/E03.mkv", "Size": 352000000, "AddedAt": "2021-08-31T02:00:00Z"}}]},
	{"id": 103, "season": 1, "episode": 4, "name": "The Sting", "air_day": "2021-09-07", "air_date": "2021-09-07T01:00:00Z", "runtime": 33, "runtime_minutes": 33, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004104"}, "slots": [{"id": 6003, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7003, "file_missing": false, "file": {"ID": 7003, "RelativePath": "Season 1/E04.mkv", "Size": 353000000, "AddedAt": "2021-09-07T02:00:00Z"}}]},
	{"id": 104, "season": 1, "episode": 5, "name": "Twist", "air_day": "2021-09-14", "air_date": "2021-09-14T01:00:00Z", "runtime": 26, "runtime_minutes": 26, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004105"}, "slots": [{"id": 6004, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7004, "file_missing": false, "file": {"ID": 7004, "RelativePath": "Season 1/E05.mkv", "Size": 354000000, "AddedAt": "2021-09-14T02:00:00Z"}}]},
	{"id": 105, "season": 1, "episode": 6, "name": "To Protect and Serve", "air_day": "2021-09-21", "air_date": "2021-09-21T01:00:00Z", "runtime": 32, "runtime_minutes": 32, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004106"}, "slots": [{"id": 6005, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7005, "file_missing": false, "file": {"ID": 7005, "RelativePath": "Season 1/E06.mkv", "Size": 355000000, "AddedAt": "2021-09-21T02:00:00Z"}}]},
	{"id": 106, "season": 1, "episode": 7, "name": "The Boy from 6B", "air_day": "2021-09-28", "air_date": "2021-09-28T01:00:00Z", "runtime": 31, "runtime_minutes": 31, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004107"}, "slots": [{"id": 6006, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7006, "file_missing": false, "file": {"ID": 7006, "RelativePath": "Season 1/E07.mkv", "Size": 356000000, "AddedAt": "2021-09-28T02:00:00Z"}}]},
	{"id": 107, "season": 1, "episode": 8, "name": "Fan Fiction", "air_day": "2021-10-05", "air_date": "2021-10-05T01:00:00Z", "runtime": 31, "runtime_minutes": 31, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004108"}, "slots": [{"id": 6007, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7007, "file_missing": false, "file": {"ID": 7007, "RelativePath": "Season 1/E08.mkv", "Size": 357000000, "AddedAt": "2021-10-05T02:00:00Z"}}]},
	{"id": 108, "season": 1, "episode": 9, "name": "Double Time", "air_day": "2021-10-12", "air_date": "2021-10-12T01:00:00Z", "runtime": 32, "runtime_minutes": 32, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004109"}, "slots": [{"id": 6008, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7008, "file_missing": false, "file": {"ID": 7008, "RelativePath": "Season 1/E09.mkv", "Size": 358000000, "AddedAt": "2021-10-12T02:00:00Z"}}]},
	{"id": 109, "season": 1, "episode": 10, "name": "Open and Shut", "air_day": "2021-10-19", "air_date": "2021-10-19T01:00:00Z", "runtime": 36, "runtime_minutes": 36, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004110"}, "slots": [{"id": 6009, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7009, "file_missing": false, "file": {"ID": 7009, "RelativePath": "Season 1/E10.mkv", "Size": 359000000, "AddedAt": "2021-10-19T02:00:00Z"}}]},
	{"id": 110, "season": 2, "episode": 1, "name": "Persons of Interest", "air_day": "2022-06-28", "air_date": "2022-06-28T01:00:00Z", "runtime": 36, "runtime_minutes": 36, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004201"}, "slots": [{"id": 6010, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7010, "file_missing": false, "file": {"ID": 7010, "RelativePath": "Season 2/E01.mkv", "Size": 360000000, "AddedAt": "2022-06-28T02:00:00Z"}}]},
	{"id": 111, "season": 2, "episode": 2, "name": "Framed", "air_day": "2022-06-28", "air_date": "2022-06-28T01:00:00Z", "runtime": 35, "runtime_minutes": 35, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004202"}, "slots": [{"id": 6011, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7011, "file_missing": false, "file": {"ID": 7011, "RelativePath": "Season 2/E02.mkv", "Size": 361000000, "AddedAt": "2022-06-28T02:00:00Z"}}]},
	{"id": 112, "season": 2, "episode": 3, "name": "The Last Day of Bunny Folger", "air_day": "2022-07-05", "air_date": "2022-07-05T01:00:00Z", "runtime": 31, "runtime_minutes": 31, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004203"}, "slots": [{"id": 6012, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7012, "file_missing": false, "file": {"ID": 7012, "RelativePath": "Season 2/E03.mkv", "Size": 362000000, "AddedAt": "2022-07-05T02:00:00Z"}}]},
	{"id": 113, "season": 2, "episode": 4, "name": "Here's Looking at You", "air_day": "2022-07-12", "air_date": "2022-07-12T01:00:00Z", "runtime": 37, "runtime_minutes": 37, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004204"}, "slots": [{"id": 6013, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7013, "file_missing": false, "file": {"ID": 7013, "RelativePath": "Season 2/E04.mkv", "Size": 363000000, "AddedAt": "2022-07-12T02:00:00Z"}}]},
	{"id": 114, "season": 2, "episode": 5, "name": "The Tell", "air_day": "2022-07-19", "air_date": "2022-07-19T01:00:00Z", "runtime": 35, "runtime_minutes": 35, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004205"}, "slots": [{"id": 6014, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7014, "file_missing": false, "file": {"ID": 7014, "RelativePath": "Season 2/E05.mkv", "Size": 364000000, "AddedAt": "2022-07-19T02:00:00Z"}}]},
	{"id": 115, "season": 2, "episode": 6, "name": "Performance Review", "air_day": "2022-07-26", "air_date": "2022-07-26T01:00:00Z", "runtime": 33, "runtime_minutes": 33, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004206"}, "slots": [{"id": 6015, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7015, "file_missing": false, "file": {"ID": 7015, "RelativePath": "Season 2/E06.mkv", "Size": 365000000, "AddedAt": "2022-07-26T02:00:00Z"}}]},
	{"id": 116, "season": 2, "episode": 7, "name": "Flipping the Pieces", "air_day": "2022-08-02", "air_date": "2022-08-02T01:00:00Z", "runtime": 32, "runtime_minutes": 32, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004207"}, "slots": [{"id": 6016, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7016, "file_missing": false, "file": {"ID": 7016, "RelativePath": "Season 2/E07.mkv", "Size": 366000000, "AddedAt": "2022-08-02T02:00:00Z"}}]},
	{"id": 117, "season": 2, "episode": 8, "name": "Hello, Darkness", "air_day": "2022-08-09", "air_date": "2022-08-09T01:00:00Z", "runtime": 30, "runtime_minutes": 30, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004208"}, "slots": [{"id": 6017, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7017, "file_missing": false, "file": {"ID": 7017, "RelativePath": "Season 2/E08.mkv", "Size": 367000000, "AddedAt": "2022-08-09T02:00:00Z"}}]},
	{"id": 118, "season": 2, "episode": 9, "name": "Sparring Partners", "air_day": "2022-08-16", "air_date": "2022-08-16T01:00:00Z", "runtime": 29, "runtime_minutes": 29, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004209"}, "slots": [{"id": 6018, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7018, "file_missing": false, "file": {"ID": 7018, "RelativePath": "Season 2/E09.mkv", "Size": 368000000, "AddedAt": "2022-08-16T02:00:00Z"}}]},
	{"id": 119, "season": 2, "episode": 10, "name": "I Know Who Did It", "air_day": "2022-08-23", "air_date": "2022-08-23T01:00:00Z", "runtime": 38, "runtime_minutes": 38, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004210"}, "slots": [{"id": 6019, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7019, "file_missing": false, "file": {"ID": 7019, "RelativePath": "Season 2/E10.mkv", "Size": 369000000, "AddedAt": "2022-08-23T02:00:00Z"}}]},
	{"id": 120, "season": 3, "episode": 1, "name": "The Show Must...", "air_day": "2023-08-08", "air_date": "2023-08-08T01:00:00Z", "runtime": 37, "runtime_minutes": 37, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004301"}, "slots": [{"id": 6020, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "downloading", "state_label": "Downloading"}]},
	{"id": 121, "season": 3, "episode": 2, "name": "The Beat Goes On", "air_day": "2023-08-08", "air_date": "2023-08-08T01:00:00Z", "runtime": 34, "runtime_minutes": 34, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004302"}, "slots": [{"id": 6021, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "downloading", "state_label": "Downloading"}]},
	{"id": 122, "season": 3, "episode": 3, "name": "Grab Your Hankies", "air_day": "2023-08-15", "air_date": "2023-08-15T01:00:00Z", "runtime": 39, "runtime_minutes": 39, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004303"}, "slots": [{"id": 6022, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "downloading", "state_label": "Downloading"}]},
	{"id": 123, "season": 3, "episode": 4, "name": "The White Room", "air_day": "2023-08-22", "air_date": "2023-08-22T01:00:00Z", "runtime": 35, "runtime_minutes": 35, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004304"}, "slots": [{"id": 6023, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "downloading", "state_label": "Downloading"}]},
	{"id": 124, "season": 3, "episode": 5, "name": "Ah, Love!", "air_day": "2023-08-29", "air_date": "2023-08-29T01:00:00Z", "runtime": 36, "runtime_minutes": 36, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004305"}, "slots": [{"id": 6024, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "downloading", "state_label": "Downloading"}]},
	{"id": 125, "season": 3, "episode": 6, "name": "Ghost Light", "air_day": "2023-09-05", "air_date": "2023-09-05T01:00:00Z", "runtime": 34, "runtime_minutes": 34, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004306"}, "slots": [{"id": 6025, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "downloading", "state_label": "Downloading"}]},
	{"id": 126, "season": 3, "episode": 7, "name": "CoBro", "air_day": "2023-09-12", "air_date": "2023-09-12T01:00:00Z", "runtime": 36, "runtime_minutes": 36, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004307"}, "slots": [{"id": 6026, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "downloading", "state_label": "Downloading"}]},
	{"id": 127, "season": 3, "episode": 8, "name": "Sitzprobe", "air_day": "2023-09-19", "air_date": "2023-09-19T01:00:00Z", "runtime": 39, "runtime_minutes": 39, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004308"}, "slots": [{"id": 6027, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "downloading", "state_label": "Downloading"}]},
	{"id": 128, "season": 3, "episode": 9, "name": "Thirty", "air_day": "2023-09-26", "air_date": "2023-09-26T01:00:00Z", "runtime": 38, "runtime_minutes": 38, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004309"}, "slots": [{"id": 6028, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "downloading", "state_label": "Downloading"}]},
	{"id": 129, "season": 3, "episode": 10, "name": "Opening Night", "air_day": "2023-10-03", "air_date": "2023-10-03T01:00:00Z", "runtime": 38, "runtime_minutes": 38, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004310"}, "slots": [{"id": 6029, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "downloading", "state_label": "Downloading"}]},
	{"id": 130, "season": 4, "episode": 1, "name": "Once Upon a Time in the West", "air_day": "2024-08-27", "air_date": "2024-08-27T01:00:00Z", "runtime": 39, "runtime_minutes": 39, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004401"}, "slots": [{"id": 6030, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "failed", "state_label": "Failed"}]},
	{"id": 131, "season": 4, "episode": 2, "name": "Gates of Heaven", "air_day": "2024-09-03", "air_date": "2024-09-03T01:00:00Z", "runtime": 36, "runtime_minutes": 36, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004402"}, "slots": [{"id": 6031, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "failed", "state_label": "Failed"}]},
	{"id": 132, "season": 4, "episode": 3, "name": "Two for the Road", "air_day": "2024-09-10", "air_date": "2024-09-10T01:00:00Z", "runtime": 40, "runtime_minutes": 40, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004403"}, "slots": [{"id": 6032, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 133, "season": 4, "episode": 4, "name": "The Stunt Man", "air_day": "2024-09-17", "air_date": "2024-09-17T01:00:00Z", "runtime": 35, "runtime_minutes": 35, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004404"}, "slots": [{"id": 6033, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 134, "season": 4, "episode": 5, "name": "Adaptation", "air_day": "2024-09-24", "air_date": "2024-09-24T01:00:00Z", "runtime": 34, "runtime_minutes": 34, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004405"}, "slots": [{"id": 6034, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 135, "season": 4, "episode": 6, "name": "Blow-Up", "air_day": "2024-10-01", "air_date": "2024-10-01T01:00:00Z", "runtime": 34, "runtime_minutes": 34, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004406"}, "slots": [{"id": 6035, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 136, "season": 4, "episode": 7, "name": "Valley of the Dolls", "air_day": "2024-10-08", "air_date": "2024-10-08T01:00:00Z", "runtime": 40, "runtime_minutes": 40, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004407"}, "slots": [{"id": 6036, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 137, "season": 4, "episode": 8, "name": "Lifeboat", "air_day": "2024-10-15", "air_date": "2024-10-15T01:00:00Z", "runtime": 37, "runtime_minutes": 37, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004408"}, "slots": [{"id": 6037, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 138, "season": 4, "episode": 9, "name": "Escape From Planet Klongo", "air_day": "2024-10-22", "air_date": "2024-10-22T01:00:00Z", "runtime": 35, "runtime_minutes": 35, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004409"}, "slots": [{"id": 6038, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 139, "season": 4, "episode": 10, "name": "My Best Friend's Wedding", "air_day": "2024-10-29", "air_date": "2024-10-29T01:00:00Z", "runtime": 36, "runtime_minutes": 36, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004410"}, "slots": [{"id": 6039, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 140, "season": 5, "episode": 1, "name": "Nail in the Coffin", "air_day": "2025-09-09", "air_date": "2025-09-09T01:00:00Z", "runtime": 39, "runtime_minutes": 39, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004501"}, "slots": [{"id": 6040, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 141, "season": 5, "episode": 2, "name": "After You", "air_day": "2025-09-09", "air_date": "2025-09-09T01:00:00Z", "runtime": 32, "runtime_minutes": 32, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004502"}, "slots": [{"id": 6041, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 142, "season": 5, "episode": 3, "name": "Rigor", "air_day": "2025-09-09", "air_date": "2025-09-09T01:00:00Z", "runtime": 37, "runtime_minutes": 37, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004503"}, "slots": [{"id": 6042, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 143, "season": 5, "episode": 4, "name": "Dirty Birds", "air_day": "2025-09-16", "air_date": "2025-09-16T01:00:00Z", "runtime": 37, "runtime_minutes": 37, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004504"}, "slots": [{"id": 6043, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 144, "season": 5, "episode": 5, "name": "Tongue Tied", "air_day": "2025-09-23", "air_date": "2025-09-23T01:00:00Z", "runtime": 36, "runtime_minutes": 36, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004505"}, "slots": [{"id": 6044, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 145, "season": 5, "episode": 6, "name": "Flatbush", "air_day": "2025-09-30", "air_date": "2025-09-30T01:00:00Z", "runtime": 38, "runtime_minutes": 38, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004506"}, "slots": [{"id": 6045, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 146, "season": 5, "episode": 7, "name": "Silver Alert", "air_day": "2025-10-07", "air_date": "2025-10-07T01:00:00Z", "runtime": 37, "runtime_minutes": 37, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004507"}, "slots": [{"id": 6046, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 147, "season": 5, "episode": 8, "name": "Cuckoo Chicks", "air_day": "2025-10-14", "air_date": "2025-10-14T01:00:00Z", "runtime": 40, "runtime_minutes": 40, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004508"}, "slots": [{"id": 6047, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 148, "season": 5, "episode": 9, "name": "LESTR", "air_day": "2025-10-21", "air_date": "2025-10-21T01:00:00Z", "runtime": 35, "runtime_minutes": 35, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004509"}, "slots": [{"id": 6048, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 149, "season": 5, "episode": 10, "name": "The House Always...", "air_day": "2025-10-28", "air_date": "2025-10-28T01:00:00Z", "runtime": 40, "runtime_minutes": 40, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004510"}, "slots": [{"id": 6049, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 150, "season": 6, "episode": 1, "name": "The Changing of the Guard", "air_day": "2026-12-08", "air_date": "2026-12-08T01:00:00Z", "runtime": 38, "runtime_minutes": 38, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004601"}, "slots": [{"id": 6050, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7050, "file_missing": false, "file": {"ID": 7050, "RelativePath": "Season 6/E01.mkv", "Size": 400000000, "AddedAt": "2026-12-08T02:00:00Z"}}]},
	{"id": 151, "season": 6, "episode": 2, "name": "The Girls with the Curls", "air_day": "2026-12-08", "air_date": "2026-12-08T01:00:00Z", "runtime": 36, "runtime_minutes": 36, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004602"}, "slots": [{"id": 6051, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "in_library", "state_label": "In library", "file_id": 7051, "file_missing": false, "file": {"ID": 7051, "RelativePath": "Season 6/E02.mkv", "Size": 401000000, "AddedAt": "2026-12-08T02:00:00Z"}}]},
	{"id": 152, "season": 6, "episode": 3, "name": "The Hothouse Flower", "air_day": "2026-12-15", "air_date": "2026-12-15T01:00:00Z", "runtime": 37, "runtime_minutes": 37, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004603"}, "slots": [{"id": 6052, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 153, "season": 6, "episode": 4, "name": "Doubles", "air_day": "2026-12-15", "air_date": "2026-12-15T01:00:00Z", "runtime": 33, "runtime_minutes": 33, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004604"}, "slots": [{"id": 6053, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 154, "season": 6, "episode": 5, "name": "Forced Perspective", "air_day": "2026-12-22", "air_date": "2026-12-22T01:00:00Z", "runtime": 36, "runtime_minutes": 36, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004605"}, "slots": [{"id": 6054, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 155, "season": 6, "episode": 6, "name": "London Bridges", "air_day": "2026-12-29", "air_date": "2026-12-29T01:00:00Z", "runtime": 38, "runtime_minutes": 38, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004606"}, "slots": [{"id": 6055, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 156, "season": 6, "episode": 7, "name": "The Country House", "air_day": "2027-01-05", "air_date": "2027-01-05T01:00:00Z", "runtime": 30, "runtime_minutes": 30, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004607"}, "slots": [{"id": 6056, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 157, "season": 6, "episode": 8, "name": "Common as Muck", "air_day": "2027-01-12", "air_date": "2027-01-12T01:00:00Z", "runtime": 30, "runtime_minutes": 30, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004608"}, "slots": [{"id": 6057, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 158, "season": 6, "episode": 9, "name": "McKenzie Friends", "air_day": "2027-01-19", "air_date": "2027-01-19T01:00:00Z", "runtime": 30, "runtime_minutes": 30, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004609"}, "slots": [{"id": 6058, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 159, "season": 6, "episode": 10, "name": "A Knight to Remember", "air_day": "2027-01-26", "air_date": "2027-01-26T01:00:00Z", "runtime": 30, "runtime_minutes": 30, "keep_up_to_date": false, "dropped": false, "ids": {"tmdb": "800004610"}, "slots": [{"id": 6059, "version": "Main", "version_id": 12, "reason": "", "good_enough": false, "keep_up_to_date": false, "state": "wanted", "state_label": "Missing"}]},
	{"id": 200, "season": 0, "episode": 1, "name": "The Wrap Party", "air_day": "2027-02-02", "air_date": "2027-02-02T01:00:00Z", "runtime": 30, "runtime_minutes": 30, "keep_up_to_date": false, "dropped": false, "ids": {}, "slots": [{"id": 6200, "version": "Main", "version_id": 12, "state": "wanted", "state_label": "Missing", "reason": "", "good_enough": false, "keep_up_to_date": false}]},
	{"id": 201, "season": 0, "episode": 2, "name": "One Year Later", "air_day": "2027-02-09", "air_date": "2027-02-09T01:00:00Z", "runtime": 30, "runtime_minutes": 30, "keep_up_to_date": false, "dropped": false, "ids": {}, "slots": [{"id": 6201, "version": "Main", "version_id": 12, "state": "wanted", "state_label": "Missing", "reason": "", "good_enough": false, "keep_up_to_date": false}]},
];

// Card art per season: the real backdrop variants of the show, derived from
// the metadata answer itself, so no host is written down here. No match
// means no art and the card shows the placeholder.
export function seasonArt(backdrop, i) {
	if (typeof backdrop !== 'string') return null;
	const m = backdrop.match(/^(.*\/w)1280(\/.*-)b0(\.jpg)$/);
	if (!m) return null;
	return `${m[1]}500${m[2]}b${i % 4}${m[3]}`;
}

// GET /api/v1/titles/12/episodes?files=1: the one episode read of the owned
// show, with the made-up slot states of EPISODES.
export function showEpisodesAnswer() {
	return { episodes: EPISODES, episode_order: 'aired' };
}

// One merged row of the per-title watched answer, from one made-up play.
// last_watched_at uses the store time layout: UTC with fixed-width
// nanoseconds. Noon UTC keeps the day the same in every zone of the picture.
function watchedRow(p, id) {
	return {
		season: p.season,
		episode: p.episode,
		watched: true,
		hidden: false,
		last_watched_at: `${p.at}T12:00:00.000000000Z`,
		source: 'own',
		synced: false,
		play_id: id
	};
}

// GET /api/v1/my/watched/show/800004: the made-up watch history of the owned
// show, in the contract of feature 1. One merged row per played episode, so
// the unwatched episodes stay out of the answer.
export function showWatchedAnswer() {
	return {
		kind: 'show',
		key: SHOW.tmdb,
		in_library: true,
		title_id: SHOW.id,
		episodes: SHOW.plays.map((p, i) => watchedRow(p, 7001 + i))
	};
}

// The same read with every aired episode watched, for the finished show. The
// first plays keep their days, so the dates agree with the other pictures.
export function showWatchedFullAnswer() {
	const played = new Map(SHOW.plays.map((p) => [`${p.season}:${p.episode}`, p]));
	const rows = EPISODES.filter((e) => e.season > 0 && e.air_day <= TODAY).map((e, i) =>
		watchedRow(played.get(`${e.season}:${e.episode}`) ?? { season: e.season, episode: e.episode, at: e.air_day }, 7001 + i)
	);
	return { kind: 'show', key: SHOW.tmdb, in_library: true, title_id: SHOW.id, episodes: rows };
}

// The same read with nothing watched, for the empty state of the panel.
export function showWatchedNoneAnswer() {
	return { kind: 'show', key: SHOW.tmdb, in_library: true, title_id: SHOW.id, episodes: [] };
}

// GET /api/v1/downloads/view: the real rows of the demo server plus the
// made-up row of this show, so the sidebar badge keeps counting what is
// really moving. The real read is cached per run, because the layout polls
// this endpoint.
let downloadsReal = null;

export async function downloadsViewAnswer({ real }) {
	if (!downloadsReal) downloadsReal = real().catch(() => null);
	const row = {
		id: 901,
		state: 'downloading',
		label: 'Downloading',
		text: '62% done.',
		progress: 0.62,
		active: true,
		phase: 'downloading',
		name: 'Only.Murders.S03.1080p.WEB-DL',
		title_id: SHOW.id,
		title: SHOW.name,
		year: SHOW.year,
		version: 'Main',
		downloader: 'Lab qBittorrent',
		downloader_kind: 'qbittorrent',
		protocol: 'torrent',
		path: '/downloads',
		size: 4000000000,
		episodes: EPISODES.filter((e) => e.season === 3).map((e) => ({
			slot_id: e.slots[0].id,
			season: 3,
			episode: e.episode,
			label: `S03E${String(e.episode).padStart(2, '0')}`,
			name: e.name,
			state: 'downloading'
		}))
	};
	const r = await downloadsReal;
	const base = r ?? { boot: 'mock', clients: [], next_cursor: null, outside_rest: 0, outside_total: 0, own_rest: 0, revs: {}, totals: {} };
	return { ...base, downloads: [...(base.downloads ?? []), row] };
}

// The unowned show: Andor, tmdb 800007, not in the Library. Real metadata
// with the same season art derived from its own backdrop.
export const ANDOR = { tmdb: '800007' };

export async function andorMetadataAnswer({ real }) {
	const r = await real();
	if (!r) return r;
	return { status: 200, json: { ...r, seasons: (r.seasons ?? []).map((x, i) => ({ ...x, art: seasonArt(r.backdrop, i) })), videos: VIDEOS } };
}

// GET /api/v1/metadata/show/800007/seasons/1: the real metadata episodes of
// the opened season of the unowned show.
export async function andorSeasonAnswer({ real, url }) {
	const r = await real();
	if (!r || !url.pathname.endsWith('/seasons/1')) return r;
	return r;
}

// GET /api/v1/metadata/show/800007/reviews: no reviews yet, so the tile
// stays hidden instead of showing a failure line.
export function andorReviewsAnswer() {
	return { source: 'tmdb', sources: [{ id: 'tmdb', name: 'TMDB', orders: ['newest'] }], order: 'newest', score: 0, votes: 0, reviews: [], page: 1, pages: 1 };
}

// GET /api/v1/my/watched/show/800007: the unowned show, nothing watched, so
// the page shows no progress card for it.
export function andorWatchedAnswer() {
	return { kind: 'show', key: ANDOR.tmdb, in_library: false, title_id: 0, episodes: [] };
}

// The same read failing, for the error state with retry.
export function andorSeasonFailAnswer() {
	return { status: 500, json: { message: 'The metadata server did not answer' } };
}

// ---- Phase 006: the mark watched writes ----

// POST /api/v1/my/plays: one mark. One episode sends season and episode,
// several send episodes, a movie neither. The answer carries the ids of the
// created plays, the Library title id (0 outside it) and the watched day.
// The shoot tool passes the request body as a bound reader, so call it.
export function postPlayAnswer({ body }) {
	const b = typeof body === 'function' ? body() : body;
	const n = b?.episodes?.length ?? 1;
	const ids = Array.from({ length: n }, (_, i) => 8001 + i);
	return { status: 201, json: { ids, title_id: b?.tmdb_id === SHOW.tmdb ? SHOW.id : 0, watched_at: b?.watched_at ?? NOW } };
}

// The same write answering 500, so the failed toast shows and the sheet stays.
export function postPlayFailAnswer() {
	return { status: 500, json: { message: 'The play could not be saved' } };
}

// DELETE /api/v1/my/plays/{id}: Undo removes one created play.
export function deletePlayAnswer() {
	return { status: 204 };
}

// GET /api/v1/my/watched/movie/900026: the movie not out yet, nothing watched.
// A mark applies locally from the write answer, so this read stays empty.
export function duneWatchedAnswer() {
	return { kind: 'movie', key: MOVIE.tmdb, in_library: false, title_id: 0, episodes: [] };
}

// ---- Phase 007: the menu behind the green Watched button ----

// GET /api/v1/my/watched/movie/900026 with one own play: the movie was watched
// on 22 Dec 2026, so the green button and the facts card show that day.
export function movieWatchedAnswer() {
	return {
		kind: 'movie',
		key: MOVIE.tmdb,
		in_library: false,
		title_id: 0,
		episodes: [{ season: 0, episode: 0, watched: true, hidden: false, last_watched_at: '2026-12-22T12:00:00.000000000Z', source: 'own', synced: false, play_id: 41 }]
	};
}

// PUT /api/v1/my/plays/{id}: Change date moves one play to the chosen day.
// The answer carries the play and its new day, as feature 1's route does.
export function putPlayAnswer({ url, body }) {
	const b = typeof body === 'function' ? body() : body;
	const id = Number(url.pathname.split('/').pop());
	return { status: 200, json: { id, watched_at: b?.watched_at ?? NOW } };
}

// ---- Lists, favourites and dropped (phase 008 of feature 02) ----

// The made-up lists of demo.owner, with the size each read of
// GET /api/v1/my/lists/{id} answers. Film club is shared by demo.member,
// so its owner_id is above 0. The Watchlist is known by its kind, never by
// its stored name.
export const LISTS = [
	{ list_id: 1, name: 'Watchlist', kind: 'watchlist', size: 8, allShows: false, owner_id: 0, owner_display_name: '' },
	{ list_id: 2, name: 'Favourite films', kind: 'list', size: 15, allShows: false, owner_id: 0, owner_display_name: '' },
	{ list_id: 3, name: 'Weekend films', kind: 'list', size: 9, allShows: false, owner_id: 0, owner_display_name: '' },
	{ list_id: 4, name: 'Sci-fi night', kind: 'list', size: 11, allShows: false, owner_id: 0, owner_display_name: '' },
	{ list_id: 5, name: 'Sunday shows', kind: 'list', size: 4, allShows: true, owner_id: 0, owner_display_name: '' },
	{ list_id: 6, name: 'Film club', kind: 'list', size: 6, allShows: false, owner_id: 7, owner_display_name: 'demo.member' }
];

// Which lists hold which title, as item ids of the membership. Blade Runner
// 2049 sits on the Watchlist and Favourite films, Dune: Part Three on the
// Watchlist and Sci-fi night, the show on the Watchlist.
export const MEMBERSHIPS = {
	'movie/900011': { 1: 501, 2: 502 },
	'movie/900026': { 1: 511, 4: 512 },
	'show/800004': { 1: 521 }
};

// GET /api/v1/my/lists/for-title?kind=&tmdb_id=&ref=: every list with its
// membership of this title.
export function forTitleAnswer(kind, tmdb) {
	const mine = MEMBERSHIPS[`${kind}/${tmdb}`] ?? {};
	return {
		lists: LISTS.map((l) => ({
			list_id: l.list_id,
			name: l.name,
			kind: l.kind,
			present: mine[l.list_id] !== undefined,
			item_id: mine[l.list_id] ?? null,
			owner_id: l.owner_id,
			owner_display_name: l.owner_display_name
		}))
	};
}

// GET /api/v1/my/lists/{id}: the list with its items, as many as the dataset
// says. A member title stands in the items with its own item id, so the sizes
// and the for-title answer agree.
export function listDetailAnswer(id, kind, tmdb) {
	const l = LISTS.find((x) => x.list_id === id);
	const mine = MEMBERSHIPS[`${kind}/${tmdb}`] ?? {};
	const itemId = mine[id];
	const items = [];
	for (let i = 0; i < l.size; i++) {
		const member = itemId !== undefined && i === 0;
		items.push({
			id: member ? itemId : 9000 + id * 100 + i,
			list_id: id,
			kind: member ? kind : l.allShows ? 'show' : i % 2 === 0 ? 'movie' : 'show',
			tmdb_id: member ? tmdb : String(700000 + id * 100 + i),
			ref: '',
			title_id: 0,
			position: i,
			added_at: '2026-12-01T18:00:00Z',
			import_run_id: null
		});
	}
	return { list: { list_id: id, name: l.name, kind: l.kind }, items };
}

// GET /api/v1/my/favourites: Dune: Part Three is a favourite, saved on
// 20 Dec 2026. Every other title of the feature is not.
export const FAVOURITES = [{ kind: 'movie', tmdb_id: '900026', ref: '', title_id: 0, name: MOVIE.name, created_at: '2026-12-20T18:00:00Z' }];

export function favouritesAnswer() {
	return { favourites: FAVOURITES };
}

// GET /api/v1/my/dropped: empty unless a state drops the show. The dropped
// show went on the list on 20 Dec 2026.
export const DROPPED_SHOW = { kind: 'show', tmdb_id: '800004', ref: '', dropped_at: '2026-12-20T18:00:00Z', import_run_id: null };

export function droppedAnswer(entries = []) {
	return { dropped: entries };
}

// GET /api/v1/my/watched/movie/900011: the released movie has no play yet.
export function releasedWatchedAnswer() {
	return { kind: 'movie', key: RELEASED.tmdb, in_library: false, title_id: 0, episodes: [] };
}

// ---- Phone bar and side panel ----

// Severance, demo title 5 and demo tmdb 800001. The demo server holds its
// poster, backdrop and title facts. The cast and episode facts below are the
// real ones in titles.json. Library slots and watch days are made up.
export const SEVERANCE = {
	id: 5,
	tmdb: '800001',
	name: 'Severance',
	year: 2022,
	network: 'Apple TV',
	country: 'US',
	seasons: [
		{ number: 1, episodes: 9, aired: 9 },
		{ number: 2, episodes: 10, aired: 10 }
	]
};

export const SEVERANCE_CAST = [
	{ name: 'Adam Scott', character: 'Mark Scout', id: '36801' },
	{ name: 'Britt Lower', character: 'Helly Riggs', id: '973497' },
	{ name: 'Tramell Tillman', character: 'Seth Milchick', id: '2028037' },
	{ name: 'Zach Cherry', character: 'Dylan George', id: '1838225' },
	{ name: 'Patricia Arquette', character: 'Harmony Cobel', id: '4687' },
	{ name: 'Jen Tullock', character: 'Devon Scout-Hale', id: '1569165' },
	{ name: 'Dichen Lachman', character: 'Ms. Casey', id: '94797' },
	{ name: 'Sarah Bock', character: 'Eustice Huang', id: '3905451' }
];

// Season, episode, name, air day and runtime, in the form titles.json keeps.
const SEVERANCE_EPISODE_FACTS = [
	[1, 1, 'Good News About Hell', '2022-02-18', 57],
	[1, 2, 'Half Loop', '2022-02-18', 53],
	[1, 3, 'In Perpetuity', '2022-02-25', 56],
	[1, 4, 'The You You Are', '2022-03-04', 46],
	[1, 5, 'The Grim Barbarity of Optics and Design', '2022-03-11', 43],
	[1, 6, 'Hide and Seek', '2022-03-18', 40],
	[1, 7, 'Defiant Jazz', '2022-03-25', 49],
	[1, 8, "What's for Dinner?", '2022-04-01', 46],
	[1, 9, 'The We We Are', '2022-04-08', 40],
	[2, 1, 'Hello, Ms. Cobel', '2025-01-17', 48],
	[2, 2, 'Goodbye, Mrs. Selvig', '2025-01-24', 46],
	[2, 3, 'Who Is Alive?', '2025-01-31', 53],
	[2, 4, "Woe's Hollow", '2025-02-07', 50],
	[2, 5, "Trojan's Horse", '2025-02-14', 46],
	[2, 6, 'Attila', '2025-02-21', 48],
	[2, 7, 'Chikhai Bardo', '2025-02-28', 50],
	[2, 8, 'Sweet Vitriol', '2025-03-07', 37],
	[2, 9, 'The After Hours', '2025-03-14', 44],
	[2, 10, 'Cold Harbor', '2025-03-21', 75]
];

// The related shelf keeps the real demo titles of the first round. Their
// relationship to Severance is not a verified TMDB similarity list.
const SEVERANCE_RELATED = [
	{ tmdb_id: '800002', kind: 'show', name: 'Wednesday', year: 2022, poster: 's119051-p.jpg', backdrop: 's119051-b.jpg', in_library: true, title_id: 6 },
	{ tmdb_id: '800041', kind: 'show', name: 'Squid Game', year: 2021, poster: 's93405-p.jpg', backdrop: 's93405-b.jpg', in_library: true, title_id: 22 },
	{ tmdb_id: '800006', kind: 'show', name: 'Dark', year: 2017, poster: 's70523-p.jpg', backdrop: 's70523-b.jpg', in_library: false },
	{ tmdb_id: '800007', kind: 'show', name: 'Andor', year: 2022, poster: 's83867-p.jpg', backdrop: 's83867-b.jpg', in_library: false }
];

// Art addresses use the origin of the metadata answer, so no host is written here.
function artFrom(answer, size, file) {
	const art = answer?.poster ?? answer?.backdrop;
	if (!art) return null;
	try {
		return `${new URL(art).origin}/images/${size}/${file}`;
	} catch {
		return null;
	}
}

export function severanceSimilarAnswer(answer) {
	return SEVERANCE_RELATED.map((s) => ({ ...s, poster: artFrom(answer, 'w500', s.poster), backdrop: artFrom(answer, 'w1280', s.backdrop) })).filter((s) => s.poster);
}

// In downloading, season 1 is complete and season 2 downloads at 40 percent.
// No season is left to fetch in either state.
export function severanceSeasonFacts(mode) {
	return SEVERANCE.seasons.map((s) => {
		const downloading = mode === 'downloading' && s.number === 2 ? s.episodes : 0;
		const inLibrary = mode === 'on-server' || s.number === 1 ? s.episodes : 0;
		return {
			number: s.number,
			name: `Season ${s.number}`,
			keep_up_to_date: false,
			episodes: s.episodes,
			aired: s.aired,
			aired_in_library: Math.min(inLibrary, s.aired),
			in_library: inLibrary,
			missing: Math.max(s.aired - inLibrary - downloading, 0),
			better_wanted: 0,
			not_out_yet: 0,
			kept: 0,
			off: s.episodes - inLibrary - downloading,
			downloading,
			failed: 0
		};
	});
}

// GET /api/v1/titles/5. A wrong demo record stops the shoot with a clear error.
export function severanceTitleAnswer(mode) {
	return async ({ real }) => {
		const r = await real();
		if (!r) return r;
		if (r.name !== SEVERANCE.name) throw new Error('Mock data expected demo title 5 to be Severance');
		const seasons = severanceSeasonFacts(mode);
		const regular = seasons.filter((s) => s.number > 0);
		const inLibrary = regular.reduce((n, s) => n + s.in_library, 0);
		const downloading = regular.reduce((n, s) => n + s.downloading, 0);
		const aired = regular.reduce((n, s) => n + s.aired, 0);
		const airedInLibrary = regular.reduce((n, s) => n + s.aired_in_library, 0);
		const folder = '/media/tv/Severance (2022)';
		return {
			...r,
			folder_path: folder,
			versions: (r.versions ?? []).map((v) => ({ ...v, folder_path: folder })),
			show: {
				...r.show,
				seasons,
				season_count: seasons.length,
				episodes: regular.reduce((n, s) => n + s.episodes, 0),
				aired,
				aired_in_library: airedInLibrary,
				in_library: inLibrary,
				downloading,
				not_out_yet: 0,
				missing: Math.max(aired - inLibrary - downloading, 0),
				failed: 0
			}
		};
	};
}

// GET /api/v1/metadata/show/800001. Real cast portraits stay when the demo
// answer has them. titles.json has no crew or cast portraits to add here.
export async function severanceMetadataAnswer({ real }) {
	const r = await real();
	if (!r) return r;
	if (r.name !== SEVERANCE.name) throw new Error('Mock data expected demo show 800001 to be Severance');
	const rawPeople = Array.isArray(r.people) ? r.people : [];
	const people = SEVERANCE_CAST.map((c) => {
		const raw = rawPeople.find((p) => p?.name === c.name);
		return { ...c, ...(raw?.profile ? { profile: raw.profile } : {}), ...(raw?.image ? { image: raw.image } : {}) };
	});
	return {
		status: 200,
		json: {
			...r,
			people,
			seasons: (r.seasons ?? []).map((x) => ({ ...x, art: r.backdrop ?? null })),
			origin_country: [SEVERANCE.country],
			network: SEVERANCE.network,
			streaming: [{ id: 12, name: 'Apple TV' }],
			similar: severanceSimilarAnswer(r),
			videos: VIDEOS
		}
	};
}

// GET /api/v1/titles/5/episodes?files=1. Every name, air day and runtime is
// real. Only the slot states, internal ids, file names and file sizes are made up.
export function severanceEpisodesAnswer(mode) {
	const episodes = SEVERANCE_EPISODE_FACTS.map(([season, episode, name, airDay, runtime], i) => {
		const here = mode === 'on-server' || season === 1;
		const slot = {
			id: 8000 + i,
			version: 'Main',
			version_id: SEVERANCE.id,
			reason: '',
			good_enough: false,
			keep_up_to_date: false,
			state: here ? 'in_library' : 'downloading',
			state_label: here ? 'In library' : 'Downloading',
			...(here
				? {
						file_id: 9000 + i,
						file_missing: false,
						file: {
							ID: 9000 + i,
							RelativePath: `Season ${season}/E${String(episode).padStart(2, '0')}.mkv`,
							Size: 450000000 + i * 1000000,
							AddedAt: `${airDay}T02:00:00Z`
						}
					}
				: {})
		};
		return {
			id: 300 + i,
			season,
			episode,
			name,
			air_day: airDay,
			air_date: `${airDay}T01:00:00Z`,
			runtime,
			runtime_minutes: runtime,
			keep_up_to_date: false,
			dropped: false,
			ids: {},
			slots: [slot]
		};
	});
	return { episodes, episode_order: 'aired' };
}

// Season 1 is watched in both states. The on-server state also has every
// season 2 episode watched on one made-up day, so the bar check is green.
export function severancePlays(mode) {
	const out = [];
	const days = ['2022-02-19', '2022-02-26', '2022-03-05', '2022-03-12', '2022-03-19', '2022-03-26', '2022-04-02', '2022-04-09', '2022-04-16'];
	days.forEach((at, i) => out.push({ season: 1, episode: i + 1, at }));
	if (mode === 'on-server') for (let episode = 1; episode <= 10; episode++) out.push({ season: 2, episode, at: '2026-12-27' });
	return out;
}

export function severanceWatchedAnswer(mode) {
	return {
		kind: 'show',
		key: SEVERANCE.tmdb,
		in_library: true,
		title_id: SEVERANCE.id,
		episodes: severancePlays(mode).map((p, i) => watchedRow(p, 8300 + i))
	};
}

// The same downloads read serves the title and season percentages. Real rows
// of other titles stay. Demo rows of title 5 are replaced by this made-up state.
let severanceDownloadsReal = null;

export async function severanceDownloadsAnswer(mode, { real }) {
	if (!severanceDownloadsReal) severanceDownloadsReal = real().catch(() => null);
	const base = (await severanceDownloadsReal) ?? { boot: 'mock', clients: [], next_cursor: null, outside_rest: 0, outside_total: 0, own_rest: 0, revs: {}, totals: {} };
	const downloads = (base.downloads ?? []).filter((d) => d.title_id !== SEVERANCE.id);
	if (mode === 'downloading') {
		downloads.push({
			id: 902,
			state: 'downloading',
			label: 'Downloading',
			text: '40% done.',
			progress: 0.4,
			active: true,
			phase: 'downloading',
			name: 'Severance.S02.1080p.WEB-DL',
			title_id: SEVERANCE.id,
			title: SEVERANCE.name,
			year: SEVERANCE.year,
			version: 'Main',
			downloader: 'Lab qBittorrent',
			downloader_kind: 'qbittorrent',
			protocol: 'torrent',
			path: '/downloads',
			size: 4000000000,
			episodes: SEVERANCE_EPISODE_FACTS.map((f, i) => ({ f, i }))
				.filter(({ f }) => f[0] === 2)
				.map(({ f, i }) => ({
					slot_id: 8000 + i,
					season: 2,
					episode: f[1],
					label: `S02E${String(f[1]).padStart(2, '0')}`,
					name: f[2],
					state: 'downloading'
				}))
		});
	}
	return { ...base, downloads };
}

// GET /api/v1/auth/me with neither manage nor ask. The title keeps its tab bar.
export async function noPermsMeAnswer({ real }) {
	const r = await real();
	if (!r) return r;
	return { ...r, name: 'demo.member', role: 'member', perms: [] };
}
