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
// seasons 4 to 6 not on the server. Watched: all of season 1 and the first
// three episodes of season 2, so the next episode is S2 E4.
export const SHOW = {
	id: 12,
	tmdb: '800004',
	name: 'Only Murders in the Building',
	year: 2021,
	network: 'Hulu',
	status: 'Running',
	country: 'US',
	seasons: [
		{ number: 1, episodes: 10, aired: 10, inLibrary: 10, downloading: 0, notOutYet: 0, first: '2021-08-31', last: '2021-10-19' },
		{ number: 2, episodes: 10, aired: 10, inLibrary: 10, downloading: 0, notOutYet: 0, first: '2022-06-28', last: '2022-08-23' },
		{ number: 3, episodes: 10, aired: 10, inLibrary: 0, downloading: 10, notOutYet: 0, first: '2023-08-08', last: '2023-10-03', percent: 62 },
		{ number: 4, episodes: 10, aired: 10, inLibrary: 0, downloading: 0, notOutYet: 0, first: '2024-08-27', last: '2024-10-29' },
		{ number: 5, episodes: 10, aired: 10, inLibrary: 0, downloading: 0, notOutYet: 0, first: '2025-09-09', last: '2025-10-28' },
		{ number: 6, episodes: 10, aired: 5, inLibrary: 0, downloading: 0, notOutYet: 5, first: '2026-12-08', last: '2027-01-26' }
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

// Season facts as the title record of the show carries them.
export function showSeasonFacts() {
	return SHOW.seasons.map((s) => ({
		number: s.number,
		name: `Season ${s.number}`,
		keep_up_to_date: false,
		episodes: s.episodes,
		aired: s.aired,
		in_library: s.inLibrary,
		missing: Math.max(s.aired - s.inLibrary - s.downloading, 0),
		better_wanted: 0,
		not_out_yet: s.notOutYet,
		kept: 0,
		off: s.episodes - s.inLibrary - s.downloading,
		downloading: s.downloading,
		failed: 0
	}));
}

// GET /api/v1/titles/12 with the made-up season facts. The totals stay the
// fields the real answer has; the aired count is summed from the seasons.
// The folder paths are made up, so no machine path reaches a picture.
export async function showTitleAnswer({ real }) {
	const r = await real();
	if (!r) return r;
	const seasons = showSeasonFacts();
	const inLibrary = seasons.reduce((n, s) => n + s.in_library, 0);
	const downloading = seasons.reduce((n, s) => n + s.downloading, 0);
	const notOutYet = seasons.reduce((n, s) => n + s.not_out_yet, 0);
	const aired = seasons.reduce((n, s) => n + s.aired, 0);
	const folder = '/media/tv/Only Murders in the Building (2021)';
	return {
		...r,
		folder_path: folder,
		versions: (r.versions ?? []).map((v) => ({ ...v, folder_path: folder })),
		show: {
			...r.show,
			seasons,
			episodes: seasons.reduce((n, s) => n + s.episodes, 0),
			in_library: inLibrary,
			downloading,
			not_out_yet: notOutYet,
			missing: Math.max(aired - inLibrary - downloading, 0),
			failed: 0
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
			origin_country: [SHOW.country],
			network: SHOW.network,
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
