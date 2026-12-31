// One made-up watching dataset for the day sheet forms. Every picture of every
// form reads the same days, titles and counts from this file, so the facts
// agree everywhere. The poster files are the ones the demo server serves.

export const PERSON = { display_name: 'Maya', username: 'demo.owner', language: '', opens_on: 'home' };

const w500 = (file) => (file ? `https://image.tmdb.org/t/p/w500/${file}` : '');

// kind: 'show' | 'movie'. id is the library title id, 0 when not on the server.
export const TITLES = {
	dark: { id: 0, kind: 'show', tmdb: '800006', name: 'Dark', poster: 'wiiyc3m6HKaQhFBYeuM7ySCNQsG.jpg', backdrop: '3jDXL4Xvj3AzDOF6UH1xeyHW8MH.jpg' },
	dune: { id: 2, kind: 'movie', tmdb: '900016', name: 'Dune', poster: 'v1tRXZ4JtD2Iv6fjkPvT4GiwslV.jpg', backdrop: 'fAccm71iLrz8MTZ5ite2hgWV7I4.jpg' },
	severance: { id: 5, kind: 'show', tmdb: '800001', name: 'Severance', poster: 'pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg', backdrop: 'ixgFmf1X59PUZam2qbAfskx2gQr.jpg' },
	wednesday: { id: 6, kind: 'show', tmdb: '800002', name: 'Wednesday', poster: '9PFonBhy4cQy7Jz20NpMygczOkv.jpg', backdrop: 'iHSwvRVsRyxpX7FE7GbviaDvgGZ.jpg' },
	onlymurders: { id: 0, kind: 'show', tmdb: '800004', name: 'Only Murders in the Building', poster: '5GLTnUnyGVA2jGFFG9VcWRQGlM8.jpg', backdrop: '' },
	shawshank: { id: 16, kind: 'movie', tmdb: '970002', name: 'The Shawshank Redemption', poster: '9cqNxx0GxF0bflZmeSMuL5tnGzr.jpg', backdrop: 'kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg' },
	chernobyl: { id: 11, kind: 'show', tmdb: '800003', name: 'Chernobyl', poster: 'hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg', backdrop: '900tHlUYUkp7Ol04XFSoAaEIXcT.jpg' },
	squid: { id: 22, kind: 'show', tmdb: '800041', name: 'Squid Game', poster: '1QdXdRYfktUSONkl1oD5gc6Be0s.jpg', backdrop: '2meX1nMdScFOoV4370rqHWKmXhY.jpg' },
};

const titleEntry = (key, plays) => {
	const t = TITLES[key];
	return {
		kind: t.kind,
		tmdb_id: t.tmdb,
		ref: t.tmdb,
		title_id: t.id,
		title: t.name,
		poster: w500(t.poster),
		plays,
	};
};

const item = (date, season, episode, name) => ({ season, episode, episode_name: name, watched_at: `${date}T20:00:00Z` });

// The busy day: four listed titles and two more the server caps. A movie seen
// twice, a show with five episodes behind Show all, a show whose episode list
// the server caps, and a show that is not on the server.
const BUSY = '2026-12-19';
const busyTitles = () => [
	{ ...titleEntry('dark', 1), items: [item(BUSY, 1, 3, 'Past and Present')], more_items: 0 },
	{ ...titleEntry('dune', 2), items: [], more_items: 0 },
	{
		...titleEntry('severance', 5),
		items: [
			item(BUSY, 2, 5, 'Trojan’s Horse'),
			item(BUSY, 2, 6, 'Attila'),
			item(BUSY, 2, 7, 'Chikhai Bardo'),
			item(BUSY, 2, 8, 'Sweet Vitriol'),
			item(BUSY, 2, 9, 'The After Hours'),
		],
		more_items: 0,
	},
	{
		...titleEntry('wednesday', 4),
		items: [item(BUSY, 2, 1, 'The Night of the Woe'), item(BUSY, 2, 2, 'Woe What a Night to Be Woeful'), item(BUSY, 2, 3, 'Woe Thyself')],
		more_items: 1,
	},
];

// The day with the long names: one show not on the server with four episodes,
// and one long movie name.
const LONG = '2026-12-16';
const longTitles = () => [
	{
		...titleEntry('onlymurders', 4),
		items: [item(LONG, 1, 1, 'True Crime'), item(LONG, 1, 2, 'Who Is Tim Kono?'), item(LONG, 1, 3, 'How Well Do You Know Your Neighbors?'), item(LONG, 1, 4, 'The Sting')],
		more_items: 0,
	},
	{ ...titleEntry('shawshank', 1), items: [], more_items: 0 },
];

