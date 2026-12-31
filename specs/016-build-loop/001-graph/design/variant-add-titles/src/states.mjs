// The states of the add-titles variants mockup.
// One source for every picture: the list, the own Watchlist and the search
// answers come from the demo server's own lookup answers, derived here at run
// time, so no address of this machine is written down. Accounts, lists and
// dates are made up. Posters are addressed without a scheme so the Poster part
// draws them over plain http. Server states are one fact per title and agree on
// every picture: The Dark Knight, The Matrix and Only Murders in the Building
// are on the server, The Prestige, The King and The Last of Us are not, and The
// King has no poster. The Matrix is already on the list. The tool fixes the
// clock at noon UTC.

export default (run) => {
	// Sign-in stays in memory. The demo server is only read, never written.
	let cookieP = null;
	const cookie = () => {
		if (!cookieP) {
			cookieP = (async () => {
				const r = await fetch(`${run.url}/api/v1/auth/login`, {
					method: 'POST',
					headers: { 'content-type': 'application/json' },
					body: JSON.stringify({ name: run.user, password: run.password })
				});
				if (!r.ok) throw new Error(`demo sign-in failed: ${r.status}`);
				return (r.headers.get('set-cookie') ?? '').split(';')[0];
			})();
		}
		return cookieP;
	};
	const demoGet = async (path) => {
		const r = await fetch(`${run.url}${path}`, { headers: { cookie: await cookie() } });
		if (!r.ok) throw new Error(`demo GET ${path}: ${r.status}`);
		return r.json();
	};
	const lookCache = new Map();
	const lookup = (kind, term) => {
		const key = `${kind}:${term}`;
		if (!lookCache.has(key)) {
			lookCache.set(key, demoGet(`/api/v1/${kind === 'movie' ? 'titles' : 'shows'}/lookup?term=${encodeURIComponent(term)}`));
		}
		return lookCache.get(key);
	};
	const findMovie = async (name) => {
		const a = await lookup('movie', name);
		const m = (a.movies ?? []).find((x) => x.name === name);
		if (!m) throw new Error(`no demo movie called ${name}`);
		return m;
	};
	const findShow = async (name) => {
		const a = await lookup('show', name);
		const s = (a.shows ?? []).find((x) => x.name === name);
		if (!s) throw new Error(`no demo show called ${name}`);
		return s;
	};

	// Picture addresses lose their scheme, so the Poster part accepts them.
	const rel = (u) => (typeof u === 'string' ? u.replace(/^https?:/, '') : u);

	const mv = (m, o) => ({ kind: 'movie', name: m.name, year: m.year, poster: rel(m.poster), backdrop: rel(m.backdrop), tmdb_id: m.ids?.tmdb ?? '', ref: '', title_id: null, watched: false, seen_episodes: 0, aired_episodes: 0, ...o });
	const sh = (s, o) => ({ kind: 'show', name: s.name, year: s.year, poster: rel(s.poster), backdrop: rel(s.backdrop), tmdb_id: s.ids?.tmdb ?? '', ref: '', title_id: null, watched: false, seen_episodes: 0, aired_episodes: 0, ...o });

	// The own Watchlist: ten titles, none watched, every server word in one list.
	let watchlistP = null;
	const watchlist = () => {
		if (!watchlistP) {
			watchlistP = (async () => {
				const [dune2, darkKnight, arrival, parasite, oppenheimer, toy2, dune3, marty, severance, andor] = await Promise.all([
					findMovie('Dune: Part Two'),
					findMovie('The Dark Knight'),
					findMovie('Arrival'),
					findMovie('Parasite'),
					findMovie('Oppenheimer'),
					findMovie('Toy Story 2'),
					findMovie('Dune: Part Three'),
					findMovie('Marty Supreme'),
					findShow('Severance'),
					findShow('Andor')
				]);
				return {
					id: 1,
					name: 'Watchlist',
					kind: 'watchlist',
					shared: false,
					owner_id: 0,
					watched: 0,
					total: 10,
					cover_backdrop: rel(dune2.backdrop),
					items: [
						{ id: 1, position: 1, ...mv(dune2, { title_id: 13, server_state: 'on_server' }) },
						{ id: 2, position: 2, ...mv(darkKnight, { title_id: 12, server_state: 'on_server' }) },
						{ id: 3, position: 3, ...mv(arrival, { server_state: 'not_on_server' }) },
						{ id: 4, position: 4, ...mv(parasite, { server_state: 'not_on_server' }) },
						{ id: 5, position: 5, ...mv(oppenheimer, { server_state: 'not_on_server', sent: 'search' }) },
						{ id: 6, position: 6, ...mv(toy2, { server_state: 'not_on_server' }) },
						{ id: 7, position: 7, ...mv(dune3, { server_state: 'in_cinemas' }) },
						{ id: 8, position: 8, ...mv(marty, { title_id: 14, server_state: 'not_out_yet' }) },
						{ id: 9, position: 9, ...sh(severance, { title_id: 5, server_state: 'on_server', seen_episodes: 12, aired_episodes: 19 }) },
						{ id: 10, position: 10, ...sh(andor, { server_state: 'not_on_server', aired_episodes: 24 }) }
					]
				};
			})();
		}
		return watchlistP;
	};

	// Rainy Sundays: the list the titles go onto, nine titles, The Matrix among them.
	let rainyP = null;
	const rainy = () => {
		if (!rainyP) {
			rainyP = (async () => {
				const [severance, arrival, matrix, parasite, dune, interstellar, inception, chernobyl, pulp] = await Promise.all([
					findShow('Severance'),
					findMovie('Arrival'),
					findMovie('The Matrix'),
					findMovie('Parasite'),
					findMovie('Dune'),
					findMovie('Interstellar'),
					findMovie('Inception'),
					findShow('Chernobyl'),
					findMovie('Pulp Fiction')
				]);
				return {
					id: 2,
					name: 'Rainy Sundays',
					kind: 'personal',
					shared: true,
					owner_id: 0,
					owner_name: 'Demo Owner',
					watched: 4,
					total: 9,
					cover_backdrop: rel(parasite.backdrop),
					shared_with: [2],
					items: [
						{ id: 1, position: 1, ...sh(severance, { title_id: 5, server_state: 'on_server', seen_episodes: 12, aired_episodes: 19 }) },
						{ id: 2, position: 2, ...mv(arrival, { server_state: 'not_on_server' }) },
						{ id: 3, position: 3, ...mv(matrix, { title_id: 7, server_state: 'on_server' }) },
						{ id: 4, position: 4, ...mv(parasite, { server_state: 'not_on_server' }) },
						{ id: 5, position: 5, ...mv(dune, { title_id: 2, server_state: 'on_server' }) },
						{ id: 6, position: 6, ...mv(interstellar, { title_id: 1, server_state: 'on_server', watched: true, last_watched_at: '2026-12-20T20:10:00Z' }) },
						{ id: 7, position: 7, ...mv(inception, { server_state: 'not_on_server', watched: true, last_watched_at: '2026-12-02T21:30:00Z' }) },
						{ id: 8, position: 8, ...sh(chernobyl, { title_id: 11, server_state: 'on_server', watched: true, seen_episodes: 5, aired_episodes: 5, last_watched_at: '2026-11-28T18:00:00Z' }) },
						{ id: 9, position: 9, ...mv(pulp, { server_state: 'not_on_server', watched: true, last_watched_at: '2026-11-15T19:00:00Z' }) }
					]
				};
			})();
		}
		return rainyP;
	};

	// The Lists page summaries, unchanged from the earlier mockups of this feature.
	let summariesP = null;
	const summaries = () => {
		if (!summariesP) {
			summariesP = (async () => {
				const [dune2, parasite] = await Promise.all([findMovie('Dune: Part Two'), findMovie('Parasite')]);
				return {
					lists: [
						{ id: 1, name: 'Watchlist', kind: 'watchlist', shared: false, owner_id: 0, total: 10, watched: 0, cover_backdrop: rel(dune2.backdrop) },
						{ id: 2, name: 'Rainy Sundays', kind: 'personal', shared: true, owner_id: 0, owner_name: 'Demo Owner', total: 9, watched: 4, cover_backdrop: rel(parasite.backdrop) },
						{ id: 3, name: 'Sci-fi night', kind: 'personal', shared: false, owner_id: 0, total: 11, watched: 5 },
						{ id: 4, name: 'Christmas movies', kind: 'personal', shared: false, owner_id: 0, total: 0, watched: 0 }
					]
				};
			})();
		}
		return summariesP;
	};

	// The person who signs in. The answer is synthetic on purpose: an answer that
	// waits for the demo server can arrive after the picture is taken, and the side
	// bar would show another person's places.
	const ownerMe = {
		'GET /api/v1/auth/me': { id: 1, name: 'demo.owner', via: 'password', role: 'owner', perms: [], csrf: 'mock', has_password: true }
	};

	const rainAnswer = { 'GET /api/v1/my/lists/2': async () => rainy() };
	const watchAnswer = { 'GET /api/v1/my/lists/1': async () => watchlist() };
	const listsAnswer = { 'GET /api/v1/my/lists': async () => summaries() };

	// The lookup answers of the open search, with the server word of each result
	// added and The King left without a poster.
	const theStates = {
		'The Dark Knight': 'on_server',
		'The Matrix': 'on_server',
		'The Prestige': 'not_on_server',
		'The King': 'not_on_server',
		'Only Murders in the Building': 'on_server',
		'The Last of Us': 'not_on_server'
	};
	const theLookup = {
		'GET /api/v1/titles/lookup?term=the': async ({ real }) => {
			const a = await real();
			return {
				...a,
				movies: (a?.movies ?? []).map((m) => ({
					...m,
					poster: m.name === 'The King' ? null : rel(m.poster),
					backdrop: rel(m.backdrop),
					server_state: theStates[m.name] ?? m.server_state
				}))
			};
		},
		'GET /api/v1/shows/lookup?term=the': async ({ real }) => {
			const a = await real();
			return {
				...a,
				shows: (a?.shows ?? []).map((s) => ({ ...s, poster: rel(s.poster), backdrop: rel(s.backdrop), server_state: theStates[s.name] ?? s.server_state }))
			};
		}
	};

	const answers = { ...ownerMe, ...rainAnswer, ...watchAnswer, ...listsAnswer, ...theLookup };

	// The part page opens with the search already run; wait for its first result
	// so the picture never catches the loading rows of the main draw.
	const partSteps = async (page) => {
		await page.getByText('The Dark Knight').first().waitFor();
	};

	// The real page: type the term, let the search settle, put the results in view.
	const pageSteps = async (page) => {
		await page.getByLabel('Search titles').fill('the');
		await page.waitForTimeout(600);
		await page.getByText('The Dark Knight').first().scrollIntoViewIfNeeded();
		await page.mouse.move(1, 1);
	};

	const states = {};
	for (const v of ['now', 'A', 'B', 'C', 'D', 'E']) {
		states[`part-${v}`] = {
			path: `/variant-part?v=${v}`,
			crop: '[data-part]',
			loading: true,
			answers,
			steps: partSteps
		};
	}
	for (const v of ['A', 'B', 'C', 'D', 'E']) {
		states[`page-${v}`] = {
			path: `/lists/2/add?variant=${v}`,
			answers,
			steps: pageSteps
		};
	}
	return states;
};
