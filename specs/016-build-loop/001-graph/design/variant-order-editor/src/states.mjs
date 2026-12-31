// The states of the order-editor variants.
// Posters come from the demo server's own lookup answers, derived here at run
// time, so no address of this machine is written down. Accounts, lists and
// dates are made up. The same made-up list stands behind every picture, so the
// titles, counts and dates agree on all five forms.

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

	// One made-up list of nine titles, four of them watched. Every poster is real.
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
				const mv = (m, o) => ({ kind: 'movie', name: m.name, year: m.year, poster: m.poster, backdrop: m.backdrop, tmdb_id: m.ids?.tmdb ?? '', ref: '', title_id: null, watched: false, seen_episodes: 0, aired_episodes: 0, ...o });
				const sh = (s, o) => ({ kind: 'show', name: s.name, year: s.year, poster: s.poster, backdrop: s.backdrop, tmdb_id: s.ids?.tmdb ?? '', ref: '', title_id: null, watched: false, seen_episodes: 0, aired_episodes: 0, ...o });
				const items = [
					{ id: 1, position: 1, ...sh(severance, { title_id: 5, seen_episodes: 12, aired_episodes: 19 }) },
					{ id: 2, position: 2, ...mv(arrival, {}) },
					{ id: 3, position: 3, ...mv(matrix, { title_id: 7 }) },
					{ id: 4, position: 4, ...mv(parasite, { title_id: 9 }) },
					{ id: 5, position: 5, ...mv(dune, { title_id: 2 }) },
					{ id: 6, position: 6, ...mv(interstellar, { title_id: 1, watched: true, last_watched_at: '2026-12-20T20:10:00Z' }) },
					{ id: 7, position: 7, ...mv(inception, { title_id: 8, watched: true, last_watched_at: '2026-12-02T21:30:00Z' }) },
					{ id: 8, position: 8, ...sh(chernobyl, { title_id: 11, watched: true, seen_episodes: 5, aired_episodes: 5, last_watched_at: '2026-11-28T18:00:00Z' }) },
					{ id: 9, position: 9, ...mv(pulp, { watched: true, last_watched_at: '2026-11-15T19:00:00Z' }) }
				];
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
					items
				};
			})();
		}
		return rainyP;
	};

	const rainAnswer = { 'GET /api/v1/my/lists/2': async () => rainy() };
	// A drop or a removal saves at once; the answer stands so a write never faults.
	const saveAnswers = {
		'PUT /api/v1/my/lists/2/order': { status: 200, json: { ok: true } },
		'DELETE /api/v1/my/lists/2/items/2': { status: 204 }
	};

	// The real page, scrolled so the rows are well in view.
	const scrollToRows = async (page) => {
		await page.getByText('Interstellar').first().scrollIntoViewIfNeeded();
	};

	return {
		// The present component, alone, with the same data.
		'part-now': {
			path: '/variant-part?v=now',
			answers: { ...rainAnswer },
			crop: '[data-part]'
		},
		// Variant A: ranked rows.
		'part-A': {
			path: '/variant-part?v=A',
			answers: { ...rainAnswer },
			crop: '[data-part]'
		},
		// Variant B: the handle gutter.
		'part-B': {
			path: '/variant-part?v=B',
			answers: { ...rainAnswer },
			crop: '[data-part]'
		},
		// Variant C: poster rows.
		'part-C': {
			path: '/variant-part?v=C',
			answers: { ...rainAnswer },
			crop: '[data-part]'
		},
		// Variant D: the poster grid.
		'part-D': {
			path: '/variant-part?v=D',
			answers: { ...rainAnswer },
			crop: '[data-part]'
		},
		// Variant E: the sheet editor, drawn inline.
		'part-E': {
			path: '/variant-part?v=E',
			answers: { ...rainAnswer },
			crop: '[data-part]'
		},
		// The real page with variant A in place, scrolled to the rows.
		'page-A': {
			path: '/lists/2/order?variant=A',
			answers: { ...rainAnswer, ...saveAnswers },
			steps: scrollToRows
		},
		// The real page with variant B.
		'page-B': {
			path: '/lists/2/order?variant=B',
			answers: { ...rainAnswer, ...saveAnswers },
			steps: scrollToRows
		},
		// The real page with variant C.
		'page-C': {
			path: '/lists/2/order?variant=C',
			answers: { ...rainAnswer, ...saveAnswers },
			steps: scrollToRows
		},
		// The real page with variant D.
		'page-D': {
			path: '/lists/2/order?variant=D',
			answers: { ...rainAnswer, ...saveAnswers },
			steps: scrollToRows
		},
		// The real page with variant E, the sheet open over it.
		'page-E': {
			path: '/lists/2/order?variant=E',
			answers: { ...rainAnswer, ...saveAnswers },
			steps: async (page) => {
				await page.waitForSelector('dialog[open]', { timeout: 5000 });
			}
		}
	};
};
