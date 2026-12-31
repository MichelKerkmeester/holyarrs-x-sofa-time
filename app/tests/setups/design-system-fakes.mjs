// The design system's own fake metadata endpoints, in front of the fakes of
// app/tests/fakes. HolyArrs is pointed at this server (HOLYARRS_METADATA_URL,
// HOLYARRS_TMDB_URL for pictures, and the TVmaze and MusicBrainz addresses)
// instead of the fake services directly.
//
// Every title, name, picture and fact comes from design-system-titles.json,
// which holds real, well-known movies, shows, people and music next to the
// made-up ids of the fakes. The accounts, requests, plays, folders and
// settings stay made up. Picture bytes come from app/tests/.tmp-art, which
// design-system-art.mjs fills once from the public image addresses the titles
// file names. A picture that is missing answers 404 with a clear text, so a
// capture stops instead of drawing a coloured field in silence.
//
// No Deezer address is set for the app (HOLYARRS_DEEZER_URL stays unset): with
// a stand-in named, the app would fall back to live Wikipedia for artist bios.
// Artist pictures come from this server's own image route instead.
//
// Four servers start here: the main proxy on dsFakePort, a Torznab front on
// dsIndexerPort (real release names), a qBittorrent front on dsQbitPort
// (real names for the torrents the seed adds by hand) and a Plex front on
// dsPlexPort (real posters for the playback sessions). Everything the fronts
// do not answer is passed on to the fake service it stands in front of, so
// registration, the fake YouTube and the release feed keep working unchanged.
import { createServer, request } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmdbPort, mbPort, indexerPort, qbitPort, indexerKey, plexPort } from '../fakes/ports.mjs';
import { tmdbMovies } from '../fakes/movies.mjs';
import { fakeShows } from '../fakes/shows.mjs';
import { squash } from '../fakes/http.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const titles = JSON.parse(readFileSync(join(here, 'design-system-titles.json'), 'utf8'));
const artDir = join(here, '..', '.tmp-art');

export const dsFakePort = Number(process.env.HOLYARRS_DS_FAKE_PORT ?? 18799);
export const dsIndexerPort = Number(process.env.HOLYARRS_DS_INDEXER_PORT ?? 18802);
export const dsQbitPort = Number(process.env.HOLYARRS_DS_QBIT_PORT ?? 18801);
export const dsPlexPort = Number(process.env.HOLYARRS_DS_PLEX_PORT ?? 18803);

// The person of the people page and the calendar titles, from the titles file.
// The seed names these ids, so they stay exported here.
export const dsPersonId = titles.person.id;
export const dsCalendarMovies = ['970001', '970002', '970003'].map((id) => ({ id: Number(id), name: titles.movies[id].name }));
export const dsCalendarShows = ['870001', '870002', '870003', '870004', '800451', '800721'].map((id) => ({ tmdb: Number(id), name: titles.shows[id].name }));

// Playback posters by Plex ratingKey, filled by the seed. The front cannot
// tell which real title a fake ratingKey stands for, and a thumb request
// without an entry answers 404, so a missing picture stops the capture
// instead of drawing a coloured field.
export const dsPlexThumbs = new Map();

// Backdrops by Plex ratingKey, filled with the library below.
export const dsPlexArts = new Map();

// The Plex library the artwork pass walks: one item per real title of the
// titles file, with the Guid id the app matches a Library title on and the
// thumb and art paths the transcode route answers. Movies take rating keys
// from 1000, shows from 2000; the playback sessions keep their own low keys.
// Both maps above are filled here, so a title without a picture file answers
// 404 with a clear text instead of drawing a coloured field.
export const dsPlexLibrary = [];
{
	let key = 1000;
	for (const fid of Object.keys(titles.movies).sort()) {
		const m = titles.movies[fid];
		dsPlexLibrary.push({ key: String(key++), section: '7', kind: 'movie', tmdb: fid, poster: m.poster ?? '', backdrop: m.backdrop ?? '' });
	}
	key = 2000;
	for (const fid of Object.keys(titles.shows).sort()) {
		const s = titles.shows[fid];
		dsPlexLibrary.push({ key: String(key++), section: '8', kind: 'show', tmdb: fid, poster: s.poster ?? '', backdrop: s.backdrop ?? '' });
	}
	for (const it of dsPlexLibrary) {
		if (it.poster) dsPlexThumbs.set(it.key, it.poster);
		if (it.backdrop) dsPlexArts.set(it.key, it.backdrop);
	}
}

// The poster file of a movie the app knows by its fake TMDB id, from the
// titles file. Empty when the id has no real counterpart.
export function dsMoviePoster(tmdbId) {
	return titles.movies[String(tmdbId)]?.poster ?? '';
}

const send = (res, code, obj, type = 'application/json') => {
	res.writeHead(code, { 'Content-Type': type });
	res.end(typeof obj === 'string' ? obj : JSON.stringify(obj));
};

// ---------- ids the app-facing answers keep ----------

// The fakes name their own IMDb ids. The answers keep them, because no page
// shows an id and the indexer front matches on them. Ids the fakes do not have
// answer null, as TMDB answers for a title without an IMDb id.
const fakeImdb = new Map();
for (const m of tmdbMovies) fakeImdb.set(String(m.id), m.imdb_id);
for (const s of fakeShows) fakeImdb.set(String(s.tmdb), s.imdb);
fakeImdb.set('970001', 'tt9700010');
fakeImdb.set('970002', 'tt9700020');
fakeImdb.set('970003', 'tt9700030');
fakeImdb.set('870001', 'tt8700010');
fakeImdb.set('870002', 'tt8700020');
const imdbOf = (fid) => fakeImdb.get(String(fid)) ?? null;

// Real TMDB genre ids, the public table TMDB answers with. A genre the table
// does not name (a TVmaze genre such as DIY) gets a stable id above 90000;
// genre ids are internal and no page shows one.
const genreIds = {
	Action: 28, 'Action & Adventure': 10759, Adventure: 12, Animation: 16, Comedy: 35, Crime: 80, Documentary: 99,
	Drama: 18, Family: 10751, Fantasy: 14, History: 36, Horror: 27, Music: 10402, Mystery: 9648, News: 10763,
	Reality: 10764, Romance: 10749, 'Sci-Fi & Fantasy': 10765, 'Science Fiction': 878, Soap: 10766, Talk: 10767,
	Thriller: 53, 'War & Politics': 10768, War: 10752, Western: 37
};
const genreId = (() => {
	const extra = new Map();
	let n = 90001;
	return (name) => {
		if (genreIds[name] !== undefined) return genreIds[name];
		if (!extra.has(name)) extra.set(name, n++);
		return extra.get(name);
	};
})();
const genresOf = (list) => (list ?? []).map((name) => ({ id: genreId(name), name }));
const genreIdsOf = (list) => (list ?? []).map((name) => genreId(name));

// Real id to the fake id the app knows, for similar-title answers.
const realToFakeMovie = new Map();
for (const [fid, m] of Object.entries(titles.movies)) realToFakeMovie.set(String(m.id), fid);
const realToFakeShow = new Map();
for (const [fid, s] of Object.entries(titles.shows)) if (s.tmdb) realToFakeShow.set(String(s.tmdb), fid);

// Every cast id the answers name, so a cast link opens a minimal real person.
const castNames = new Map();
for (const m of Object.values(titles.movies)) for (const c of m.cast ?? []) if (c.id) castNames.set(String(c.id), c.name);
for (const s of Object.values(titles.shows)) for (const c of s.cast ?? []) if (c.id) castNames.set(String(c.id), c.name);
castNames.set(String(titles.person.realId), titles.person.name);

// ---------- TMDB-shaped answers ----------

const releaseDate = (m) => m.dates?.theaters ?? '';

function dateEntries(m) {
	const out = [];
	const types = { theaters: 3, digital: 4, physical: 5 };
	for (const [k, type] of Object.entries(types)) {
		const d = m.dates?.[k];
		if (d) out.push({ type, release_date: `${d}T00:00:00.000Z`, certification: m.rating ?? '' });
	}
	return out;
}

function listMovie(fid) {
	const m = titles.movies[fid];
	return {
		id: Number(fid),
		title: m.name,
		release_date: releaseDate(m),
		overview: m.overview,
		poster_path: m.poster ? `/${m.poster}` : null,
		backdrop_path: m.backdrop ? `/${m.backdrop}` : null,
		genre_ids: genreIdsOf(m.genres),
		adult: false,
		vote_average: m.score,
		vote_count: m.votes,
		media_type: 'movie',
		original_language: 'en'
	};
}

function listShow(fid) {
	const s = titles.shows[fid];
	return {
		id: Number(fid),
		name: s.name,
		first_air_date: s.first,
		overview: s.overview,
		poster_path: s.poster ? `/${s.poster}` : null,
		backdrop_path: s.backdrop ? `/${s.backdrop}` : null,
		genre_ids: genreIdsOf(s.genres),
		adult: false,
		vote_average: s.score,
		vote_count: 0,
		media_type: 'tv',
		original_language: 'en'
	};
}

const page = (results) => ({ page: 1, total_pages: 1, total_results: results.length, results });

// airsBetween says the show has an episode whose air date falls inside
// [from, to]; an empty end is unbounded, as in TMDB's discover air_date
// filter. The dates are YYYY-MM-DD, so text order is date order.
function airsBetween(fid, from, to) {
	if (!from && !to) return true;
	for (const season of titles.shows[fid].seasons) {
		for (const e of season.episodes) {
			const d = e[2];
			if (d && (!from || d >= from) && (!to || d <= to)) return true;
		}
	}
	return false;
}