// The answer of GET /api/v1/my/month/day?date=YYYY-MM-DD. Any other day is empty.
export function dayAnswer(date) {
	const base = { date, timezone: 'UTC', history_enabled: false, exact_days: false };
	if (date === BUSY) return { ...base, total: 14, titles: busyTitles(), more_titles: 2 };
	if (date === LONG) return { ...base, total: 5, titles: longTitles(), more_titles: 0 };
	return { ...base, total: 0, titles: [], more_titles: 0 };
}

// The answer of GET /api/v1/my/month?month=YYYY-MM. Only December 2026 has
// plays; its days agree with the day answers above. History reading is off and
// the days are inexact, so the quiet foot of the sheet shows in every picture.
export function monthAnswer(month) {
	if (month !== '2026-12') {
		return {
			month,
			timezone: 'UTC',
			history_enabled: false,
			exact_days: false,
			source: 'plays',
			days: [],
			totals: { plays: 0, episodes: 0, movies: 0, watch_ms: 0, estimated: false },
			summary: null,
		};
	}
	const day = (date, plays, episodes, movies) => ({ date, plays, episodes, movies, watch_ms: 7200000, estimated: true });
	return {
		month,
		timezone: 'UTC',
		history_enabled: false,
		exact_days: false,
		source: 'plays',
		days: [
			day('2026-12-01', 2, 2, 0),
			day('2026-12-02', 1, 0, 1),
			day('2026-12-05', 3, 3, 0),
			day('2026-12-08', 2, 2, 0),
			day('2026-12-11', 1, 1, 0),
			day('2026-12-13', 2, 2, 0),
			day('2026-12-16', 5, 4, 1),
			day('2026-12-19', 14, 12, 2),
			day('2026-12-28', 2, 2, 0),
		],
		totals: { plays: 32, episodes: 28, movies: 4, watch_ms: 64800000, estimated: true },
		summary: {
			episodes: 28,
			movies: 4,
			watch_ms: 64800000,
			about_hours: 18,
			top_show: { ...titleEntry('severance', 9), backdrop: w500(TITLES.severance.backdrop) },
			busiest_day: { date: BUSY, plays: 14 },
			top_genre: 'Drama',
		},
	};
}

// The answer of GET /api/v1/my/wrapped. The two finished months and the running
// year, whose card stays locked until the year ends.
export function wrappedAnswer() {
	return {
		months: [
			{ month: '2026-11', episodes: 21, movies: 3, backdrop: w500(TITLES.chernobyl.backdrop) },
			{ month: '2026-10', episodes: 26, movies: 4, backdrop: w500(TITLES.squid.backdrop) },
		],
		years: [{ year: 2026, episodes: 150, movies: 30, backdrop: w500(TITLES.severance.backdrop), ready: false }],
	};
}

// The answer of GET /api/v1/my/wrapped/2026, read when a year card opens.
export function yearAnswer(year = 2026) {
	return {
		year,
		totals: { plays: 180, episodes: 150, movies: 30, watch_ms: 360000000, estimated: true },
		summary: {
			episodes: 150,
			movies: 30,
			watch_ms: 360000000,
			about_hours: 100,
			top_show: { ...titleEntry('severance', 40), backdrop: w500(TITLES.severance.backdrop) },
			busiest_day: { date: BUSY, plays: 14 },
			top_genre: 'Drama',
		},
	};
}

export function profileAnswer() {
	return { ...PERSON };
}

// The shape of the profile settings route, with the activity flag off.
export function settingsAnswer() {
	return { favourites: true, shared_lists: true, totals: false, activity: false, scores: false, cover: null };
}

// The answer of GET /api/v1/my/lists. Own personal lists and the Watchlist.
export function listsAnswer() {
	const own = (id, name, by_name, sort) => ({ id, name, kind: 'personal', owner_id: 0, by_name, shared: false, sort, cover_kind: '', cover_tmdb_id: '' });
	return {
		lists: [
			own(1, 'Weekend films', 'weekend-films', 0),
			own(2, 'Documentaries', 'documentaries', 1),
			own(3, 'With Milo', 'with-milo', 2),
			{ id: 4, name: 'Watchlist', kind: 'watchlist', owner_id: 0, by_name: 'watchlist', shared: false, sort: 3, cover_kind: '', cover_tmdb_id: '' },
		],
	};
}

// The answer of GET /api/v1/my/ratings/still?limit=1.
export function stillAnswer() {
	return {
		enabled: true,
		linked: true,
		items: [{ kind: 'movie', tmdb_id: TITLES.dune.tmdb, name: TITLES.dune.name, poster: w500(TITLES.dune.poster) }],
		total: 31,
		complete: true,
	};
}

// The answer of GET /api/v1/my/ratings?limit=1. The count is the total, not the rows.
export function ratingsAnswer() {
	return {
		total: 142,
		ratings: [{ kind: 'show', tmdb_id: TITLES.severance.tmdb, season: 0, score: 9, note: '', name: TITLES.severance.name, poster: w500(TITLES.severance.poster) }],
	};
}
