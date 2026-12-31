// The states of the sharing, order and covers mockup.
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
	// The chosen cover is Parasite, so its wide picture leads the list page and its tile.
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

	// The same list as a picked person sees it: someone else owns it.
	const rainyViewer = async () => ({ ...(await rainy()), owner_id: 1 });

	// The Lists page summaries. Each cover is the wide picture of a title on that list.
	let summariesP = null;
	const summaries = () => {
		if (!summariesP) {
			summariesP = (async () => {
				const [dune2, parasite, br2049] = await Promise.all([findMovie('Dune: Part Two'), findMovie('Parasite'), findMovie('Blade Runner 2049')]);
				return {
					lists: [
						{ id: 1, name: 'Watchlist', kind: 'watchlist', shared: false, owner_id: 0, total: 10, watched: 0, cover_backdrop: dune2.backdrop },
						{ id: 2, name: 'Rainy Sundays', kind: 'personal', shared: true, owner_id: 0, owner_name: 'Demo Owner', total: 9, watched: 4, cover_backdrop: parasite.backdrop },
						{ id: 3, name: 'Sci-fi night', kind: 'personal', shared: false, owner_id: 0, total: 11, watched: 5, cover_backdrop: br2049.backdrop },
						{ id: 4, name: 'Christmas movies', kind: 'personal', shared: false, owner_id: 0, total: 0, watched: 0 }
					]
				};
			})();
		}
		return summariesP;
	};

	// The same Lists page after the own cover of Sci-fi night was removed. Its tile keeps
	// the plain placeholder while the other tiles keep their pictures. The real build falls
	// back to the backdrop of the first item, which this mockup does not answer.
	let coverGoneP = null;
	const summariesCoverGone = () => {
		if (!coverGoneP) {
			coverGoneP = (async () => {
				const a = await summaries();
				return { lists: a.lists.map((l) => (l.name === 'Sci-fi night' ? { ...l, cover_backdrop: undefined } : l)) };
			})();
		}
		return coverGoneP;
	};

	// The people a list can be shared with. Made-up adults with ids, one Kid without one.
	const peopleAnswer = {
		'GET /api/v1/my/lists/people': {
			people: [
				{ id: 2, display_name: 'Demo Member' },
				{ id: 3, display_name: 'Sam' },
				{ id: 4, display_name: 'Noor' }
			],
			kids: [{ display_name: 'Lou' }]
		}
	};

	// The Kid's own list. Toy Story 2 has no Library row, so a Kid sees no tick on it.
	let kidListP = null;
	const kidList = () => {
		if (!kidListP) {
			kidListP = (async () => {
				const [toy, spirited, toy2] = await Promise.all([findMovie('Toy Story'), findMovie('Spirited Away'), findMovie('Toy Story 2')]);
				const mv = (m, o) => ({ kind: 'movie', name: m.name, year: m.year, poster: m.poster, backdrop: m.backdrop, tmdb_id: m.ids?.tmdb ?? '', ref: '', title_id: null, watched: false, seen_episodes: 0, aired_episodes: 0, ...o });
				return {
					id: 5,
					name: 'Film night',
					kind: 'personal',
					shared: false,
					owner_id: 0,
					watched: 2,
					total: 3,
					items: [
						{ id: 1, position: 1, ...mv(toy, { title_id: 3, watched: true, last_watched_at: '2026-12-26T18:00:00Z' }) },
						{ id: 2, position: 2, ...mv(spirited, { title_id: 10, watched: true, last_watched_at: '2026-12-19T17:30:00Z' }) },
						{ id: 3, position: 3, ...mv(toy2, {}) }
					]
				};
			})();
		}
		return kidListP;
	};

	const rainAnswer = { 'GET /api/v1/my/lists/2': async () => rainy() };
	const listsAnswer = { 'GET /api/v1/my/lists': async () => summaries() };
	const coversMe = {
		'GET /api/v1/auth/me': async ({ real }) => {
			const a = await real();
			return { ...a, views: { ...(a?.views ?? {}), 'lists.view': 'covers' } };
		}
	};
	const kidMe = {
		'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), name: 'Lou', role: 'member', perms: ['ask'], max_rating: 'PG' })
	};
	const viewerMe = {
		'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), name: 'demo.member', role: 'member', perms: ['ask'] })
	};

	// Open the "..." sheet of the list page, then one of its rows.
	const openMenu = async (page) => {
		await page.getByRole('button', { name: 'List menu' }).click();
	};
	const openShare = async (page) => {
		await openMenu(page);
		await page.getByRole('button', { name: /Sharing/ }).click();
	};

	// Hold the drag handle of Arrival and move it one row down, still held.
	const dragArrival = async (page, drop) => {
		const h = page.getByRole('button', { name: /Drag Arrival/ });
		await h.scrollIntoViewIfNeeded();
		const box = await h.boundingBox();
		if (!box) throw new Error('no drag handle box');
		const x = box.x + box.width / 2;
		const y = box.y + box.height / 2;
		await page.mouse.move(x, y);
		await page.mouse.down();
		await page.mouse.move(x, y + 90, { steps: 8 });
		if (drop) {
			await page.mouse.up();
			await page.waitForTimeout(1000);
		}
	};

	return {
		// The Lists page as Rows, the saved default.
		'lists-rows': {
			path: '/lists',
			answers: { ...listsAnswer, 'PUT /api/v1/my/views': { status: 200, json: {} } }
		},
		// The same page as Covers, saved on the account.
		'lists-covers': {
			path: '/lists',
			answers: { ...listsAnswer, ...coversMe, 'PUT /api/v1/my/views': { status: 200, json: {} } }
		},
		// A list whose own cover is gone: the Sci-fi night tile keeps the plain placeholder.
		'lists-cover-missing': {
			path: '/lists',
			answers: { 'GET /api/v1/my/lists': summariesCoverGone, ...coversMe },
			steps: async (page) => {
				await page.getByRole('link', { name: /Sci-fi night/ }).scrollIntoViewIfNeeded();
			}
		},
		// The Sharing sheet with Private chosen.
		'share-private': {
			path: '/lists/2',
			answers: { ...rainAnswer, ...peopleAnswer },
			steps: async (page) => {
				await openShare(page);
				await page.getByRole('radio', { name: /Private/ }).click();
			}
		},
		// Shared chosen but nobody picked: the save stays off and the hint shows.
		'share-nobody': {
			path: '/lists/2',
			answers: { ...rainAnswer, ...peopleAnswer },
			steps: async (page) => {
				await openShare(page);
				await page.getByRole('switch', { name: 'Demo Member' }).click();
			}
		},
		// Shared with people picked.
		'share-people': {
			path: '/lists/2',
			answers: { ...rainAnswer, ...peopleAnswer },
			steps: async (page) => {
				await openShare(page);
				await page.getByRole('switch', { name: 'Sam' }).click();
			}
		},
		// The Kid row cannot be picked.
		'share-kid': {
			path: '/lists/2',
			answers: { ...rainAnswer, ...peopleAnswer },
			steps: async (page) => {
				await openShare(page);
				await page.getByText('Kid account, cannot see it').scrollIntoViewIfNeeded();
			}
		},
		// The sharing save fails: the sheet stays open and the failure is said.
		'share-failed': {
			path: '/lists/2',
			notices: true,
			answers: { ...rainAnswer, ...peopleAnswer, 'PUT /api/v1/my/lists/2/sharing': { status: 500, json: { error: 'no' } } },
			steps: async (page) => {
				await openShare(page);
				await page.getByRole('button', { name: 'Save' }).click();
				await page.waitForTimeout(600);
			}
		},
		// The New list sheet with Who can see it and the people picker.
		'lists-new': {
			path: '/lists',
			answers: { ...listsAnswer, ...peopleAnswer },
			steps: async (page) => {
				await page.getByRole('button', { name: 'New list' }).click();
				await page.getByTestId('new-list-name').fill('Sunday matinee');
				await page.getByRole('radio', { name: /Shared/ }).click();
				await page.getByRole('switch', { name: 'Demo Member' }).click();
			}
		},
		// The Edit order page, untouched.
		'order-idle': {
			path: '/lists/2/order',
			answers: { ...rainAnswer }
		},
		// A row held mid-drag, one place down.
		'order-dragging': {
			path: '/lists/2/order',
			answers: { ...rainAnswer, 'PUT /api/v1/my/lists/2/order': { status: 200, json: { ok: true } } },
			steps: async (page) => {
				await dragArrival(page, false);
			}
		},
		// A removed title says so and offers Undo.
		'order-removed': {
			path: '/lists/2/order',
			notices: true,
			answers: {
				...rainAnswer,
				'DELETE /api/v1/my/lists/2/items/2': { status: 204 },
				'PUT /api/v1/my/lists/2/order': { status: 200, json: { ok: true } }
			},
			steps: async (page) => {
				await page.getByRole('button', { name: 'Remove Arrival' }).click();
				await page.waitForTimeout(600);
			}
		},
		// A refused order save reloads the list and says it changed.
		'order-changed': {
			path: '/lists/2/order',
			notices: true,
			answers: { ...rainAnswer, 'PUT /api/v1/my/lists/2/order': { status: 409, json: { error: 'changed' } } },
			steps: async (page) => {
				await dragArrival(page, true);
			}
		},
		// The Change cover sheet, the current cover marked.
		'list-cover': {
			path: '/lists/2',
			answers: { ...rainAnswer },
			steps: async (page) => {
				await openMenu(page);
				await page.getByRole('button', { name: 'Change cover' }).click();
			}
		},
		// The owner menu as a sheet.
		'list-menu-owner': {
			path: '/lists/2',
			answers: { ...rainAnswer },
			steps: openMenu
		},
		// A picked person gets only Add titles.
		'list-menu-viewer': {
			path: '/lists/2',
			answers: { 'GET /api/v1/my/lists/2': rainyViewer, ...viewerMe },
			steps: openMenu
		},
		// A Kid sees the list and a menu without Sharing.
		'kid-view': {
			path: '/lists/5',
			answers: { 'GET /api/v1/my/lists/5': async () => kidList(), ...kidMe },
			steps: openMenu
		}
	};
};