// The list endpoints answer every mapped title but the calendar movies: they
// are old Library films with their real dates, not trending ones.
const listMovieIds = Object.keys(titles.movies).filter((id) => !id.startsWith('970'));
const listShowIds = Object.keys(titles.shows);

function movieDetails(fid) {
	const m = titles.movies[fid];
	return {
		id: Number(fid),
		title: m.name,
		release_date: releaseDate(m),
		overview: m.overview,
		original_language: 'en',
		runtime: m.runtime,
		status: 'Released',
		tagline: m.tagline ?? '',
		poster_path: m.poster ? `/${m.poster}` : null,
		backdrop_path: m.backdrop ? `/${m.backdrop}` : null,
		imdb_id: imdbOf(fid),
		vote_average: m.score,
		vote_count: m.votes,
		genres: genresOf(m.genres),
		belongs_to_collection: m.collection ? { id: Number(m.collection), name: titles.collections[m.collection].name } : null,
		release_dates: { results: [{ iso_3166_1: 'US', release_dates: dateEntries(m) }] }
	};
}

// TMDB writes statuses with each word capitalised. The titles file holds them
// lower case, so the answer capitalises each word and invents nothing.
const titleCase = (s) => String(s ?? '').replace(/\b\w/g, (c) => c.toUpperCase());

function showDetails(fid) {
	const s = titles.shows[fid];
	const runtimes = s.seasons.flatMap((x) => x.episodes.map((e) => e[3])).filter((r) => r > 0);
	// The next episode to air is the first one after today, derived from the
	// real air dates (the same derivation TMDB does on its side).
	const today = new Date().toISOString().slice(0, 10);
	let next = null;
	for (const season of s.seasons) {
		for (const e of season.episodes) {
			if (e[2] && e[2] > today && !next) next = { season_number: season.n, episode_number: Number(e[0]), name: e[1], air_date: e[2] };
		}
	}
	return {
		id: Number(fid),
		name: s.name,
		first_air_date: s.first,
		last_air_date: s.last || null,
		overview: s.overview,
		original_language: 'en',
		status: titleCase(s.status),
		poster_path: s.poster ? `/${s.poster}` : null,
		backdrop_path: s.backdrop ? `/${s.backdrop}` : null,
		episode_run_time: runtimes.length ? [runtimes[0]] : [],
		networks: s.network ? [{ name: s.network }] : [],
		external_ids: { imdb_id: imdbOf(fid), tvdb_id: Number(s.tvdb) },
		vote_average: s.score,
		genres: genresOf(s.genres),
		number_of_seasons: s.seasons.length,
		number_of_episodes: s.seasons.reduce((n, x) => n + x.episodes.length, 0),
		next_episode_to_air: next,
		seasons: s.seasons.map((x) => ({
			season_number: x.n,
			name: x.n === 0 ? 'Specials' : `Season ${x.n}`,
			episode_count: x.episodes.length,
			air_date: x.episodes.find((e) => e[2])?.[2] ?? ''
		}))
	};
}

function seasonDetails(fid, n) {
	const s = titles.shows[fid];
	const season = s.seasons.find((x) => x.n === n);
	if (!season) return null;
	return {
		season_number: n,
		episodes: season.episodes.map((e) => ({
			id: Number(fid) * 1000 + n * 100 + Number(e[0]),
			season_number: n,
			episode_number: Number(e[0]),
			name: e[1],
			air_date: e[2],
			runtime: e[3],
			overview: ''
		}))
	};
}

function creditsOf(fid, kind) {
	const list = kind === 'movie' ? titles.movies[fid]?.cast : titles.shows[fid]?.cast;
	return (list ?? []).map((c, i) => ({
		id: Number(c.id) || 0,
		name: c.name,
		character: c.character,
		order: i,
		profile_path: null
	}));
}

function similarOf(fid, kind) {
	const m = kind === 'movie' ? titles.movies[fid] : titles.shows[fid];
	const map = kind === 'movie' ? realToFakeMovie : realToFakeShow;
	const out = [];
	for (const rid of m?.similar ?? []) {
		const fake = map.get(String(rid));
		if (fake) out.push(kind === 'movie' ? listMovie(fake) : listShow(fake));
	}
	return out;
}

// The watch providers a title streams on, from the real provider list of the
// titles file. A title without one answers an empty region list.
function watchAnswer(fid, kind) {
	const m = kind === 'movie' ? titles.movies[fid] : null;
	const flatrate = (m?.streaming ?? []).map((s) => ({ provider_id: s.id, provider_name: s.name, logo_path: s.logo ? `/${s.logo}` : null }));
	return { id: Number(fid), results: flatrate.length ? { US: { link: '', flatrate } } : {} };
}

// Every provider the mapped movies name, for the list endpoint.
function allProviders() {
	const seen = new Map();
	for (const m of Object.values(titles.movies)) {
		for (const s of m.streaming ?? []) if (!seen.has(s.id)) seen.set(s.id, s);
	}
	return [...seen.values()].map((s) => ({ provider_id: s.id, provider_name: s.name, logo_path: s.logo ? `/${s.logo}` : null }));
}

function personAnswer(id) {
	if (Number(id) === titles.person.id) {
		const p = titles.person;
		return {
			id: p.id,
			name: p.name,
			known_for_department: p.department,
			biography: p.biography,
			birthday: p.birthday,
			deathday: null,
			place_of_birth: p.birthplace,
			profile_path: p.profile ? `/${p.profile}` : null,
			adult: false,
			known_for: p.knownFor.map((fid) => listMovie(fid))
		};
	}
	// A cast member the credits name: the real name, and no invented facts.
	const name = castNames.get(String(id));
	if (!name) return null;
	return {
		id: Number(id),
		name,
		known_for_department: 'Acting',
		biography: '',
		birthday: null,
		deathday: null,
		place_of_birth: null,
		profile_path: null,
		adult: false,
		known_for: []
	};
}

function personCredits(id) {
	if (Number(id) !== titles.person.id) return { id: Number(id), cast: [], crew: [] };
	const cast = titles.person.credits.map((c) => {
		const m = titles.movies[c.movie];
		return {
			id: Number(c.movie),
			title: m.name,
			release_date: releaseDate(m),
			character: c.character,
			job: '',
			poster_path: m.poster ? `/${m.poster}` : null,
			backdrop_path: m.backdrop ? `/${m.backdrop}` : null,
			vote_average: m.score,
			vote_count: m.votes,
			genre_ids: genreIdsOf(m.genres)
		};
	});
	return { id: titles.person.id, cast, crew: [] };
}

