// The states of the five forms of the list sheet: each form alone in its box
// (part-*), and the real Lists page with that form's New list sheet open
// (page-*). One made-up data set feeds every picture, so the same name, people
// and titles read the same everywhere. Posters and backdrops come from the demo
// server's own lookup answers, derived here at run time, so no address of this
// machine is written down. Accounts, lists and dates are made up.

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
	const lookup = (term) => {
		if (!lookCache.has(term)) {
			lookCache.set(term, demoGet(`/api/v1/titles/lookup?term=${encodeURIComponent(term)}`));
		}
		return lookCache.get(term);
	};
	const findMovie = async (name) => {
		const a = await lookup(name);
		const m = (a.movies ?? []).find((x) => x.name === name);
		if (!m) throw new Error(`no demo movie called ${name}`);
		return m;
	};

	// One made-up list of nine movies. Everything Everywhere All at Once is the
	// long name that wraps; Interstellar has no picture, so the plain
	// placeholder shows. The chosen cover is Parasite, so its wide picture is
	// the one the tick marks.
	let rainyP = null;
	const rainy = () => {
		if (!rainyP) {
			rainyP = (async () => {
				const [everything, arrival, matrix, parasite, dune2, interstellar, inception, pulp, blade] = await Promise.all([
					findMovie('Everything Everywhere All at Once'),
					findMovie('Arrival'),
					findMovie('The Matrix'),
					findMovie('Parasite'),
					findMovie('Dune: Part Two'),
					findMovie('Interstellar'),
					findMovie('Inception'),
					findMovie('Pulp Fiction'),
					findMovie('Blade Runner 2049')
				]);
				const mv = (m, o) => ({
					kind: 'movie',
					name: m.name,
					year: m.year,
					poster: m.poster,
					backdrop: m.backdrop,
					tmdb_id: m.ids?.tmdb ?? '',
					ref: '',
					title_id: null,
					watched: false,
					seen_episodes: 0,
					aired_episodes: 0,
					...o
				});
				const items = [
					{ id: 1, position: 1, ...mv(everything, {}) },
					{ id: 2, position: 2, ...mv(arrival, {}) },
					{ id: 3, position: 3, ...mv(matrix, {}) },
					{ id: 4, position: 4, ...mv(parasite, {}) },
					{ id: 5, position: 5, ...mv(dune2, {}) },
					// No poster and no backdrop: the plain placeholder, never an empty rectangle.
					{ id: 6, position: 6, ...mv(interstellar, { poster: undefined, backdrop: undefined }) },
					{ id: 7, position: 7, ...mv(inception, {}) },
					{ id: 8, position: 8, ...mv(pulp, {}) },
					{ id: 9, position: 9, ...mv(blade, {}) }
				];
				return {
					id: 2,
					name: 'Rainy Sundays',
					kind: 'personal',
					shared: true,
					owner_id: 0,
					owner_name: 'Demo Owner',
					watched: 0,
					total: 9,
					cover_backdrop: parasite.backdrop,
					shared_with: [2],
					items
				};
			})();
		}
		return rainyP;
	};

	// The Lists page summaries. Each cover is the wide picture of a title on that list.
	let summariesP = null;
	const summaries = () => {
		if (!summariesP) {
			summariesP = (async () => {
				const [dune2, parasite, br2049] = await Promise.all([findMovie('Dune: Part Two'), findMovie('Parasite'), findMovie('Blade Runner 2049')]);
				return {
					lists: [
						{ id: 1, name: 'Watchlist', kind: 'watchlist', shared: false, owner_id: 0, total: 10, watched: 0, cover_backdrop: dune2.backdrop },
						{ id: 2, name: 'Rainy Sundays', kind: 'personal', shared: true, owner_id: 0, owner_name: 'Demo Owner', total: 9, watched: 0, cover_backdrop: parasite.backdrop },
						{ id: 3, name: 'Sci-fi night', kind: 'personal', shared: false, owner_id: 0, total: 11, watched: 5, cover_backdrop: br2049.backdrop },
						{ id: 4, name: 'Christmas movies', kind: 'personal', shared: false, owner_id: 0, total: 0, watched: 0 }
					]
				};
			})();
		}
		return summariesP;
	};

	// The people a list can be shared with. Made-up adults with ids, one Kid without one.
	// No pictures: the round placeholder with the initials shows.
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

	const partAnswers = {
		...peopleAnswer,
		'GET /api/v1/my/lists/2': async () => rainy()
	};

	const pageAnswers = {
		'GET /api/v1/my/lists': async () => summaries(),
		...peopleAnswer
	};

	// Open the New list sheet, type the name, choose Shared and pick two people.
	// Each form offers the choice its own way, so each state drives its own controls.
	const openNew = async (page, variant) => {
		await page.getByRole('button', { name: 'New list' }).click();
		await page.getByTestId('new-list-name').fill('Sunday matinee');
		if (variant === 'A') {
			// The fact row opens its two choices under itself.
			await page.getByRole('button', { name: /Who can see it/ }).click();
			await page.getByRole('radio', { name: /Shared/ }).click();
		} else if (variant === 'B') {
			// One row with a switch at its end.
			await page.getByRole('switch', { name: 'Who can see it' }).click();
		} else {
			// C, D and E show the Shared choice as a radio of its own.
			await page.getByRole('radio', { name: /Shared/ }).click();
		}
		await page.getByRole('switch', { name: 'Demo Member' }).click();
		await page.getByRole('switch', { name: 'Sam' }).click();
	};

	const states = {};
	for (const v of ['now', 'A', 'B', 'C', 'D', 'E']) {
		states[`part-${v}`] = { path: `/variant-part?v=${v}`, crop: '[data-part]', answers: partAnswers };
	}
	for (const v of ['A', 'B', 'C', 'D', 'E']) {
		states[`page-${v}`] = {
			path: `/lists?variant=${v}`,
			answers: pageAnswers,
			steps: async (page) => openNew(page, v)
		};
	}
	return states;
};
