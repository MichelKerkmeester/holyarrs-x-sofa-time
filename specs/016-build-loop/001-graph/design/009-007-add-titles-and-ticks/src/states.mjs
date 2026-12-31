// The states of the add titles and ticks mockup.
// Posters and backdrops come from the demo server's own lookup answers, derived here at run
// time, so no address of this machine is written down. Accounts, lists and dates are made up.

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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
				return { id: 2, name: 'Rainy Sundays', kind: 'personal', shared: true, owner_id: 0, owner_name: 'Demo Owner', watched: 4, total: 9, items };
			})();
		}
		return rainyP;
	};

	const emptyList = { id: 4, name: 'Christmas movies', kind: 'personal', shared: false, owner_id: 0, watched: 0, total: 0, items: [] };
	const summaries = {
		lists: [
			{ id: 1, name: 'Watchlist', kind: 'watchlist', shared: false, owner_id: 0, total: 10, watched: 0 },
			{ id: 2, name: 'Rainy Sundays', kind: 'personal', shared: true, owner_id: 0, owner_name: 'Demo Owner', total: 9, watched: 4 },
			{ id: 3, name: 'Sci-fi night', kind: 'personal', shared: false, owner_id: 0, total: 11, watched: 5 },
			{ id: 4, name: 'Christmas movies', kind: 'personal', shared: false, owner_id: 0, total: 0, watched: 0 }
		]
	};

	// A lookup answer with the server mark added where the demo knows the title is in the Library.
	const onServer = (a, kind) => {
		const key = kind === 'movie' ? 'movies' : 'shows';
		if (!a) return { [key]: [] };
		return { ...a, [key]: (a[key] ?? []).map((x) => (x.title_id ? { ...x, owned_on: ['demo'] } : x)) };
	};
	const lookupPair = (term, wrap) => ({
		[`GET /api/v1/titles/lookup?term=${term}`]: async ({ real }) => wrap(await real(), 'movie'),
		[`GET /api/v1/shows/lookup?term=${term}`]: async ({ real }) => wrap(await real(), 'show')
	});
	const typeSearch = (word) => async (page) => {
		await page.getByLabel('Search titles').fill(word);
	};

	const rainAnswer = { 'GET /api/v1/my/lists/2': async () => rainy() };

	return {
		// The Add titles page, empty field.
		'add-empty': {
			path: '/lists/2/add',
			answers: { ...rainAnswer }
		},
		// Searching: the placeholder rows while both lookups are still out.
		'add-loading': {
			path: '/lists/2/add',
			loading: true,
			answers: {
				...rainAnswer,
				'GET /api/v1/titles/lookup?term=the': async () => {
					await sleep(30000);
					return { movies: [] };
				},
				'GET /api/v1/shows/lookup?term=the': async () => {
					await sleep(30000);
					return { shows: [] };
				}
			},
			steps: typeSearch('the')
		},
		// Results with On server, Add and Added.
		'add-results': {
			path: '/lists/2/add',
			answers: { ...rainAnswer, ...lookupPair('the', onServer) },
			steps: typeSearch('the')
		},
		// No results.
		'add-no-results': {
			path: '/lists/2/add',
			answers: {
				...rainAnswer,
				'GET /api/v1/titles/lookup?term=zzzqqx': { movies: [] },
				'GET /api/v1/shows/lookup?term=zzzqqx': { shows: [] }
			},
			steps: typeSearch('zzzqqx')
		},
		// Both lookups fail.
		'add-error': {
			path: '/lists/2/add',
			answers: {
				...rainAnswer,
				'GET /api/v1/titles/lookup?term=the': { status: 500, json: { error: 'no' } },
				'GET /api/v1/shows/lookup?term=the': { status: 500, json: { error: 'no' } }
			},
			steps: typeSearch('the')
		},
		// The add itself fails: the button comes back and the failure is said.
		'add-failed': {
			path: '/lists/2/add',
			notices: true,
			answers: {
				...rainAnswer,
				...lookupPair('the', onServer),
				'POST /api/v1/my/lists/2/items': { status: 500, json: { error: 'no' } }
			},
			steps: async (page) => {
				await typeSearch('the')(page);
				await page.getByRole('button', { name: /^Add / }).first().click();
			}
		},
		// A Kid searches: the lookups drop everything above the Kid limit.
		'add-kid': {
			path: '/lists/2/add',
			answers: {
				'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), role: 'member', perms: ['ask'], max_rating: 'PG' }),
				...rainAnswer,
				'GET /api/v1/titles/lookup?term=the': async ({ real }) => {
					const a = await real();
					return { ...a, movies: (a?.movies ?? []).filter((m) => m.name === 'The King') };
				},
				'GET /api/v1/shows/lookup?term=the': async ({ real }) => {
					const a = await real();
					return { ...a, shows: [] };
				}
			},
			steps: typeSearch('the')
		},
		// The list page: rows to watch with their ticks, then the watched group.
		'list-filled': {
			path: '/lists/2',
			answers: { ...rainAnswer }
		},
		// A tick on Arrival: the row moves to the Watched group, highlighted, with one toast and Undo.
		'list-ticked': {
			path: '/lists/2',
			notices: true,
			answers: {
				...rainAnswer,
				'POST /api/v1/my/plays': { status: 201, json: { ids: [901], title_id: null, watched_at: '2026-12-28T12:00:00Z' } }
			},
			steps: async (page) => {
				await page.getByRole('button', { name: 'Mark Arrival watched' }).click();
				// The row is drawn again in its new group, so the scroll waits for the new node.
				await page.waitForTimeout(600);
				await page.getByTestId('list-row-2').scrollIntoViewIfNeeded();
			}
		},
		// A pressed tick asks first.
		'list-untick': {
			path: '/lists/2',
			answers: { ...rainAnswer },
			steps: async (page) => {
				await page.getByTestId('list-row-6').scrollIntoViewIfNeeded();
				await page.getByRole('button', { name: 'Unmark Interstellar' }).click();
			}
		},
		// The write fails: the tick stays as it was and the failure is said.
		'list-tick-failed': {
			path: '/lists/2',
			notices: true,
			answers: {
				...rainAnswer,
				'POST /api/v1/my/plays': { status: 500, json: { error: 'no' } }
			},
			steps: async (page) => {
				await page.getByTestId('list-row-5').scrollIntoViewIfNeeded();
				await page.getByRole('button', { name: 'Mark Dune watched' }).click();
			}
		},
		// The owner menu, with Add titles first.
		'list-menu': {
			path: '/lists/2',
			answers: { ...rainAnswer },
			steps: async (page) => {
				await page.getByRole('button', { name: 'List menu' }).click();
			}
		},
		// An empty list offers the one add button.
		'list-empty': {
			path: '/lists/4',
			answers: { 'GET /api/v1/my/lists/4': emptyList }
		},
		// A list that is gone says so and goes back to the Lists page.
		'list-gone': {
			path: '/lists/99',
			notices: true,
			answers: {
				'GET /api/v1/my/lists/99': { status: 404, json: { error: 'not found' } },
				'GET /api/v1/my/lists': summaries
			},
			steps: async (page) => {
				await page.waitForTimeout(1000);
			}
		}
	};
};