// Answers one TMDB read under /metadata/v1/tmdb. Returns true when answered.
function answerTmdb(res, url, path) {
	const m = (re) => path.match(re);

	if (path === '/trending/movie/week' || path === '/movie/popular' || path === '/movie/now_playing' || path === '/discover/movie') {
		return send(res, 200, page(listMovieIds.map(listMovie))), true;
	}
	// No well-known movie releases inside the capture window, so upcoming
	// answers empty instead of naming old releases as coming ones.
	if (path === '/movie/upcoming') return send(res, 200, page([])), true;
	if (path === '/trending/tv/week' || path === '/tv/popular' || path === '/tv/on_the_air') {
		return send(res, 200, page(listShowIds.map(listShow))), true;
	}
	if (path === '/discover/tv') {
		// The air-date window keeps only the shows with an episode airing in
		// it. New & Popular reads this list as "an episode came out this
		// week" and gives every title in it a new-episode fact, so a show
		// outside the window (an ended one, say) must not answer in it.
		const from = url.searchParams.get('air_date.gte') ?? '';
		const to = url.searchParams.get('air_date.lte') ?? '';
		const hits = listShowIds.filter((id) => airsBetween(id, from, to));
		return send(res, 200, page(hits.map(listShow))), true;
	}
	if (path === '/search/movie') {
		const q = squash(url.searchParams.get('query') ?? '');
		const hits = listMovieIds.filter((id) => q && squash(titles.movies[id].name).includes(q));
		return send(res, 200, page(hits.map(listMovie))), true;
	}
	if (path === '/search/tv') {
		const q = squash(url.searchParams.get('query') ?? '');
		const hits = listShowIds.filter((id) => q && squash(titles.shows[id].name).includes(q));
		return send(res, 200, page(hits.map(listShow))), true;
	}
	if (path === '/search/keyword') {
		const q = url.searchParams.get('query') ?? '';
		let h = 7;
		for (const ch of q) h = (h * 31 + ch.codePointAt(0)) % 900000;
		return send(res, 200, page([{ id: 100000 + h, name: q }])), true;
	}
	if (path === '/genre/movie/list' || path === '/genre/tv/list') {
		const names = new Set();
		for (const x of Object.values(titles.movies)) for (const g of x.genres) names.add(g);
		for (const x of Object.values(titles.shows)) for (const g of x.genres) names.add(g);
		return send(res, 200, { genres: [...names].sort().map((name) => ({ id: genreId(name), name })) }), true;
	}
	if (path === '/movie/changes') return send(res, 200, { results: [], page: 1, total_pages: 1 }), true;
	if (path === '/watch/providers/movie' || path === '/watch/providers/tv') {
		const flatrate = path.endsWith('/movie') ? allProviders() : [];
		return send(res, 200, { results: flatrate.length ? { US: { link: '', flatrate } } : {} }), true;
	}

	let mm = m(/^\/find\/([\w-]+)$/);
	if (mm) {
		const ext = mm[1];
		const source = url.searchParams.get('external_source') ?? 'imdb_id';
		if (source === 'tvdb_id') {
			const hits = listShowIds.filter((id) => String(titles.shows[id].tvdb) === ext);
			return send(res, 200, { movie_results: [], tv_results: hits.map(listShow) }), true;
		}
		const movies = listMovieIds.filter((id) => imdbOf(id) === ext);
		const shows = listShowIds.filter((id) => imdbOf(id) === ext);
		return send(res, 200, { movie_results: movies.map(listMovie), tv_results: shows.map(listShow) }), true;
	}

	mm = m(/^\/movie\/(\d+)\/release_dates$/);
	if (mm && titles.movies[mm[1]]) {
		const mv = titles.movies[mm[1]];
		return send(res, 200, { id: Number(mm[1]), results: [{ iso_3166_1: 'US', release_dates: dateEntries(mv) }] }), true;
	}
	mm = m(/^\/movie\/(\d+)\/watch\/providers$/);
	if (mm && titles.movies[mm[1]]) return send(res, 200, watchAnswer(mm[1], 'movie')), true;
	mm = m(/^\/tv\/(\d+)\/watch\/providers$/);
	if (mm && titles.shows[mm[1]]) return send(res, 200, watchAnswer(mm[1], 'tv')), true;
	mm = m(/^\/(movie|tv)\/(\d+)\/(recommendations|similar)$/);
	if (mm) {
		const kind = mm[1];
		const fid = mm[2];
		if (kind === 'movie' ? !titles.movies[fid] : !titles.shows[fid]) return send(res, 404, { status_message: 'not found' }), true;
		return send(res, 200, page(similarOf(fid, kind))), true;
	}
	mm = m(/^\/(movie|tv)\/(\d+)\/(credits|aggregate_credits)$/);
	if (mm) {
		const kind = mm[1];
		const fid = mm[2];
		if (kind === 'movie' ? !titles.movies[fid] : !titles.shows[fid]) return send(res, 404, { status_message: 'not found' }), true;
		return send(res, 200, { id: Number(fid), cast: creditsOf(fid, kind), crew: [] }), true;
	}
	mm = m(/^\/(movie|tv)\/(\d+)\/images$/);
	if (mm) {
		const kind = mm[1];
		const fid = mm[2];
		const t = kind === 'movie' ? titles.movies[fid] : titles.shows[fid];
		if (!t) return send(res, 404, { status_message: 'not found' }), true;
		return send(res, 200, {
			id: Number(fid),
			backdrops: (t.backdrops ?? (t.backdrop ? [t.backdrop] : [])).map((f) => ({ file_path: `/${f}` })),
			posters: t.poster ? [{ file_path: `/${t.poster}` }] : [],
			logos: t.logo ? [{ file_path: `/${t.logo}` }] : []
		}), true;
	}
	mm = m(/^\/collection\/(\d+)$/);
	if (mm && titles.collections[mm[1]]) {
		const c = titles.collections[mm[1]];
		const parts = c.parts.filter((id) => titles.movies[id]).map(listMovie);
		return send(res, 200, {
			id: Number(mm[1]),
			name: c.name,
			overview: '',
			poster_path: parts[0]?.poster_path ?? null,
			backdrop_path: parts[0]?.backdrop_path ?? null,
			parts
		}), true;
	}
	mm = m(/^\/person\/(\d+)\/movie_credits$/);
	if (mm) return send(res, 200, personCredits(mm[1])), true;
	mm = m(/^\/person\/(\d+)\/tv_credits$/);
	if (mm) return send(res, 200, { id: Number(mm[1]), cast: [], crew: [] }), true;
	mm = m(/^\/person\/(\d+)\/images$/);
	if (mm) {
		const p = personAnswer(mm[1]);
		if (!p) return send(res, 404, { status_message: 'not found' }), true;
		return send(res, 200, { id: Number(mm[1]), profiles: p.profile_path ? [{ file_path: p.profile_path }] : [] }), true;
	}
	mm = m(/^\/person\/(\d+)$/);
	if (mm) {
		const p = personAnswer(mm[1]);
		if (!p) return send(res, 404, { status_message: 'not found' }), true;
		return send(res, 200, p), true;
	}
	mm = m(/^\/tv\/(\d+)\/season\/(\d+)$/);
	if (mm && titles.shows[mm[1]]) {
		const season = seasonDetails(mm[1], Number(mm[2]));
		if (!season) return send(res, 404, { status_message: 'not found' }), true;
		return send(res, 200, season), true;
	}
	mm = m(/^\/tv\/(\d+)$/);
	if (mm && titles.shows[mm[1]]) return send(res, 200, showDetails(mm[1])), true;
	mm = m(/^\/movie\/(\d+)$/);
	if (mm && titles.movies[mm[1]]) return send(res, 200, movieDetails(mm[1])), true;

	// A TMDB read for an id this setup does not map answers 404, so a page
	// never mixes a real poster with a made-up name from the fakes below.
	return send(res, 404, { status_message: 'not found' }), true;
}

// ---------- pictures ----------

// The picture bytes by file name, cached after the first read.
const artCache = new Map();

// The content type and size of a picture, sniffed from its bytes. The titles
// file names JPEG and PNG files; WebP is read too because a source can answer
// it. Unknown bytes answer null and the request fails with a clear text.
function sniff(buf) {
	if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
		let i = 2;
		while (i + 9 < buf.length) {
			if (buf[i] !== 0xff) {
				i++;
				continue;
			}
			const marker = buf[i + 1];
			if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
				return { type: 'image/jpeg', w: buf.readUInt16BE(i + 7), h: buf.readUInt16BE(i + 5) };
			}
			const len = buf.readUInt16BE(i + 2);
			i += 2 + len;
		}
		return { type: 'image/jpeg', w: 0, h: 0 };
	}
	if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
		return { type: 'image/png', w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
	}
	if (buf.length > 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
		const kind = buf.toString('ascii', 12, 16);
		if (kind === 'VP8X') {
			const w = 1 + buf.readUIntLE(24, 3);
			const h = 1 + buf.readUIntLE(27, 3);
			return { type: 'image/webp', w, h };
		}
		return { type: 'image/webp', w: 0, h: 0 };
	}
	return null;
}

// Serves one picture file from the downloaded art folder. A missing file is a
// clear 404: the capture must stop rather than draw a coloured field.
function serveArtFile(res, file) {
	if (!/^[\w.-]+$/.test(file)) return send(res, 404, 'bad picture name', 'text/plain'), true;
	let buf = artCache.get(file);
	if (!buf) {
		const path = join(artDir, file);
		if (!existsSync(path)) {
			return send(res, 404, `missing picture ${file}: run node app/tests/setups/design-system-art.mjs once before the capture`, 'text/plain'), true;
		}
		buf = readFileSync(path);
		artCache.set(file, buf);
	}
	const info = sniff(buf);
	if (!info) return send(res, 404, `picture ${file} is not a readable image`, 'text/plain'), true;
	res.writeHead(200, { 'Content-Type': info.type, 'Content-Length': buf.length });
	res.end(buf);
	return true;
}

// ---------- the music catalog bundle and shelves ----------

// A stable number from a string, used for the stand-in engagement figures.
// The titles and covers are real; chart ranks and listen counts are not
// published facts, so the bundle derives stable stand-in numbers from the id.
function hash01(s) {
	let h = 2166136261;
	for (const ch of String(s)) {
		h ^= ch.codePointAt(0);
		h = Math.imul(h, 16777619);
	}
	return (h >>> 0) / 4294967296;
}

const cap = (s) => String(s).replace(/(^|[\s-])\w/g, (c) => c.toUpperCase());
const genreName = { rnb: 'R&B', 'hip-hop': 'Hip-Hop', 'soul-funk': 'Soul-Funk' };
const displayName = (kind, slug) => (kind === 'genre' ? genreName[slug] ?? cap(slug) : cap(slug));

