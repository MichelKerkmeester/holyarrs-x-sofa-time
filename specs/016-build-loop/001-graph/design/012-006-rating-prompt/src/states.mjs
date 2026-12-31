// The states of the score question: the ask at the next visit of a title page, and the switch in Settings.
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

	// One made-up watch history for every picture of this feature, the same rows the still to rate phase drew.
	const seen = (kind, tmdb_id, season, name, file, watched_at, again = false) => ({ kind, tmdb_id, season, name, poster: poster(file), watched_at, again, on_server: true, imported: false, from_server: true });
	const toyStory = seen('movie', '900021', 0, 'Toy Story', 'm862-p.jpg', '2026-12-18T12:00:00Z');
	const wednesday = seen('show', '800002', 1, 'Wednesday', 's119051-p.jpg', '2026-12-10T12:00:00Z');
	const chernobyl = seen('show', '800003', 0, 'Chernobyl', 's87108-p.jpg', '2026-12-15T12:00:00Z');
	const interstellar = seen('movie', '900002', 0, 'Interstellar', 'm157336-p.jpg', '2026-12-20T12:00:00Z', true);
	const spirited = seen('movie', '900015', 0, 'Spirited Away', 'm129-p.jpg', '2026-12-08T12:00:00Z');

	// The answers every question state shares: the still read of the one title, no key asked yet,
	// the key save, and no saved score of this title.
	const promptAnswers = (item, kind, tmdb) => ({
		'GET /api/v1/my/ratings/still': { enabled: true, linked: true, items: [item], total: 1, complete: true },
		'GET /api/v1/my/views': {},
		'PUT /api/v1/my/views': {},
		[`GET /api/v1/my/ratings/${kind}/${tmdb}`]: { ratings: [], name: item.name, poster: item.poster }
	});

	return {
		// A movie finished on another screen: the question at the next visit, no score chosen yet.
		'question-movie': {
			path: '/title/movie/900021',
			answers: promptAnswers(toyStory, 'movie', '900021')
		},

		// A finished season: the same question with a score chosen.
		'question-season': {
			path: '/title/show/800002',
			answers: promptAnswers(wednesday, 'show', '800002'),
			steps: async (page) => {
				await page.getByRole('dialog').getByRole('button', { name: '8', exact: true }).click();
			}
		},

		// A whole ended show: the question at the next visit of its title page.
		'question-show': {
			path: '/title/show/800003',
			answers: promptAnswers(chernobyl, 'show', '800003')
		},

		// A typed note and Escape: the leave question stands over the open sheet.
		'question-note': {
			path: '/title/movie/900002',
			answers: promptAnswers(interstellar, 'movie', '900002'),
			steps: async (page) => {
				const dialog = page.getByRole('dialog');
				await dialog.getByRole('button', { name: '8', exact: true }).click();
				await dialog.locator('#rating-note').fill('Worth the wait.');
				await page.keyboard.press('Escape');
			}
		},

		// A save that fails: the sheet stays open with the error line.
		'question-failed': {
			path: '/title/movie/900015',
			answers: {
				...promptAnswers(spirited, 'movie', '900015'),
				'PUT /api/v1/my/ratings/movie/900015': { status: 500, json: { error: 'The server is busy.' } }
			},
			steps: async (page) => {
				const dialog = page.getByRole('dialog');
				await dialog.getByRole('button', { name: '7', exact: true }).click();
				await dialog.getByRole('button', { name: 'Save score' }).click();
			}
		},

		// A saved score: the sheet closes, the toast offers Undo and the tile behind shows the score.
		'question-saved': {
			path: '/title/movie/900021',
			notices: true,
			answers: {
				...promptAnswers(toyStory, 'movie', '900021'),
				'PUT /api/v1/my/ratings/movie/900021': { rating: { kind: 'movie', tmdb_id: '900021', season: 0, score: 9, note: '', created_at: NOW, updated_at: NOW } }
			},
			steps: async (page) => {
				const dialog = page.getByRole('dialog');
				await dialog.getByRole('button', { name: '9', exact: true }).click();
				await dialog.getByRole('button', { name: 'Save score' }).click();
				await page.getByTestId('your-score').first().evaluate((el) => el.scrollIntoView({ block: 'nearest' }));
			}
		},

		// The Score question switch in Settings, Home & Explore, on: no pick saved yet means on.
		'switch-on': {
			path: '/settings/home-explore',
			answers: {
				'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), views: {} }),
				'PUT /api/v1/my/views': {}
			},
			steps: async (page) => {
				await page.locator('#score-question-me').evaluate((el) => el.scrollIntoView({ block: 'center' }));
			}
		},

		// The same switch, off.
		'switch-off': {
			path: '/settings/home-explore',
			answers: {
				'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), views: { 'ratings.ask': 'off' } }),
				'PUT /api/v1/my/views': {}
			},
			steps: async (page) => {
				await page.locator('#score-question-me').evaluate((el) => el.scrollIntoView({ block: 'center' }));
			}
		}
	};
};
