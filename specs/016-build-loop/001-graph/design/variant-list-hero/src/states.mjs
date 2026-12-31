// The states of the list-hero variants.
// Posters and backdrops come from the demo server's own lookup answers, derived here at run
// time, so no address of this machine is written down. Accounts, lists and dates are made up.
// One data set feeds every picture, so the same name, count and owner line read the same
// everywhere. The clock of the tool stands at 28 December 2026, 12:00 UTC.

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

	const mv = (m, o) => ({ kind: 'movie', name: m.name, year: m.year, poster: m.poster, backdrop: m.backdrop, tmdb_id: m.ids?.tmdb ?? '', ref: '', title_id: null, watched: false, seen_episodes: 0, aired_episodes: 0, ...o });
	const sh = (s, o) => ({ kind: 'show', name: s.name, year: s.year, poster: s.poster, backdrop: s.backdrop, tmdb_id: s.ids?.tmdb ?? '', ref: '', title_id: null, watched: false, seen_episodes: 0, aired_episodes: 0, ...o });

	// Rainy Sundays, the list every picture leads with: shared, nine titles, four of
	// them watched, the chosen cover a wide still. Server states agree with the earlier
	// mockups of this feature: Arrival, Parasite, Inception and Pulp Fiction are not on
	// the server, the rest are.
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
					cover_backdrop: parasite.backdrop,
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

	// The empty list: no count, no bar, the empty state takes the floor under the head.
	const christmas = {
		id: 4,
		name: 'Christmas movies',
		kind: 'personal',
		shared: false,
		owner_id: 0,
		watched: 0,
		total: 0,
		items: []
	};

	// Quiet evenings: no cover and no picture on any title, so the head sits on a
	// plain surface. The titles are real, their pictures are left out on purpose.
	let quietP = null;
	const quiet = () => {
		if (!quietP) {
			quietP = (async () => {
				const [arrival, matrix, dune] = await Promise.all([findMovie('Arrival'), findMovie('The Matrix'), findMovie('Dune')]);
				const bare = { poster: undefined, backdrop: undefined };
				return {
					id: 7,
					name: 'Quiet evenings',
					kind: 'personal',
					shared: false,
					owner_id: 0,
					watched: 1,
					total: 3,
					items: [
						{ id: 1, position: 1, ...mv(arrival, { ...bare, server_state: 'not_on_server' }) },
						{ id: 2, position: 2, ...mv(matrix, { ...bare, title_id: 7, server_state: 'on_server', watched: true, last_watched_at: '2026-12-21T19:00:00Z' }) },
						{ id: 3, position: 3, ...mv(dune, { ...bare, title_id: 2, server_state: 'on_server' }) }
					]
				};
			})();
		}
		return quietP;
	};

	// A long name, to prove the head wraps instead of cutting.
	let longP = null;
	const longName = () => {
		if (!longP) {
			longP = (async () => {
				const [dune2, darkKnight, arrival, parasite, oppenheimer] = await Promise.all([
					findMovie('Dune: Part Two'),
					findMovie('The Dark Knight'),
					findMovie('Arrival'),
					findMovie('Parasite'),
					findMovie('Oppenheimer')
				]);
				return {
					id: 8,
					name: 'Everything I want to watch this winter and ever after',
					kind: 'personal',
					shared: false,
					owner_id: 0,
					watched: 2,
					total: 5,
					cover_backdrop: dune2.backdrop,
					items: [
						{ id: 1, position: 1, ...mv(dune2, { title_id: 13, server_state: 'on_server' }) },
						{ id: 2, position: 2, ...mv(darkKnight, { title_id: 12, server_state: 'on_server', watched: true, last_watched_at: '2026-12-18T20:00:00Z' }) },
						{ id: 3, position: 3, ...mv(arrival, { server_state: 'not_on_server' }) },
						{ id: 4, position: 4, ...mv(parasite, { server_state: 'not_on_server', watched: true, last_watched_at: '2026-12-11T21:00:00Z' }) },
						{ id: 5, position: 5, ...mv(oppenheimer, { server_state: 'not_on_server' }) }
					]
				};
			})();
		}
		return longP;
	};

	// A friend's shared Watchlist: a one-word name, Shared, and the By line of
	// someone else. No chosen cover, so the first wide picture of the list leads.
	let friendP = null;
	const friendWatchlist = () => {
		if (!friendP) {
			friendP = (async () => {
				const [severance, andor, dark, arrival, parasite, toy2] = await Promise.all([
					findShow('Severance'),
					findShow('Andor'),
					findShow('Dark'),
					findMovie('Arrival'),
					findMovie('Parasite'),
					findMovie('Toy Story 2')
				]);
				return {
					id: 9,
					name: 'Watchlist',
					kind: 'watchlist',
					shared: true,
					owner_id: 2,
					owner_name: 'Demo Member',
					watched: 2,
					total: 6,
					items: [
						{ id: 1, position: 1, ...sh(severance, { title_id: 5, server_state: 'on_server', seen_episodes: 12, aired_episodes: 19 }) },
						{ id: 2, position: 2, ...sh(andor, { server_state: 'not_on_server', aired_episodes: 24, watched: true, seen_episodes: 24, last_watched_at: '2026-12-19T20:30:00Z' }) },
						{ id: 3, position: 3, ...sh(dark, { server_state: 'not_on_server', aired_episodes: 26 }) },
						{ id: 4, position: 4, ...mv(arrival, { server_state: 'not_on_server' }) },
						{ id: 5, position: 5, ...mv(parasite, { server_state: 'not_on_server', watched: true, last_watched_at: '2026-12-07T19:30:00Z' }) },
						{ id: 6, position: 6, ...mv(toy2, { server_state: 'not_on_server' }) }
					]
				};
			})();
		}
		return friendP;
	};

	// Sunday classics: every title watched, so the bar is full and turns into a tick.
	// No wide picture on any title, so the cover chain falls to a poster.
	let classicsP = null;
	const classics = () => {
		if (!classicsP) {
			classicsP = (async () => {
				const [toy, spirited, toy2, matrix] = await Promise.all([findMovie('Toy Story'), findMovie('Spirited Away'), findMovie('Toy Story 2'), findMovie('The Matrix')]);
				const noWide = { backdrop: undefined };
				return {
					id: 10,
					name: 'Sunday classics',
					kind: 'personal',
					shared: false,
					owner_id: 0,
					watched: 4,
					total: 4,
					items: [
						{ id: 1, position: 1, ...mv(toy, { ...noWide, title_id: 3, server_state: 'on_server', watched: true, last_watched_at: '2026-12-26T18:00:00Z' }) },
						{ id: 2, position: 2, ...mv(spirited, { ...noWide, server_state: 'not_on_server', watched: true, last_watched_at: '2026-12-19T17:30:00Z' }) },
						{ id: 3, position: 3, ...mv(toy2, { ...noWide, server_state: 'not_on_server', watched: true, last_watched_at: '2026-12-12T17:00:00Z' }) },
						{ id: 4, position: 4, ...mv(matrix, { ...noWide, title_id: 7, server_state: 'on_server', watched: true, last_watched_at: '2026-12-05T20:00:00Z' }) }
					]
				};
			})();
		}
		return classicsP;
	};

	// The people who sign in. The answers are synthetic on purpose: an answer that
	// waits for the demo server can arrive after the picture is taken.
	const ownerMe = { 'GET /api/v1/auth/me': { id: 1, name: 'demo.owner', via: 'password', role: 'owner', perms: [], csrf: 'mock', has_password: true } };

	// Every list the variant-part page reads, under one answer set. Each list answer
	// is a function, so the lookups run when the page asks, not when this file loads.
	const partAnswers = () => ({
		...ownerMe,
		'GET /api/v1/my/lists/2': async () => rainy(),
		'GET /api/v1/my/lists/4': christmas,
		'GET /api/v1/my/lists/7': async () => quiet(),
		'GET /api/v1/my/lists/8': async () => longName(),
		'GET /api/v1/my/lists/9': async () => friendWatchlist(),
		'GET /api/v1/my/lists/10': async () => classics()
	});

	// The real list page with a variant in place: scroll so the head stays well in
	// view with the first rows under it, then open the list menu sheet.
	const pageState = (letter) => ({
		path: `/lists/2?variant=${letter}`,
		answers: { ...ownerMe, 'GET /api/v1/my/lists/2': async () => rainy() },
		steps: async (page) => {
			await page.getByTestId('list-row-2').scrollIntoViewIfNeeded();
			await page.getByRole('button', { name: 'List menu' }).first().click();
		}
	});

	return {
		// The present head, alone, with the same data as the variants.
		'part-now': { path: '/variant-part?v=now', answers: partAnswers(), crop: '[data-part]' },
		'part-A': { path: '/variant-part?v=A', answers: partAnswers(), crop: '[data-part]' },
		'part-B': { path: '/variant-part?v=B', answers: partAnswers(), crop: '[data-part]' },
		'part-C': { path: '/variant-part?v=C', answers: partAnswers(), crop: '[data-part]' },
		'part-D': { path: '/variant-part?v=D', answers: partAnswers(), crop: '[data-part]' },
		'part-E': { path: '/variant-part?v=E', answers: partAnswers(), crop: '[data-part]' },
		'page-A': pageState('A'),
		'page-B': pageState('B'),
		'page-C': pageState('C'),
		'page-D': pageState('D'),
		'page-E': pageState('E')
	};
};