// Builds the catalog bundle the row templates read, from the catalog section
// of the titles file. Exported so a build-time check can dry-run the engine
// against the same bytes the proxy answers with.
export function buildPool() {
	const cat = titles.catalog;
	const items = [];
	const ix = new Map();
	const add = (it) => {
		ix.set(it.id, items.length);
		items.push(it);
	};
	// The id a catalog entry answers under in the bundle: the fake id of the
	// fakes when the entry is one of the mapped artists or albums (so the
	// artist, album and library pages resolve), else its own catalog id.
	const artistId = new Map();
	for (const [cid, , , , , fake] of cat.artists) artistId.set(cid, fake || cid);
	const albumId = new Map();
	const albumArtistId = new Map();
	for (const [cid, aid, , , , , , , fakeAlbum, fakeArtist] of cat.albums) {
		albumId.set(cid, fakeAlbum || cid);
		albumArtistId.set(cid, fakeArtist || artistId.get(aid) || aid);
	}
	const artistName = new Map();
	for (const [cid, name] of cat.artists) artistName.set(artistId.get(cid) ?? cid, name);

	// Items first, with empty stand-in fields. The stand-in numbers are assigned
	// after the keys are built, because the classes below read key membership.
	for (const [cid, name] of cat.artists) {
		const id = artistId.get(cid) ?? cid;
		add({ id, k: 'r', t: name, ar: '', ai: '', d: '', ty: '', l: 0, u: 0, r: [0, 0, 0, 0, 0], c: {}, cw: 0, p: 0, m: 0, g: {}, deb: false });
	}
	const debutOf = new Map();
	for (const [cid, , , date] of cat.albums) {
		const aid = albumArtistId.get(cid);
		const prev = debutOf.get(aid);
		if (!prev || String(date) < String(prev[1])) debutOf.set(aid, [albumId.get(cid) ?? cid, date]);
	}
	for (const [cid, , title, date, , genre] of cat.albums) {
		const id = albumId.get(cid) ?? cid;
		const aid = albumArtistId.get(cid);
		add({
			id, k: 'a', t: title, ar: artistName.get(aid) ?? '', ai: aid, d: String(date), ty: 'Album',
			l: 0, u: 0, r: [0, 0, 0, 0, 0], c: {}, cw: 0, p: 0, m: 0,
			g: {}, deb: debutOf.get(aid)?.[0] === id
		});
	}

	// Keys: genres hold their albums and artists as own members, moods and
	// activities hold the albums tagged with them as fit members, decades
	// hold the albums released in them. A key lists each item once.
	const keys = {};
	const names = {};
	const keySeen = new Map();
	const member = (key, id, t, own) => {
		const i = ix.get(id);
		if (i === undefined) return;
		if (!keys[key]) {
			keys[key] = [];
			keySeen.set(key, new Set());
		}
		if (keySeen.get(key).has(i)) return;
		keySeen.get(key).add(i);
		keys[key].push([i, t, own ? 1 : 0]);
	};
	const keyName = (key, kind, slug) => {
		if (!names[key]) names[key] = { name: displayName(kind, slug), kind, parent: '' };
	};
	for (const [cid, , , genre] of cat.artists) {
		const id = artistId.get(cid) ?? cid;
		member(`genre:${genre}`, id, 1000, true);
		keyName(`genre:${genre}`, 'genre', genre);
	}
	for (const [cid, , , date, , genre, moods, activities] of cat.albums) {
		const id = albumId.get(cid) ?? cid;
		const aid = albumArtistId.get(cid);
		member(`genre:${genre}`, id, 1000, true);
		keyName(`genre:${genre}`, 'genre', genre);
		for (const mo of moods ?? []) {
			member(`mood:${mo}`, id, 800, false);
			member(`mood:${mo}`, aid, 800, false);
			keyName(`mood:${mo}`, 'mood', mo);
		}
		for (const ac of activities ?? []) {
			member(`activity:${ac}`, id, 800, false);
			member(`activity:${ac}`, aid, 800, false);
			keyName(`activity:${ac}`, 'activity', ac);
		}
		const y = String(date).slice(0, 4);
		if (/^\d{4}$/.test(y)) {
			const dec = `${y.slice(0, 3)}0s`;
			member(`decade:${dec}`, id, 1000, true);
			member(`decade:${dec}`, aid, 1000, true);
			keyName(`decade:${dec}`, 'decade', dec);
		}
	}
	// The synth-pop substyle under Pop, the way a real catalog files substyles
	// under a genre. The app shows its rows only from five artists on, and the
	// Pop page needs those rows: which rows it picks changes with the day, and
	// below twelve the page stays empty.
	const synthPop = ['Depeche Mode', 'New Order', 'Kraftwerk', 'Pet Shop Boys', 'Erasure', 'a-ha'];
	for (const [cid] of cat.albums) {
		if (!synthPop.includes(artistName.get(albumArtistId.get(cid)) ?? '')) continue;
		member('sub:synth-pop', albumId.get(cid) ?? cid, 900, false);
	}
	keyName('sub:synth-pop', 'sub', 'synth-pop');
	names['sub:synth-pop'].parent = 'genre:pop';
	for (const k of Object.keys(keys)) keys[k].sort((a, b) => a[0] - b[0]);

	// Stand-in chart data. The two captured pages read their pools as
	// classes: every class carries its own stand-in ranks, gains and listen
	// counts, so the row templates draw from different subsets instead of
	// starving each other. Ranks, gains, listens and users are not published
	// facts; the titles, dates and covers are the real facts.
	const poolIx = (key) => [...new Set((keys[key] ?? []).map((m) => m[0]))];
	const dealt = (list) => [...list].sort((a, b) => hash01(items[a].id + 'deal') - hash01(items[b].id + 'deal'));
	const yearOf = (i) => Number(String(items[i].d).slice(0, 4)) || 0;
	// take deals the first n matching items out of the list.
	const take = (list, n, filter) => {
		const out = [];
		for (let k = 0; k < list.length && out.length < n; k++) {
			if (filter && !filter(list[k])) continue;
			out.push(list[k]);
			list.splice(k, 1);
			k--;
		}
		return out;
	};
	// deal2 takes a class out of the list and gives it its stand-in numbers.
	// base sets the listen count, extra adds ranks, charts or gains. The
	// class name stays on the item for the shelves blocks, outside the JSON.
	const deal2 = (list, name, n, filter, base, extra) => {
		const got = take(list, n, filter);
		got.forEach((i, k) => {
			const it = items[i];
			it.l = Math.round(base * (0.85 + 0.3 * hash01(it.id + 'l')));
			it.u = Math.max(1, Math.round(it.l / (30 + 70 * hash01(it.id + 'u'))));
			it.m = Math.round(hash01(it.id + 'm') * 1000);
			Object.defineProperty(it, 'cls', { value: name, enumerable: false });
			if (extra) extra(it, k);
		});
		return got;
	};

	// The Pop page (genre:pop).
	const popA = dealt(poolIx('genre:pop').filter((i) => items[i].k === 'a'));
	const popR = dealt(poolIx('genre:pop').filter((i) => items[i].k === 'r'));
	deal2(popA, 'y2026', 99, (i) => yearOf(i) === 2026, 2e4);
	deal2(popA, 'greats', 16, null, 5e6);
	deal2(popA, 'old', 6, (i) => yearOf(i) <= 2010, 2e6);
	deal2(popA, 'mid', 18, (i) => yearOf(i) >= 2011 && yearOf(i) <= 2021, 1.2e6);
	deal2(popA, 'us', 18, null, 9e4, (it, k) => {
		it.c.us = k + 1;
	});
	deal2(popA, 'world', 8, null, 8e4, (it) => {
		it.cw = 40 + Math.floor(hash01(it.id + 'cw') * 50);
	});
	deal2(popA, 'climb', 2, null, 7e4, (it) => {
		it.g.us = 100 + Math.floor(hash01(it.id + 'g') * 500);
	});
	const oneCountries = ['gb', 'de', 'fr', 'jp', 'br', 'au', 'nl', 'se'];
	deal2(popA, 'one', 6, null, 6e4, (it, k) => {
		it.c[oneCountries[k % oneCountries.length]] = 1;
	});
	deal2(popA, 'multi', 14, null, 5e4, (it, k) => {
		it.c.gb = 20 + k;
		it.c.de = 30 + k;
		it.c.fr = 40 + k;
	});
	deal2(popA, 'week', 10, null, 9e4, (it, k) => {
		it.r[0] = 20 + k;
	});
	deal2(popA, 'tile', 8, null, 4e4);
	deal2(popA, 'year', 12, (i) => yearOf(i) <= 2024, 3e4, (it, k) => {
		it.r[2] = 30 + k;
	});
	deal2(popA, 'rest', 99, null, 1e5);
	deal2(popR, 'art-chart', 10, null, 5e7, (it, k) => {
		it.c.us = k + 1;
	});
	deal2(popR, 'art-week', 8, null, 3e7, (it, k) => {
		it.r[0] = 15 + k;
	});
	deal2(popR, 'art-plain', 99, null, 2e7);
	// The synth-pop substyle albums: eight carry a week rank so the
	// substyle's own rows have a charting subset.
	const subA = dealt(poolIx('sub:synth-pop').filter((i) => items[i].k === 'a' && !items[i].cls));
	deal2(subA, 'sub', 8, null, 9e4, (it, k) => {
		it.r[0] = 40 + k;
	});
	deal2(subA, 'subrest', 99, null, 8e4);

	// The Focus page (mood:focus).
	const focA = dealt(poolIx('mood:focus').filter((i) => items[i].k === 'a'));
	const focR = dealt(poolIx('mood:focus').filter((i) => items[i].k === 'r'));
	deal2(focA, 'f2026', 99, (i) => yearOf(i) === 2026, 2e4);
	deal2(focA, 'fgreats', 12, null, 5e6);
	// The gems class sits in the middle listen band with few users each, so
	// the hidden-gems row draws from it alone.
	deal2(focA, 'fgems', 16, null, 1.5e6, (it) => {
		it.u = Math.max(1, Math.round(it.l / (400 + 200 * hash01(it.id + 'u'))));
	});
	deal2(focA, 'fold', 12, (i) => yearOf(i) <= 2010, 2e6);
	deal2(focA, 'fmid', 12, (i) => yearOf(i) >= 2011 && yearOf(i) <= 2021, 1.2e6);
	deal2(focA, 'fnow', 16, null, 9e4, (it, k) => {
		if (k < 10) it.c.us = k + 1;
		else it.r[3] = k - 9;
	});
	deal2(focA, 'feurope', 14, null, 8e4, (it, k) => {
		it.c.de = 40 + k;
		it.c.fr = 50 + k;
	});
	deal2(focA, 'fca', 12, null, 7e4, (it, k) => {
		it.c.ca = 40 + k;
	});
	// Week ranks sit far down the list, so the right-now row does not take
	// them and the most-played row keeps them.
	deal2(focA, 'fweek', 14, null, 9e4, (it, k) => {
		it.r[0] = 200 + k;
	});
	deal2(focA, 'ftile', 12, null, 4e4);
	deal2(focA, 'frest', 99, null, 1e5);
	deal2(focR, 'fart-chart', 8, null, 1e7, (it, k) => {
		it.c.us = k + 1;
	});
	deal2(focR, 'fart-week', 8, null, 3e7, (it, k) => {
		it.r[0] = 15 + k;
	});
	deal2(focR, 'fart-plain', 99, null, 5e7);

	// Every other item keeps a low stand-in listen count, so the
	// listen-sorted rows of the captured pages never reach them.
	for (const it of items) {
		if (it.l > 0) continue;
		const base = it.k === 'r' ? 1e7 : 1e5;
		it.l = Math.round(base * (0.85 + 0.3 * hash01(it.id + 'l')));
		it.u = Math.max(1, Math.round(it.l / (30 + 70 * hash01(it.id + 'u'))));
		it.m = Math.round(hash01(it.id + 'm') * 1000);
		Object.defineProperty(it, 'cls', { value: 'rest', enumerable: false });
	}
	// Popularity follows the charts. The many-country score is its own
	// stand-in and only the world class carries it.
	for (const it of items) {
		it.p = Math.max(0, ...Object.values(it.c).map((r) => (101 - r) * 10));
	}
	return { version: 'ds-titles-1', built: new Date().toISOString(), items, keys, names };
}

