// The states of the still to rate page, its history sheet and the score sheet link.
//
// Picture addresses: the demo server names its pictures on the fake server one port above
// the API port (the setup defaults HOLYARRS_DS_PORT 18798 and HOLYARRS_DS_FAKE_PORT 18799
// stand one apart, and so do the ports of the running demo server). Poster.svelte draws
// only https or root-relative sources, so the answers below carry a protocol-relative
// address, which the browser resolves to the picture server over plain http.
const NOW = '2026-12-28T12:00:00Z';

export default (run) => {
	const api = new URL(run.url);
	const poster = (file) => `//${api.hostname}:${Number(api.port) + 1}/images/w500/${file}`;

	// One made-up watch history for every picture of this feature, newest watched first.
	// Pulp Fiction is not on the server, so its row carries the mark.
	const rows = [
		{ kind: 'movie', tmdb_id: '900002', season: 0, name: 'Interstellar', poster: poster('m157336-p.jpg'), watched_at: '2026-12-20T12:00:00Z', again: true, on_server: true, imported: false, from_server: true },
		{ kind: 'movie', tmdb_id: '900021', season: 0, name: 'Toy Story', poster: poster('m862-p.jpg'), watched_at: '2026-12-18T12:00:00Z', again: false, on_server: true, imported: false, from_server: true },
		{ kind: 'show', tmdb_id: '800003', season: 0, name: 'Chernobyl', poster: poster('s87108-p.jpg'), watched_at: '2026-12-15T12:00:00Z', again: false, on_server: true, imported: false, from_server: true },
		{ kind: 'movie', tmdb_id: '900003', season: 0, name: 'Pulp Fiction', poster: poster('m680-p.jpg'), watched_at: '2026-12-13T12:00:00Z', again: false, on_server: false, imported: false, from_server: false },
		{ kind: 'show', tmdb_id: '800002', season: 1, name: 'Wednesday', poster: poster('s119051-p.jpg'), watched_at: '2026-12-10T12:00:00Z', again: false, on_server: true, imported: false, from_server: true },
		{ kind: 'movie', tmdb_id: '900015', season: 0, name: 'Spirited Away', poster: poster('m129-p.jpg'), watched_at: '2026-12-08T12:00:00Z', again: false, on_server: true, imported: false, from_server: true }
	];
	const still = (items, total, extra = {}) => ({ enabled: true, linked: true, items, total, complete: true, ...extra });
	const stillAnswer = still(rows, 30);
	// The Kid account sees only what its age rating allows: three of these six rows, nine of the thirty.
	const kidAnswer = still([rows[0], rows[1], rows[5]], 9);

	// The own scores, newest rated first, the same rows as the score tile phase drew.
	const historyAnswer = {
		ratings: [
			{
				kind: 'movie',
				tmdb_id: '900016',
				season: 0,
				score: 9,
				note: 'The desert scenes are huge and quiet. I watched it twice in one week and still found new details in the sound. The middle slows down a little, but the last half hour is worth everything before it.',
				created_at: '2026-12-22T19:30:00Z',
				updated_at: '2026-12-22T19:30:00Z',
				name: 'Dune',
				poster: poster('m438631-p.jpg'),
				on_server: true
			},
			{ kind: 'show', tmdb_id: '800001', season: 1, score: 8, note: 'Cold and clever.', created_at: '2026-12-21T21:00:00Z', updated_at: '2026-12-21T21:00:00Z', name: 'Severance', poster: poster('s95396-p.jpg'), on_server: true },
			{ kind: 'movie', tmdb_id: '900011', season: 0, score: 8, note: 'The long takes stay with you.', created_at: '2026-12-20T20:10:00Z', updated_at: '2026-12-20T20:10:00Z', name: 'Blade Runner 2049', poster: poster('m335984-p.jpg'), on_server: false }
		],
		total: 3
	};

	// Interstellar has no own score yet, so its sheet opens empty.
	const interstellarRead = { ratings: [], name: 'Interstellar', poster: poster('m157336-p.jpg') };
	const interstellarSaved = { rating: { kind: 'movie', tmdb_id: '900002', season: 0, score: 8, note: '', created_at: NOW, updated_at: NOW } };

	return {
		// The page as it opens: six rows of thirty, ten one-press buttons on desktop, Rate on phone.
		list: {
			path: '/profile/ratings',
			answers: { 'GET /api/v1/my/ratings/still': stillAnswer }
		},

		// The rating history sheet over the page, opened from the list button or the header button.
		history: {
			path: '/profile/ratings',
			answers: {
				'GET /api/v1/my/ratings/still': stillAnswer,
				'GET /api/v1/my/ratings': historyAnswer
			},
			steps: async (page) => {
				await page.getByRole('button', { name: 'Rating history' }).first().click();
			}
		},

		// The score sheet on a title page, with its new link to the still to rate page.
		'sheet-link': {
			path: '/title/movie/900002',
			answers: { 'GET /api/v1/my/ratings/movie/900002': interstellarRead },
			steps: async (page) => {
				await page.getByTestId('your-score').first().click();
			}
		},

		// One press on desktop, Rate and the sheet on phone. The row leaves and the toast offers Undo.
		'row-leaves': {
			path: '/profile/ratings',
			notices: true,
			answers: {
				'GET /api/v1/my/ratings/still': stillAnswer,
				'GET /api/v1/my/ratings/movie/900002': interstellarRead,
				'PUT /api/v1/my/ratings/movie/900002': interstellarSaved
			},
			steps: async (page, view) => {
				if (view.phone) {
					await page.getByRole('button', { name: 'Rate', exact: true }).first().click();
					const dialog = page.getByRole('dialog');
					await dialog.getByRole('button', { name: '8', exact: true }).click();
					await dialog.getByRole('button', { name: 'Save score' }).click();
				} else {
					await page.getByRole('button', { name: 'Score Interstellar 8 out of 10' }).click();
				}
			}
		},

		// The first read never answers: the page loader with its checking line.
		loading: {
			path: '/profile/ratings',
			loading: true,
			answers: { 'GET /api/v1/my/ratings/still': () => new Promise(() => {}) }
		},

		// The answer says complete is false and no rows are there yet: the checking line, not an empty state.
		partial: {
			path: '/profile/ratings',
			answers: { 'GET /api/v1/my/ratings/still': still([], 0, { complete: false }) }
		},

		// The read fails: the error block with Try again.
		'load-failed': {
			path: '/profile/ratings',
			answers: { 'GET /api/v1/my/ratings/still': { status: 500, json: { error: 'no' } } }
		},

		// Everything finished is scored.
		'nothing-to-rate': {
			path: '/profile/ratings',
			answers: { 'GET /api/v1/my/ratings/still': still([], 0) }
		},

		// Watch history is off.
		'watch-off': {
			path: '/profile/ratings',
			answers: { 'GET /api/v1/my/ratings/still': still([], 0, { enabled: false }) }
		},

		// No media server account is linked.
		'not-linked': {
			path: '/profile/ratings',
			answers: { 'GET /api/v1/my/ratings/still': still([], 0, { linked: false }) }
		},

		// The same list, scrolled so the Not on the server mark of Pulp Fiction is in view.
		'not-on-server': {
			path: '/profile/ratings',
			answers: { 'GET /api/v1/my/ratings/still': stillAnswer },
			steps: async (page) => {
				await page.getByText('Not on the server').first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
			}
		},

		// A Kid account: the sign-in answer carries its age rating and the still answer is already filtered.
		kid: {
			path: '/profile/ratings',
			answers: {
				'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), max_rating: 'PG-13' }),
				'GET /api/v1/my/ratings/still': kidAnswer
			}
		}
	};
};
