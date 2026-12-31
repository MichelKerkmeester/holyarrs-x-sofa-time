// Pictures of the variant-share-sheet mockup. The part states show one variant
// alone on the part page, cropped to its box. The page states open the variant
// in its real place on the Rainy Sundays list page, from the list menu. The
// clock of the pictures stands at Monday 28 December 2026, 12:00 UTC.
// Posters and backdrops come from the demo server's own lookup answers, derived
// here at run time, so no address of this machine is written down. Accounts and
// people are made up and stay the same in every picture: the adults Demo Member
// (picked), Night Owl, Puck and River Montezuma-Clarke, and the Kid accounts Lou
// and Max, who can never be picked.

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

	// Rainy Sundays, the same list and facts as the earlier mockup: nine titles,
	// four watched, shared with Demo Member.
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

	// The people who sign in. The answers are synthetic on purpose: an answer that
	// waits for the demo server can arrive after the picture is taken.
	const ownerMe = {
		'GET /api/v1/auth/me': { id: 1, name: 'demo.owner', via: 'password', role: 'owner', perms: [], csrf: 'mock', has_password: true }
	};

	// The people route of the sharing sheet: active adults with an id, Kid
	// accounts without one, so nobody can pick them.
	const peopleAnswer = {
		'GET /api/v1/my/lists/people': {
			people: [
				{ id: 2, display_name: 'Demo Member', avatar_url: null },
				{ id: 3, display_name: 'Night Owl', avatar_url: null },
				{ id: 4, display_name: 'Puck', avatar_url: null },
				{ id: 5, display_name: 'River Montezuma-Clarke', avatar_url: null }
			],
			kids: [
				{ display_name: 'Lou', avatar_url: null },
				{ display_name: 'Max', avatar_url: null }
			]
		}
	};

	const rainAnswer = { 'GET /api/v1/my/lists/2': async () => rainy() };

	// Open the list menu, then Sharing, then move the pointer away so no hover
	// state sits in the picture.
	async function openShare(page) {
		await page.getByRole('button', { name: 'List menu' }).click();
		await page.getByRole('button', { name: /^Sharing/ }).click();
		await page.mouse.move(5, 5);
	}

	const letters = ['A', 'B', 'C', 'D', 'E'];

	const partState = (v) => ({
		path: `/variant-part?v=${v}`,
		crop: '[data-part]'
	});

	const pageState = (v) => ({
		path: `/lists/2?variant=${v}`,
		answers: { ...ownerMe, ...rainAnswer, ...peopleAnswer },
		steps: openShare
	});

	return {
		'part-now': partState('now'),
		...Object.fromEntries(letters.map((v) => [`part-${v}`, partState(v)])),
		...Object.fromEntries(letters.map((v) => [`page-${v}`, pageState(v)]))
	};
};