// The shelves answer: the list blocks the row templates read, from the same
// catalog. Block items name bundle ids, so every ref resolves. Exported so a
// build-time check can dry-run the engine against the same bytes the proxy
// answers with.
export function buildShelves(pool) {
	const albums = pool.items.filter((it) => it.k === 'a');
	const artists = pool.items.filter((it) => it.k === 'r');
	const byListens = (l) => [...l].sort((a, b) => b.l - a.l);
	// The gain of an item over the week, summed over its charts.
	const gainOf = (it) => Object.values(it.g).reduce((s, v) => s + v, 0);
	const item = (it, rank) => ({
		kind: it.k === 'r' ? 'artist' : 'album',
		mbid: it.id,
		artist_mbid: it.k === 'r' ? it.id : it.ai,
		title: it.t,
		artist_name: it.k === 'r' ? it.t : it.ar,
		rank,
		prev: rank,
		peak: rank,
		days: 1 + Math.floor(hash01(it.id + 'd') * 400),
		streams: it.l,
		release_date: it.d,
		song: '',
		p: it.p / 1000,
		m: it.m / 1000
	});
	// A block takes an already-ordered list and keeps its first n items.
	const block = (ordered, n) => ordered.slice(0, n).map((it, i) => item(it, i + 1));
	// A mid slice skips the very top, so the tile rows draw from their own
	// subset instead of repeating the chart rows.
	const mid = (ordered, from, n) => ordered.slice(from, from + n);
	const blocks = {};
	blocks.top_now = block([...albums].sort((a, b) => (a.c.us ?? 999) - (b.c.us ?? 999)), 24);
	blocks.top_world = block([...albums].filter((a) => a.cw > 0).sort((a, b) => b.cw - a.cw || b.p - a.p), 24);
	blocks.albums_week = block([...albums].filter((a) => a.r[0] > 0).sort((a, b) => a.r[0] - b.r[0]), 24);
	blocks.albums_world = block([...albums].filter((a) => a.r[4] > 0).sort((a, b) => a.r[4] - b.r[4]), 24);
	blocks.artists_week = block(byListens(artists), 16);
	blocks.climbing = block([...albums].filter((a) => gainOf(a) > 0).sort((a, b) => gainOf(b) - gainOf(a)), 24);
	blocks.new_entries = block([...albums].sort((a, b) => String(b.d).localeCompare(String(a.d))), 24);
	blocks.new_friday = block([...albums].sort((a, b) => String(b.d).localeCompare(String(a.d))), 24);
	blocks.big_new_albums = block([...albums].filter((a) => a.cw > 0).sort((a, b) => String(b.d).localeCompare(String(a.d))), 24);
	blocks.singles_artists = block(byListens(artists), 16);
	blocks.long_runners = block(mid(byListens(albums), 8, 24), 24);
	blocks.number_ones = block([...albums].filter((a) => Object.values(a.c).includes(1)).sort((a, b) => b.l - a.l), 16);
	blocks.comebacks = block([...albums].sort((a, b) => hash01(a.id + 'cb') - hash01(b.id + 'cb')), 16);
	blocks.neighbor = block([...albums].sort((a, b) => (a.c.gb ?? 999) - (b.c.gb ?? 999)), 24);
	blocks.video_artists = block(byListens(artists), 12);
	blocks['tile:decades'] = block([...albums].sort((a, b) => String(a.d).localeCompare(String(b.d))), 24);
	blocks['tile:fresh_faces'] = block([...albums].filter((a) => a.deb).sort((a, b) => b.l - a.l), 16);
	// The tile block names are the ones the row engine looks up: soul-funk
	// answers as soul, and the studying, gym and running activities share the
	// focus and workout tiles.
	const tileName = { 'soul-funk': 'soul', studying: 'focus', gym: 'workout', running: 'workout' };
	for (const key of Object.keys(pool.names)) {
		const kind = key.slice(0, key.indexOf(':'));
		const slug = key.slice(key.indexOf(':') + 1);
		if (kind === 'genre' || kind === 'mood' || kind === 'activity') {
			const members = (pool.keys[key] ?? []).map(([i]) => pool.items[i]).filter((it) => it.k === 'a');
			blocks[`tile:${tileName[slug] ?? slug}`] = block(mid(byListens(members), 6, 24), 24);
		}
	}
	// The two captured pages read their tile blocks from their own classes,
	// so the tile rows draw from the subset the class design gave them.
	const byClass = (name) => pool.items.filter((it) => it.cls === name);
	blocks['tile:pop'] = block(byClass('tile'), 24);
	blocks['tile:focus'] = block(byClass('ftile'), 24);
	return {
		region: 'global',
		chart_region: 'us',
		neighbor_region: 'gb',
		season: '',
		as_of: new Date().toISOString().slice(0, 10),
		blocks
	};
}

const pool = buildPool();
const poolBody = JSON.stringify(pool);
const poolEtag = '"ds-titles-1"';
const shelves = buildShelves(pool);

// Every music picture a page can ask for, as kind and id pairs: the pool
// items the browse pages and the shelves name, and the Library artists with
// their albums. The seed warms these through the app before any capture,
// because a first ask answers 204 while the app fetches behind it and the
// page's own retry comes only after 20 seconds, past the picture gate.
export function dsMusicArtIds() {
	const out = new Map();
	for (const it of pool.items) out.set(it.id, it.k === 'r' ? 'artist' : 'album');
	for (const [mbid, a] of Object.entries(titles.artists)) {
		out.set(mbid, 'artist');
		for (const alid of Object.keys(a.albums)) out.set(alid, 'album');
	}
	return [...out.entries()].map(([id, kind]) => ({ id, kind }));
}

// Every music id the answers name, with the picture file that stands for it.
// Artists answer their photo, albums their cover. Mapped catalog entries answer
// under their fake id as well as their catalog id, the way the bundle names them.
const musicArt = new Map();
const putArt = (id, kind, file) => {
	if (id && file) musicArt.set(String(id).toLowerCase(), { kind, file });
};
for (const [mbid, a] of Object.entries(titles.artists)) {
	putArt(mbid, 'artist', a.photo);
	for (const [alid, al] of Object.entries(a.albums)) putArt(alid, 'album', al.cover);
}
for (const [cid, , photo, , , fake] of titles.catalog.artists) {
	putArt(cid, 'artist', photo);
	putArt(fake, 'artist', photo);
}
for (const [cid, , , , cover, , , , fakeAlbum] of titles.catalog.albums) {
	putArt(cid, 'album', cover);
	putArt(fakeAlbum, 'album', cover);
}

// The picture records the batch call answers, with the real size of each file.
function pictureRecord(file) {
	const path = join(artDir, file);
	if (!existsSync(path)) return null;
	const info = sniff(readFileSync(path));
	if (!info || info.w <= 0 || info.h <= 0) return null;
	return { v: 'ds1', w: info.w, h: info.h, color: '' };
}

// ---------- the music endpoints ----------

