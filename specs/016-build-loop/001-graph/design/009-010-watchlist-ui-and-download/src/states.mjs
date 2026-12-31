// The states of the watchlist UI and download mockup.
// Posters and backdrops come from the demo server's own lookup answers, derived here at run
// time, so no address of this machine is written down. Accounts, lists and dates are made up.
// Server states are one fact per title and agree on every picture: Arrival, Parasite, Inception,
// Pulp Fiction, Blade Runner 2049, Oppenheimer, Toy Story 2, Toy Story 3, Spirited Away, Andor
// and Dark are not on the server, Dune: Part Three is in cinemas, Marty Supreme is not out yet.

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

	const mv = (m, o) => ({ kind: 'movie', name: m.name, year: m.year, poster: m.poster, backdrop: m.backdrop, tmdb_id: m.ids?.tmdb ?? '', ref: '', title_id: null, watched: false, seen_episodes: 0, aired_episodes: 0, ...o });
	const sh = (s, o) => ({ kind: 'show', name: s.name, year: s.year, poster: s.poster, backdrop: s.backdrop, tmdb_id: s.ids?.tmdb ?? '', ref: '', title_id: null, watched: false, seen_episodes: 0, aired_episodes: 0, ...o });

	// The own Watchlist: ten titles, none watched, every server word and button in one list.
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
					cover_backdrop: dune2.backdrop,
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

	// Rainy Sundays: four missing movies, two of them watched, so the one press asks first.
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

	// The same list as a picked person sees it: someone else owns it.
	const rainyViewer = async () => ({ ...(await rainy()), owner_id: 1 });

	// Sci-fi night: every missing movie is watched, so the main choice of the question is off.
	// Blade Runner 2049 leads the cover, so it sits on the list, watched.
	let scifiP = null;
	const scifi = () => {
		if (!scifiP) {
			scifiP = (async () => {
				const [dune, dune2, darkKnight, matrix, interstellar, inception, pulp, br2049, chernobyl, severance, dark] = await Promise.all([
					findMovie('Dune'),
					findMovie('Dune: Part Two'),
					findMovie('The Dark Knight'),
					findMovie('The Matrix'),
					findMovie('Interstellar'),
					findMovie('Inception'),
					findMovie('Pulp Fiction'),
					findMovie('Blade Runner 2049'),
					findShow('Chernobyl'),
					findShow('Severance'),
					findShow('Dark')
				]);
				return {
					id: 3,
					name: 'Sci-fi night',
					kind: 'personal',
					shared: false,
					owner_id: 0,
					watched: 5,
					total: 11,
					cover_backdrop: br2049.backdrop,
					items: [
						{ id: 1, position: 1, ...mv(dune, { title_id: 2, server_state: 'on_server' }) },
						{ id: 2, position: 2, ...mv(dune2, { title_id: 13, server_state: 'on_server' }) },
						{ id: 3, position: 3, ...mv(darkKnight, { title_id: 12, server_state: 'on_server' }) },
						{ id: 4, position: 4, ...mv(matrix, { title_id: 7, server_state: 'on_server' }) },
						{ id: 5, position: 5, ...mv(interstellar, { title_id: 1, server_state: 'on_server', watched: true, last_watched_at: '2026-12-20T20:10:00Z' }) },
						{ id: 6, position: 6, ...mv(inception, { server_state: 'not_on_server', watched: true, last_watched_at: '2026-12-02T21:30:00Z' }) },
						{ id: 7, position: 7, ...mv(pulp, { server_state: 'not_on_server', watched: true, last_watched_at: '2026-11-15T19:00:00Z' }) },
						{ id: 8, position: 8, ...mv(br2049, { server_state: 'not_on_server', watched: true, last_watched_at: '2026-12-05T20:00:00Z' }) },
						{ id: 9, position: 9, ...sh(chernobyl, { title_id: 11, server_state: 'on_server', watched: true, seen_episodes: 5, aired_episodes: 5, last_watched_at: '2026-11-28T18:00:00Z' }) },
						{ id: 10, position: 10, ...sh(severance, { title_id: 5, server_state: 'on_server', seen_episodes: 12, aired_episodes: 19 }) },
						{ id: 11, position: 11, ...sh(dark, { server_state: 'not_on_server', aired_episodes: 26 }) }
					]
				};
			})();
		}
		return scifiP;
	};

	// The empty list.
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

	// The Kid's own list. Spirited Away is watched and missing, so the one press asks first.
	let kidListP = null;
	const kidList = () => {
		if (!kidListP) {
			kidListP = (async () => {
				const [toy, spirited, toy2] = await Promise.all([findMovie('Toy Story'), findMovie('Spirited Away'), findMovie('Toy Story 2')]);
				return {
					id: 5,
					name: 'Film night',
					kind: 'personal',
					shared: false,
					owner_id: 0,
					watched: 2,
					total: 3,
					items: [
						{ id: 1, position: 1, ...mv(toy, { title_id: 3, server_state: 'on_server', watched: true, last_watched_at: '2026-12-26T18:00:00Z' }) },
						{ id: 2, position: 2, ...mv(spirited, { server_state: 'not_on_server', watched: true, last_watched_at: '2026-12-19T17:30:00Z' }) },
						{ id: 3, position: 3, ...mv(toy2, { server_state: 'not_on_server' }) }
					]
				};
			})();
		}
		return kidListP;
	};

	// The member's own Watchlist: three missing movies, one not out yet, one missing show.
	// Dune: Part Three sits at position 5, fully in view on every picture: its pale poster
	// reads as an empty card when a row is cut at the lower edge.
	let memberP = null;
	const memberWatchlist = () => {
		if (!memberP) {
			memberP = (async () => {
				const [darkKnight, br2049, parasite, oppenheimer, marty, dune3, andor] = await Promise.all([
					findMovie('The Dark Knight'),
					findMovie('Blade Runner 2049'),
					findMovie('Parasite'),
					findMovie('Oppenheimer'),
					findMovie('Marty Supreme'),
					findMovie('Dune: Part Three'),
					findShow('Andor')
				]);
				return {
					id: 6,
					name: 'Watchlist',
					kind: 'watchlist',
					shared: false,
					owner_id: 0,
					watched: 0,
					total: 7,
					items: [
						{ id: 1, position: 1, ...mv(darkKnight, { title_id: 12, server_state: 'on_server' }) },
						{ id: 2, position: 2, ...mv(br2049, { server_state: 'not_on_server' }) },
						{ id: 3, position: 3, ...mv(parasite, { server_state: 'not_on_server' }) },
						{ id: 4, position: 4, ...mv(oppenheimer, { server_state: 'not_on_server' }) },
						{ id: 5, position: 5, ...mv(dune3, { server_state: 'in_cinemas' }) },
						{ id: 6, position: 6, ...mv(marty, { title_id: 14, server_state: 'not_out_yet' }) },
						{ id: 7, position: 7, ...sh(andor, { server_state: 'not_on_server', aired_episodes: 24 }) }
					]
				};
			})();
		}
		return memberP;
	};

	// The Lists page summaries, unchanged from the earlier mockups of this feature.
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

	// The people who sign in. The answers are synthetic on purpose: an answer that
	// waits for the demo server can arrive after the picture is taken, and the side
	// bar would show another person's places.
	const me = (name, role, perms, extra = {}) => ({
		'GET /api/v1/auth/me': { id: role === 'owner' ? 1 : 2, name, via: 'password', role, perms, csrf: 'mock', has_password: true, ...extra }
	});
	const ownerMe = me('demo.owner', 'owner', []);
	const askerMe = me('demo.member', 'member', ['ask']);
	const viewerMe = me('demo.member', 'member', []);
	const kidMe = me('Lou', 'member', ['ask'], { max_rating: 'PG' });

	// The parts answer passes through to the demo server, as in the earlier mockups.
	const baseAnswers = { ...ownerMe };

	// The weekly limit the sheet reads before the press.
	const limitOf = (used, left) => ({
		'GET /api/v1/asks/limit': {
			no_limit: false,
			movies: { per_week: 5, used, left, no_limit: false },
			shows: { per_week: 5, used: 0, left: 5, no_limit: false },
			music: { per_week: 0, used: 0, left: 0, no_limit: true }
		}
	});

	// One ask per movie, answered by the TMDB id in the body so every view sees the same plan.
	const askOk = { ask: { id: 101, state: 'pending' } };
	const postBody = (body) => (typeof body === 'function' ? body() : (body ?? {}));
	const tmdbOf = async (index) => String((await memberWatchlist()).items[index].tmdb_id);

	const watchAnswer = { 'GET /api/v1/my/lists/1': async () => watchlist() };
	const rainAnswer = { 'GET /api/v1/my/lists/2': async () => rainy() };
	const listsAnswer = { 'GET /api/v1/my/lists': async () => summaries() };
	const memberAnswer = { 'GET /api/v1/my/lists/6': async () => memberWatchlist() };

	// Open the "..." sheet of the list page, then the one press for every missing movie.
	const openMenu = async (page) => {
		await page.getByRole('button', { name: 'List menu' }).click();
	};
	const openBulk = (word) => async (page) => {
		await openMenu(page);
		await page.getByRole('button', { name: word }).click();
	};

	// The lookup answers of the add page search, with the server word of each result added.
	const toyStates = { 'Toy Story': 'on_server', 'Toy Story 2': 'not_on_server', 'Toy Story 3': 'not_on_server' };
	const toyLookup = {
		'GET /api/v1/titles/lookup?term=Toy%20Story': async ({ real }) => {
			const a = await real();
			return { ...a, movies: (a?.movies ?? []).map((m) => ({ ...m, server_state: toyStates[m.name] ?? m.server_state })) };
		},
		'GET /api/v1/shows/lookup?term=Toy%20Story': async ({ real }) => real()
	};

	return {
		// The own Watchlist: every server word and the Download button in one list.
		'list-states': {
			path: '/lists/1',
			answers: { ...baseAnswers, ...watchAnswer },
			steps: async (page) => {
				// The first Download row, so the press is in the picture without cutting the hero.
				await page.getByTestId('list-row-3').scrollIntoViewIfNeeded();
			}
		},
		// The owner menu with the one press and its count.
		'list-menu-download': {
			path: '/lists/2',
			answers: { ...baseAnswers, ...rainAnswer },
			steps: openMenu
		},
		// The question before the press: two watched movies are missing.
		'ask-both': {
			path: '/lists/2',
			answers: { ...baseAnswers, ...rainAnswer },
			steps: openBulk(/Download what is missing/)
		},
		// Every missing movie is watched: the main choice is off and a line says so.
		'ask-only-off': {
			path: '/lists/3',
			answers: { ...baseAnswers, 'GET /api/v1/my/lists/3': async () => scifi() },
			steps: openBulk(/Download what is missing/)
		},
		// A Kid with the ask right gets the same question on their own list.
		'ask-kid': {
			path: '/lists/5',
			answers: { ...baseAnswers, 'GET /api/v1/my/lists/5': async () => kidList(), ...kidMe },
			steps: openBulk(/Request what is missing/)
		},
		// The sheet before the press: the count, the note line and the weekly limit.
		'ask-all-count': {
			path: '/lists/6',
			answers: { ...baseAnswers, ...memberAnswer, ...askerMe, ...limitOf(1, 4) },
			steps: openBulk(/Request what is missing/)
		},
		// Mid-press: the first movie is requested, the second is still on its way.
		'ask-all-sending': {
			path: '/lists/6',
			answers: { ...baseAnswers,
				...memberAnswer,
				...askerMe,
				...limitOf(1, 4),
				'POST /api/v1/asks': async ({ body }) => {
					const b = postBody(body);
					if (String(b?.id ?? '') === `tmdb:${await tmdbOf(2)}`) {
						await sleep(8000);
						return askOk;
					}
					return askOk;
				}
			},
			steps: async (page) => {
				await openBulk(/Request what is missing/)(page);
				await page.getByRole('button', { name: 'Request all' }).click();
				await page.waitForTimeout(700);
			}
		},
		// After the press: a result per title and the summary on top.
		'ask-all-results': {
			path: '/lists/6',
			answers: { ...baseAnswers,
				...memberAnswer,
				...askerMe,
				...limitOf(1, 4),
				'POST /api/v1/asks': async () => {
					await sleep(150);
					return askOk;
				}
			},
			steps: async (page) => {
				await openBulk(/Request what is missing/)(page);
				await page.getByRole('button', { name: 'Request all' }).click();
				await page.waitForTimeout(1500);
			}
		},
		// The sheet closed while sending: the summary still arrives as a toast.
		'ask-all-summary': {
			path: '/lists/6',
			notices: true,
			answers: { ...baseAnswers,
				...memberAnswer,
				...askerMe,
				...limitOf(1, 4),
				'POST /api/v1/asks': async () => {
					await sleep(250);
					return askOk;
				}
			},
			steps: async (page) => {
				await openBulk(/Request what is missing/)(page);
				await page.getByRole('button', { name: 'Request all' }).click();
				await page.waitForTimeout(200);
				await page.getByRole('button', { name: 'Cancel' }).click();
				await page.waitForTimeout(2000);
			}
		},
		// A weekly limit of one: one requested, the rest say the limit is reached.
		'ask-all-limit': {
			path: '/lists/6',
			answers: { ...baseAnswers,
				...memberAnswer,
				...askerMe,
				...limitOf(4, 1),
				'POST /api/v1/asks': async ({ body }) => {
					const b = postBody(body);
					if (String(b?.id ?? '') === `tmdb:${await tmdbOf(1)}`) return askOk;
					return { status: 429, json: { error: 'Weekly limit reached' } };
				}
			},
			steps: async (page) => {
				await openBulk(/Request what is missing/)(page);
				await page.getByRole('button', { name: 'Request all' }).click();
				await page.waitForTimeout(1500);
			}
		},
		// The owner rows: Download where a title is missing, words elsewhere.
		'view-manager': {
			path: '/lists/2',
			answers: { ...baseAnswers, ...rainAnswer },
			steps: async (page) => {
				await page.getByTestId('list-row-4').scrollIntoViewIfNeeded();
			}
		},
		// The member rows: Request where a title is missing.
		'view-asker': {
			path: '/lists/6',
			answers: { ...baseAnswers, ...memberAnswer, ...askerMe },
			steps: async (page) => {
				await page.getByTestId('list-row-5').scrollIntoViewIfNeeded();
			}
		},
		// A picked viewer without rights sees words only.
		'view-viewer': {
			path: '/lists/2',
			answers: { ...baseAnswers, 'GET /api/v1/my/lists/2': rainyViewer, ...viewerMe },
			steps: async (page) => {
				await page.getByTestId('list-row-4').scrollIntoViewIfNeeded();
			}
		},
		// The Kid rows: Request on the one missing title, words on the watched ones.
		'view-kid': {
			path: '/lists/5',
			answers: { ...baseAnswers, 'GET /api/v1/my/lists/5': async () => kidList(), ...kidMe },
			steps: async (page) => {
				await page.getByTestId('list-row-2').scrollIntoViewIfNeeded();
			}
		},
		// The add page offers the first Watchlist titles that are not on the list.
		'add-watchlist': {
			path: '/lists/2/add',
			answers: { ...baseAnswers, ...rainAnswer, ...listsAnswer, ...watchAnswer },
			steps: async (page) => {
				await page.getByText('From your Watchlist').scrollIntoViewIfNeeded();
			}
		},
		// Search results carry the server word of each title.
		'add-results': {
			path: '/lists/2/add',
			answers: { ...baseAnswers, ...rainAnswer, ...listsAnswer, ...watchAnswer, ...toyLookup },
			steps: async (page) => {
				await page.getByLabel('Search titles').fill('Toy Story');
				await page.waitForTimeout(600);
			}
		},
		// An empty list offers the first Watchlist titles.
		'list-empty-watchlist': {
			path: '/lists/4',
			answers: { ...baseAnswers, 'GET /api/v1/my/lists/4': christmas, ...listsAnswer, ...watchAnswer },
			steps: async (page) => {
				await page.getByText('Start with your Watchlist').scrollIntoViewIfNeeded();
			}
		}
	};
};