// Answers one read under /metadata/v1/music (and /metadata/v1/img). Returns
// true when answered. req carries the headers (the pools read is conditional).
function answerMusic(res, req, url, path) {
	const m = (re) => path.match(re);

	if (path === '/pools') {
		if (req.headers['if-none-match'] === poolEtag) {
			res.writeHead(304, { ETag: poolEtag });
			res.end();
			return true;
		}
		res.writeHead(200, { 'Content-Type': 'application/json', ETag: poolEtag, 'Content-Length': Buffer.byteLength(poolBody) });
		res.end(poolBody);
		return true;
	}
	if (path === '/lists/shelves') return send(res, 200, shelves), true;
	if (path === '/genres') {
		const genres = Object.keys(pool.names)
			.filter((k) => k.startsWith('genre:'))
			.map((k) => {
				const slug = k.slice('genre:'.length);
				const count = (pool.keys[k] ?? []).filter(([i]) => pool.items[i].k === 'a').length;
				let h = 0;
				for (const ch of k) h = (Math.imul(h, 16777619) ^ ch.codePointAt(0)) >>> 0;
				return { slug, name: displayName('genre', slug), hue: h % 24, count, art: '' };
			});
		return send(res, 200, { region: url.searchParams.get('region') ?? 'global', genres }), true;
	}
	if (path === '/charts') {
		const genre = url.searchParams.get('genre') ?? '';
		const kind = url.searchParams.get('kind') ?? 'albums';
		const list = pool.items.filter((it) => it.k === 'a' && (!genre || albumGenreOf(it.id) === genre));
		const items = [...list].sort((a, b) => b.l - a.l).slice(0, 20).map((it, i) => ({
			rank: i + 1,
			chart_rank: i + 1,
			mbid: it.id,
			artist_mbid: it.ai,
			title: it.t,
			artist_name: it.ar,
			release_date: it.d,
			explicit: false,
			genres: genre ? [genre] : [],
			cover: '',
			p: it.p / 1000,
			f7: hash01(it.id + 'f7'),
			f14: hash01(it.id + 'f14'),
			f60: hash01(it.id + 'f60')
		}));
		return send(res, 200, { region: url.searchParams.get('region') ?? 'global', kind, genre, items }), true;
	}
	if (path === '/charts/rising') {
		const items = pool.items
			.filter((it) => it.k === 'r')
			.sort((a, b) => b.m - a.m)
			.slice(0, 20)
			.map((it, i) => ({ mbid: it.id, name: it.t, listeners: it.l, gain: Math.round(it.l * 0.01 * hash01(it.id + 'g')), rank: i + 1 }));
		return send(res, 200, { as_of: new Date().toISOString().slice(0, 10), items }), true;
	}
	if (path === '/suggest') {
		const q = squash(url.searchParams.get('q') ?? '');
		const all = [
			...Object.entries(titles.artists).map(([mbid, a]) => ({ mbid, name: a.name })),
			...titles.catalog.artists.map(([mbid, name]) => ({ mbid, name }))
		];
		const hits = q ? all.filter((a) => squash(a.name).includes(q)) : all;
		return send(res, 200, { suggestions: hits.slice(0, 8).map((a) => ({ mbid: a.mbid, name: a.name, type: 'artist' })) }), true;
	}
	if (path === '/pictures') {
		const out = { artists: {}, albums: {} };
		for (const list of ['artists', 'albums']) {
			for (const raw of (url.searchParams.get(list) ?? '').split(',')) {
				const id = raw.trim().toLowerCase();
				if (!id) continue;
				const art = musicArt.get(id);
				if (!art) continue;
				const rec = pictureRecord(art.file);
				if (!rec) continue;
				if (list === 'artists') out.artists[id] = { photo: rec };
				else out.albums[id] = { cover: rec };
			}
		}
		return send(res, 200, out), true;
	}
	let mm = m(/^\/img\/(album|artist|wide|logo)\/([0-9a-f-]{36})\/([\w.]+)$/);
	if (mm) {
		const art = musicArt.get(mm[2].toLowerCase());
		if (!art || art.kind !== mm[1]) {
			return send(res, 404, `no ${mm[1]} picture stored for ${mm[2]}`, 'text/plain'), true;
		}
		return serveArtFile(res, art.file);
	}
	mm = m(/^\/top-songs\/([0-9a-f-]{36})$/);
	if (mm) {
		const artist = titles.artists[mm[1].toLowerCase()] ?? titles.artists[mm[1]];
		if (!artist) return send(res, 404, { error: 'not found' }), true;
		// The top songs stand in as the tracks of the newest albums; the
		// titles and lengths are real, the order is not a published chart.
		const albums = Object.entries(artist.albums).sort((x, y) => String(y[1].date).localeCompare(String(x[1].date)));
		const songs = [];
		for (const [alid, al] of albums) {
			for (const [n, title, secs] of al.tracks ?? []) {
				if (songs.length >= 5) break;
				songs.push({
					title,
					length_ms: Math.round(secs * 1000),
					explicit: false,
					album: al.title,
					cover: al.cover ? `/metadata/v1/img/album/${alid.toLowerCase()}/500.webp` : ''
				});
			}
			if (songs.length >= 5) break;
		}
		return send(res, 200, { mbid: mm[1].toLowerCase(), source: 'deezer', songs }), true;
	}
	mm = m(/^\/discography\/([0-9a-f-]{36})$/);
	if (mm) return send(res, 200, { mbid: mm[1].toLowerCase(), source: 'musicbrainz', albums: [] }), true;
	mm = m(/^\/album\/([0-9a-f-]{36})$/);
	if (mm) {
		const found = findAlbum(mm[1].toLowerCase());
		if (!found) return send(res, 404, { error: 'not found' }), true;
		const { artist, alid, al } = found;
		const pressingId = alid.replace(/^b/, 'c');
		const tracks = (al.tracks ?? []).map(([n, title, secs], i) => ({
			disc: 1,
			position: i + 1,
			number: String(n),
			title,
			length_ms: Math.round(secs * 1000),
			recording: `e${alid.slice(1, 8)}-0000-4000-8000-${String(n).padStart(12, '0')}`
		}));
		const edition = {
			id: pressingId,
			title: al.title,
			status: 'Official',
			date: al.date,
			country: 'XW',
			formats: ['Digital Media'],
			track_count: tracks.length,
			disambiguation: ''
		};
		return send(res, 200, {
			mbid: alid.toLowerCase(),
			title: al.title,
			edition,
			tracks,
			editions: [edition],
			edition_count: 1,
			editions_complete: true
		}), true;
	}
	if (path === '/releases') {
		const from = url.searchParams.get('from') ?? '';
		const to = url.searchParams.get('to') ?? '';
		const items = pool.items
			.filter((it) => it.k === 'a' && it.d && (!from || it.d >= from) && (!to || it.d <= to))
			.sort((a, b) => String(a.d).localeCompare(String(b.d)))
			.slice(0, 90)
			.map((it) => ({
				mbid: it.id,
				artist_mbid: it.ai,
				title: it.t,
				artist_name: it.ar,
				release_date: it.d,
				type: 'album',
				secondary_types: [],
				tags: []
			}));
		return send(res, 200, { items }), true;
	}
	if (path === '/listeners') {
		const ids = (url.searchParams.get('artists') ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
		const items = ids.map((id) => {
			const it = pool.items.find((x) => x.id.toLowerCase() === id);
			return it ? { mbid: id, listeners: it.l } : null;
		}).filter(Boolean);
		return send(res, 200, { items }), true;
	}
	if (path === '/similar-set') {
		const seeds = (url.searchParams.get('seeds') ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
		const out = { seeds: [] };
		for (const seed of seeds) {
			const it = pool.items.find((x) => x.id.toLowerCase() === seed);
			if (!it) continue;
			// Similar artists stand in as the other artists of the same genre.
			const genre = it.k === 'r' ? artistGenreOf(it.id) : albumGenreOf(it.id);
			const sims = pool.items
				.filter((x) => x.k === 'r' && x.id !== it.id && artistGenreOf(x.id) === genre)
				.slice(0, 8)
				.map((x) => ({ mbid: x.id, name: x.t, s: 0.3 + 0.6 * hash01(seed + x.id), source: 'stand-in' }));
			out.seeds.push({ mbid: seed, artists: sims });
		}
		return send(res, 200, out), true;
	}
	if (path === '/artist-data') {
		const ids = (url.searchParams.get('artists') ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
		const out = { artists: [] };
		for (const id of ids) {
			const it = pool.items.find((x) => x.id.toLowerCase() === id && x.k === 'r');
			if (!it) continue;
			const genre = artistGenreOf(it.id);
			const albums = pool.items
				.filter((x) => x.k === 'a' && x.ai === it.id)
				.sort((a, b) => b.l - a.l)
				.slice(0, 5)
				.map((x) => ({ mbid: x.id, title: x.t, type: 'Album', date: x.d, listeners: x.l, artists: [it.id], artist_names: [it.t] }));
			out.artists.push({ mbid: id, genres: genre ? [{ name: genre, count: 10 }] : [], albums });
		}
		return send(res, 200, out), true;
	}
	return false;
}

// The genre of an artist or album id, fake id or catalog id alike. Built once
// from the catalog section, the same mapping buildPool uses.
const genreOfId = (() => {
	const artists = new Map();
	const albums = new Map();
	const artistId = new Map();
	for (const [cid, , , , , fake] of titles.catalog.artists) artistId.set(cid, fake || cid);
	for (const [cid, , , genre] of titles.catalog.artists) artists.set(artistId.get(cid) ?? cid, genre);
	for (const [cid, , , , , genre, , , fakeAlbum] of titles.catalog.albums) albums.set(fakeAlbum || cid, genre);
	return (id) => artists.get(id) ?? albums.get(id) ?? '';
})();
const albumGenreOf = (id) => genreOfId(id);
const artistGenreOf = (id) => genreOfId(id);

// Finds a mapped album by its fake release-group id, for the album answers.
function findAlbum(id) {
	for (const [mbid, a] of Object.entries(titles.artists)) {
		for (const [alid, al] of Object.entries(a.albums)) {
			if (alid.toLowerCase() === id) return { artist: a, mbid, alid, al };
		}
	}
	return null;
}

// ---------- the MusicBrainz front ----------

function mbArtist(mbid, a) {
	// The genres are the real ones the titles file holds; their vote counts
	// are stand-in sort keys (MusicBrainz votes are not published facts).
	// No relations are answered: no member lists were fetched.
	return {
		id: mbid,
		name: a.name,
		'sort-name': a.name,
		type: a.type,
		country: a.country,
		disambiguation: '',
		score: 100,
		'life-span': { ended: a.ended },
		genres: (a.genres ?? []).map((name, i) => ({ name, count: 100 - i })),
		relations: []
	};
}

// Answers one MusicBrainz read. Returns true when answered.
function answerMusicBrainz(res, url, path) {
	if (path === '/ws/2/artist') {
		const q = squash(url.searchParams.get('query') ?? '');
		const hits = Object.entries(titles.artists).filter(([, a]) => q && squash(a.name).includes(q));
		return send(res, 200, { artists: hits.map(([mbid, a]) => mbArtist(mbid, a)) }), true;
	}
	const one = path.match(/^\/ws\/2\/artist\/([0-9a-f-]{36})$/);
	if (one) {
		const a = titles.artists[one[1]];
		return a ? send(res, 200, mbArtist(one[1], a)) : send(res, 404, { error: 'Not Found' }), true;
	}
	if (path === '/ws/2/release-group') {
		const a = titles.artists[url.searchParams.get('artist') ?? ''];
		if (!a) return send(res, 200, { 'release-group-count': 0, 'release-groups': [] }), true;
		const all = Object.entries(a.albums).map(([alid, al]) => ({
			id: alid,
			title: al.title,
			'primary-type': 'Album',
			'secondary-types': [],
			'first-release-date': al.date,
			disambiguation: ''
		}));
		// The client pages with limit and offset, so honor both.
		const limit = Math.max(1, Number(url.searchParams.get('limit') ?? 100) || 100);
		const offset = Math.max(0, Number(url.searchParams.get('offset') ?? 0) || 0);
		return send(res, 200, { 'release-group-count': all.length, 'release-groups': all.slice(offset, offset + limit) }), true;
	}
	if (path === '/ws/2/release') {
		const found = findAlbum((url.searchParams.get('release-group') ?? '').toLowerCase());
		if (!found) return send(res, 200, { 'release-count': 0, releases: [] }), true;
		const { alid, al } = found;
		const pressingId = alid.replace(/^b/, 'c');
		const tracks = (al.tracks ?? []).map(([n, title, secs], i) => ({
			id: `d${alid.slice(1, 8)}-0000-4000-8000-${String(n).padStart(12, '0')}`,
			position: i + 1,
			title,
			length: Math.round(secs * 1000),
			recording: { id: `e${alid.slice(1, 8)}-0000-4000-8000-${String(n).padStart(12, '0')}`, length: Math.round(secs * 1000) }
		}));
		return send(res, 200, {
			'release-count': 1,
			releases: [{
				id: pressingId,
				title: al.title,
				status: 'Official',
				country: 'XW',
				date: al.date,
				disambiguation: '',
				media: [{ position: 1, format: 'Digital Media', tracks }]
			}]
		}), true;
	}
	return false;
}

// ---------- the TVmaze front ----------

function mazeShow(fid) {
	const s = titles.shows[fid];
	const runtimes = s.seasons.flatMap((x) => x.episodes.map((e) => e[3])).filter((r) => r > 0);
	return {
		id: Number(s.tvmaze),
		name: s.name,
		premiered: s.first,
		ended: s.last || null,
		summary: `<p>${s.overview}</p>`,
		language: 'English',
		status: titleCase(s.status),
		averageRuntime: runtimes.length ? runtimes[0] : 42,
		schedule: { time: '21:00' },
		network: { name: s.network, country: { timezone: 'America/New_York' } },
		externals: { thetvdb: Number(s.tvdb), imdb: imdbOf(fid) },
		image: null
	};
}

// Answers one TVmaze read. Returns true when answered.
function answerTvmaze(res, url, path) {
	if (path === '/search/shows') {
		const q = squash(url.searchParams.get('q') ?? '');
		const hits = Object.keys(titles.shows).filter((fid) => q && squash(titles.shows[fid].name).includes(q));
		return send(res, 200, hits.map((fid) => ({ score: 1, show: mazeShow(fid) }))), true;
	}
	if (path === '/lookup/shows') {
		const tvdb = url.searchParams.get('thetvdb');
		const imdb = url.searchParams.get('imdb');
		const fid = Object.keys(titles.shows).find((id) => (tvdb && String(titles.shows[id].tvdb) === tvdb) || (imdb && imdbOf(id) === imdb));
		return fid ? send(res, 200, mazeShow(fid)) : send(res, 404, { name: 'Not Found' }), true;
	}
	const eps = path.match(/^\/shows\/(\d+)\/episodes$/);
	const one = path.match(/^\/shows\/(\d+)$/);
	const fid = Object.keys(titles.shows).find((id) => String(titles.shows[id].tvmaze) === String((eps ?? one)?.[1]));
	if (fid && eps) {
		const s = titles.shows[fid];
		const out = [];
		for (const season of s.seasons) {
			for (const e of season.episodes) {
				out.push({
					id: Number(s.tvmaze) * 1000 + season.n * 100 + Number(e[0]),
					season: season.n === 0 ? 1 : season.n,
					number: season.n === 0 ? null : Number(e[0]),
					name: e[1],
					airdate: e[2],
					airstamp: `${e[2]}T01:00:00+00:00`,
					runtime: e[3]
				});
			}
		}
		return send(res, 200, out), true;
	}
	if (fid && one) return send(res, 200, mazeShow(fid)), true;
	return false;
}

// ---------- the Torznab front ----------

// Release names follow the usual scene form, with the lab group tag. The
// names are real titles; the hashes are stable stand-ins derived the way the
// fake indexer derives them.
const dotted = (name) => name.replace(/[^A-Za-z0-9]+/g, '.');
const nameHash = (name, seed) => [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, seed).toString(16).padStart(8, '0').repeat(5);
const movieHash = (fid, n) => `${fid}`.padStart(8, '0') + `${n}`.repeat(32);

function torznabItem(name, size, seeders, hash, posted) {
	return `<item><title>${name}</title><guid>${name}</guid><pubDate>${posted}</pubDate>` +
		`<enclosure url="http://127.0.0.1:${dsIndexerPort}/dl/${hash}.torrent" length="${size}" type="application/x-bittorrent"/>` +
		`<torznab:attr name="seeders" value="${seeders}"/><torznab:attr name="peers" value="${seeders + 5}"/>` +
		`<torznab:attr name="infohash" value="${hash}"/></item>`;
}

const rss = (items) => `<?xml version="1.0"?><rss version="2.0" xmlns:torznab="http://torznab.com/schemas/2015/feed"><channel><title>lab</title>${items}</channel></rss>`;

const CAPS = '<?xml version="1.0"?><caps><limits max="50"/><searching><search available="yes" supportedParams="q"/>' +
	'<movie-search available="yes" supportedParams="q,imdbid"/><tv-search available="yes" supportedParams="q,season,ep,tvdbid"/>' +
	'<music-search available="yes" supportedParams="q,artist,album"/></searching>' +
	'<categories><category id="2000"/><category id="3000"/><category id="5000"/></categories></caps>';

// The day after the last episode a release holds aired, so a release is never
// posted before its episode came out.
function postedAfter(dates) {
	const last = dates.filter(Boolean).sort().pop();
	const d = last ? new Date(Date.parse(`${last}T00:00:00Z`) + 86400000) : new Date(Date.UTC(2024, 0, 1));
	return d.toUTCString().replace('GMT', '+0000');
}

function movieReleases(fid) {
	const m = titles.movies[fid];
	const base = `${dotted(m.name)}.${m.year}`;
	const posted = 'Mon, 01 Jan 2024 00:00:00 +0000';
	return torznabItem(`${base}.1080p.WEB-DL.H264-LAB`, 4000000000, 50, movieHash(fid, 1), posted) +
		torznabItem(`${base}.720p.WEB.H264-LAB`, 1500000000, 20, movieHash(fid, 2), posted) +
		torznabItem(`${base}.HDCAM.x264-NOPE`, 1000000000, 5, movieHash(fid, 3), posted);
}

function showReleases(fid, season, ep) {
	const s = titles.shows[fid];
	const name = dotted(s.name);
	const two = (n) => String(n).padStart(2, '0');
	const today = new Date().toISOString().slice(0, 10);
	// Only episodes that have aired by today have a release, as on a real site.
	const aired = (s.seasons.find((x) => x.n === season)?.episodes ?? []).filter((e) => e[2] && e[2] <= today);
	const holds = ep !== null ? aired.filter((e) => Number(e[0]) === ep) : aired;
	if (!holds.length) return '';
	const posted = postedAfter(holds.map((e) => e[2]));
	if (ep !== null) {
		const code = `S${two(season)}E${two(ep)}`;
		return torznabItem(`${name}.${code}.1080p.WEB-DL.H264-LAB`, 1200000000, 40, nameHash(`${name}.${code}.1080p.WEB-DL.H264-LAB`, 7), posted) +
			torznabItem(`${name}.${code}.720p.WEB.H264-LAB`, 600000000, 30, nameHash(`${name}.${code}.720p.WEB.H264-LAB`, 7), posted);
	}
	const pack = `${name}.S${two(season)}.1080p.WEB-DL.H264-LAB`;
	return torznabItem(pack, aired.length * 1200000000, 60, nameHash(pack, 7), posted) +
		aired.map((e) => {
			const n = `${name}.S${two(season)}E${two(Number(e[0]))}.1080p.WEB-DL.H264-LAB`;
			return torznabItem(n, 1200000000, 40, nameHash(n, 7), posted);
		}).join('');
}

function albumReleases(artistName, albumTitle, year) {
	const base = `${artistName} - ${albumTitle} (${year})`;
	const one = (suffix, size, seeders) => {
		const n = `${base} ${suffix}`;
		return torznabItem(n, size, seeders, nameHash(n, 11), 'Mon, 01 Jan 2024 00:00:00 +0000');
	};
	return one('[FLAC]', 60000000, 30) + one('[MP3 320]', 20000000, 40) + one('[128kbps]', 9000000, 50);
}

// Answers one Torznab read on the indexer front. Returns true when answered.
function answerIndexer(res, url, path) {
	res.setHeader('Content-Type', 'application/xml');
	if (url.searchParams.get('apikey') !== indexerKey) {
		res.statusCode = 401;
		res.end('<error code="100" description="wrong key"/>');
		return true;
	}
	const t = url.searchParams.get('t');
	if (t === 'tvsearch') {
		const tvdb = url.searchParams.get('tvdbid');
		const q = squash(url.searchParams.get('q') ?? '');
		const fid = Object.keys(titles.shows).find((id) => (tvdb && String(titles.shows[id].tvdb) === String(tvdb)) || (q && squash(titles.shows[id].name).startsWith(q)));
		const season = Number(url.searchParams.get('season') ?? '0');
		const epRaw = url.searchParams.get('ep');
		const items = fid ? showReleases(fid, season, epRaw !== null ? Number(epRaw) : null) : '';
		setTimeout(() => res.end(rss(items)), fid ? 1500 : 0);
		return true;
	}
	// An album search names an artist and one of its albums.
	const words = squash(`${url.searchParams.get('artist') ?? ''}${url.searchParams.get('album') ?? ''}${url.searchParams.get('q') ?? ''}`);
	if (t === 'music' || t === 'search') {
		const hit = Object.entries(titles.artists).find(([, a]) => words && words.startsWith(squash(a.name)));
		if (hit) {
			const [, a] = hit;
			const album = Object.values(a.albums).find((al) => words === squash(a.name + al.title));
			if (album) {
				const items = albumReleases(a.name, album.title, String(album.date).slice(0, 4));
				setTimeout(() => res.end(rss(items)), 1500);
				return true;
			}
		}
	}
	if (t === 'movie' || t === 'search') {
		const imdb = url.searchParams.get('imdbid');
		const q = squash(url.searchParams.get('q') ?? '');
		const fid = Object.keys(titles.movies).find((id) => (imdb && imdbOf(id) === `tt${imdb}`) || (q && squash(titles.movies[id].name).startsWith(q)));
		const items = fid ? movieReleases(fid) : '';
		setTimeout(() => res.end(rss(items)), fid ? 2500 : 0);
		return true;
	}
	res.end(CAPS);
	return true;
}

// ---------- the qBittorrent front ----------

// The torrents the seed adds by hand keep their hashes; their names become
// real release names, so the Downloads page shows no made-up name next to a
// real poster.
const qbitNames = new Map(Object.entries(titles.names.qbit ?? {}).map(([h, n]) => [h.toLowerCase(), n]));

function rewriteQbit(body, path) {
	let data;
	try {
		data = JSON.parse(body);
	} catch {
		return body;
	}
	const rename = (t) => {
		if (t && typeof t === 'object' && qbitNames.has(String(t.hash ?? '').toLowerCase())) t.name = qbitNames.get(String(t.hash).toLowerCase());
	};
	if (path === '/api/v2/torrents/info' && Array.isArray(data)) data.forEach(rename);
	else if (path === '/api/v2/sync/maindata' && data.torrents) Object.values(data.torrents).forEach(rename);
	else return body;
	return JSON.stringify(data);
}

// ---------- pass-through ----------

// Passes the request on to one upstream and pipes the answer back. When
// rewrite names a path, the answer is buffered and transformed first.
function proxyTo(res, req, port, rewrite) {
	const upstream = request(
		{ host: '127.0.0.1', port, path: req.url, method: req.method, headers: { ...req.headers, host: `127.0.0.1:${port}` } },
		(up) => {
			if (!rewrite) {
				res.writeHead(up.statusCode ?? 502, up.headers);
				up.pipe(res);
				return;
			}
			const chunks = [];
			up.on('data', (c) => chunks.push(c));
			up.on('end', () => {
				const body = rewrite(Buffer.concat(chunks).toString('utf8'), new URL(req.url ?? '/', 'http://x').pathname);
				const headers = { ...up.headers, 'content-length': Buffer.byteLength(body) };
				res.writeHead(up.statusCode ?? 502, headers);
				res.end(body);
			});
		}
	);
	upstream.on('error', () => {
		res.writeHead(502, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify({ error: 'fake service unreachable' }));
	});
	req.pipe(upstream);
}

// ---------- the servers ----------

// Starts the four design system fronts. The returned function closes them.
export function startDsFakes() {
	const main = createServer((req, res) => {
		const url = new URL(req.url ?? '/', 'http://x');
		const path = url.pathname;
		try {
			// Pictures of movies, shows and people, under the TMDB image route.
			const img = path.match(/^\/images\/(?:w\d+|original)\/(.+)$/);
			if (img) {
				serveArtFile(res, img[1]);
				return;
			}
			// The same pictures under the metadata server's own picture root.
			// The app's artwork cache stores a picture only from its allowed
			// sources, and those name this root, not the TMDB image route, so
			// the setup points the TMDB image base here (design-system.mjs).
			const imgRoot = path.match(/^\/metadata\/v1\/img\/images\/(?:w\d+|original)\/(.+)$/);
			if (imgRoot) {
				serveArtFile(res, imgRoot[1]);
				return;
			}
			// TMDB reads under the metadata server's TMDB route.
			if (path.startsWith('/metadata/v1/tmdb/')) {
				answerTmdb(res, url, path.slice('/metadata/v1/tmdb'.length));
				return;
			}
			// The music endpoints of the metadata server itself.
			if (path.startsWith('/metadata/v1/music/')) {
				if (answerMusic(res, req, url, path.slice('/metadata/v1/music'.length))) return;
				send(res, 404, { error: 'not found' });
				return;
			}
			// Music pictures under the metadata server's image route.
			if (path.startsWith('/metadata/v1/img/')) {
				if (answerMusic(res, req, url, path.slice('/metadata/v1'.length))) return;
				send(res, 404, { error: 'not found' });
				return;
			}
			// MusicBrainz reads. Paths this front does not know go on to the
			// fake MusicBrainz, which answers 404 for them, as in earlier rounds.
			if (path.startsWith('/ws/2/')) {
				if (answerMusicBrainz(res, url, path)) return;
				proxyTo(res, req, mbPort);
				return;
			}
			// TVmaze reads. An id this setup does not map answers 404 here,
			// never the made-up shows of the fake below.
			if (path === '/search/shows' || path === '/lookup/shows' || path.startsWith('/shows/')) {
				if (answerTvmaze(res, url, path)) return;
				send(res, 404, { name: 'Not Found' });
				return;
			}
			// Everything else keeps going to the fake metadata server:
			// registration, the fake YouTube, trailers and the release feed.
			proxyTo(res, req, tmdbPort);
		} catch (e) {
			if (!res.writableEnded) send(res, 500, { error: String(e?.message ?? e) });
		}
	});
	main.listen(dsFakePort, '127.0.0.1');

	// The Torznab front: searches answer here with real release names, and
	// the torrent files and other paths pass on to the fake indexer.
	const indexer = createServer((req, res) => {
		const url = new URL(req.url ?? '/', 'http://x');
		if (url.pathname === '/api' || url.pathname === '/api/') {
			answerIndexer(res, url, url.pathname);
			return;
		}
		proxyTo(res, req, indexerPort);
	});
	indexer.listen(dsIndexerPort, '127.0.0.1');

	// The qBittorrent front: every call passes on, and the torrent list
	// answers carry the real names of the seed's own torrents.
	const qbit = createServer((req, res) => {
		proxyTo(res, req, qbitPort, rewriteQbit);
	});
	qbit.listen(dsQbitPort, '127.0.0.1');

	// The Plex front: the library walk and the picture reads answer here with
	// the real pictures, so the artwork pass can copy them onto the Library
	// titles. Every other call passes on to the fake Plex, so sessions, pins
	// and sign-in keep working unchanged.
	const plex = createServer((req, res) => {
		const url = new URL(req.url ?? '/', 'http://x');
		if (req.method === 'GET' && url.pathname === '/library/sections') {
			send(res, 200, '<MediaContainer size="2"><Directory key="7" type="movie" title="Lab Movies"/><Directory key="8" type="show" title="Lab Shows"/></MediaContainer>', 'application/xml');
			return;
		}
		const all = req.method === 'GET' && url.pathname.match(/^\/library\/sections\/(\d+)\/all$/);
		if (all) {
			const kind = all[1] === '7' ? 'movie' : all[1] === '8' ? 'show' : '';
			const typ = url.searchParams.get('type') ?? '';
			const items = kind && ((kind === 'movie' && typ === '1') || (kind === 'show' && typ === '2')) ? dsPlexLibrary.filter((it) => it.kind === kind) : [];
			const start = Number(url.searchParams.get('X-Plex-Container-Start') ?? 0);
			const size = Number(url.searchParams.get('X-Plex-Container-Size') ?? 500);
			const page = size > 0 ? items.slice(start, start + size) : [];
			const tag = kind === 'show' ? 'Directory' : 'Video';
			const xml = `<MediaContainer size="${page.length}" totalSize="${items.length}">` + page.map((it) =>
				`<${tag} ratingKey="${it.key}" updatedAt="1700000000" thumb="/library/metadata/${it.key}/thumb/1" art="/library/metadata/${it.key}/art/1"><Guid id="tmdb://${it.tmdb}"/></${tag}>`).join('') + '</MediaContainer>';
			send(res, 200, xml, 'application/xml');
			return;
		}
		const pic = url.pathname === '/photo/:/transcode' && url.searchParams.get('url')?.match(/^\/library\/metadata\/(\d+)\/(thumb|art)(?:\/\d+)?$/);
		if (req.method === 'GET' && pic) {
			const file = (pic[2] === 'art' ? dsPlexArts : dsPlexThumbs).get(pic[1]);
			if (!file) {
				send(res, 404, pic[2] === 'art'
					? `no backdrop picture for ratingKey ${pic[1]}: the library must name one in dsPlexArts`
					: `no playback picture for ratingKey ${pic[1]}: the seed must name one in dsPlexThumbs`, 'text/plain');
				return;
			}
			serveArtFile(res, file);
			return;
		}
		proxyTo(res, req, plexPort);
	});
	plex.listen(dsPlexPort, '127.0.0.1');

	return () => {
		main.close();
		indexer.close();
		qbit.close();
		plex.close();
	};
}
