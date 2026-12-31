// The states of the first mockup: step 1, the sign-in sheet, step 2 and the clear states.
// One made-up import stands behind every picture of this feature, so the numbers agree.

const ACCOUNT = 'demo.member';

const N = {
	episodes: { total: 1204, matches: 809 },
	movies: { total: 186, matches: 184 },
	ratings: { total: 142, matches: 140 },
	lists: { total: 3, matches: 3, names: ['Weekend films', 'Documentaries', 'To watch with Sam'] },
	watchlist: { total: 20, shows: 12, movies: 8, missing: 7, matches: 13 }
};

const simklStatus = (over = {}) => ({ allowed: true, client_id: true, signed_in: true, waiting: false, on: true, ...over });
const traktStatus = (over = {}) => ({ allowed: true, client_id: true, client_secret: true, signed_in: false, waiting: false, on: false, ...over });

function preview(source, over = {}) {
	return {
		source,
		allowed: true,
		signed_in: true,
		account: ACCOUNT,
		watch_history_on: true,
		partial: false,
		counts: { watched_movies: N.movies.total, watched_episodes: N.episodes.total, plantowatch: N.watchlist.total, library_movies: N.movies.matches, library_shows: 61 },
		parts: {
			movies: { available: true, count: N.movies.total, library_matches: N.movies.matches },
			episodes: { available: true, count: N.episodes.total, library_matches: N.episodes.matches },
			ratings: { available: true, count: N.ratings.total, library_matches: N.ratings.matches },
			watchlist: { available: true, count: N.watchlist.total, library_matches: N.watchlist.matches, shows: N.watchlist.shows, movies: N.watchlist.movies, missing: N.watchlist.missing },
			lists: { available: true, count: N.lists.total, library_matches: N.lists.matches, names: N.lists.names },
			favourites: { available: false, count: 0, library_matches: 0 },
			dropped: { available: false, count: 0, library_matches: 0 }
		},
		...over
	};
}

// The account-only read carries the account name and the owner watch history switch.
const accountOnly = (source, over = {}) => preview(source, { counts: { watched_movies: 0, watched_episodes: 0, plantowatch: 0, library_movies: 0, library_shows: 0 }, ...over });

const base = (over = {}) => ({
	'GET /api/v1/my/simkl': simklStatus(over.simkl),
	'GET /api/v1/my/trakt': traktStatus(over.trakt),
	'GET /api/v1/my/simkl/preview?account_only=true': accountOnly('simkl', over.simklPreview),
	'GET /api/v1/my/trakt/preview?account_only=true': accountOnly('trakt', over.traktPreview)
});

const DEVICE = { user_code: '7KQ4M2XP', verification_url: 'https://simkl.com/pin', interval: 5 };

export default () => ({
	// Step 1: Simkl selected and signed in, Trakt ready.
	source: {
		path: '/settings/import-history',
		answers: base()
	},

	// Step 1 with the Trakt card disabled: the owner has not set Trakt up.
	nokey: {
		path: '/settings/import-history',
		answers: base({ trakt: { client_id: false, client_secret: false } })
	},

	// Step 1 while the owner watch history switch is off: both cards disabled, the warning names Settings › Media Servers.
	off: {
		path: '/settings/import-history',
		answers: base({ simklPreview: { watch_history_on: false }, traktPreview: { watch_history_on: false } })
	},

	// The sign-in sheet over step 1: the code, the address and the waiting line.
	signin: {
		path: '/settings/import-history',
		answers: {
			...base({ simkl: { signed_in: false, on: false } }),
			'POST /api/v1/my/simkl': DEVICE,
			'POST /api/v1/my/simkl/check': { status: 200, json: { state: 'waiting', status: simklStatus({ signed_in: false, on: false }) } }
		},
		steps: async (page) => {
			await page.getByRole('button', { name: 'Continue with Simkl' }).click();
			await page.getByTestId('hi-code').waitFor();
		}
	},

	// The code ran out: the sheet offers a new one.
	expired: {
		path: '/settings/import-history',
		answers: {
			...base({ simkl: { signed_in: false, on: false } }),
			'POST /api/v1/my/simkl': { ...DEVICE, interval: 1 },
			'POST /api/v1/my/simkl/check': { status: 200, json: { state: 'expired', status: simklStatus({ signed_in: false, on: false }) } }
		},
		steps: async (page) => {
			await page.getByRole('button', { name: 'Continue with Simkl' }).click();
			await page.getByText('The code ran out. Get a new one to sign in.').waitFor();
		}
	},

	// The sign-in worked but the history switch could not go on: the sheet keeps the person on step 1 with Try again.
	'switch-failed': {
		path: '/settings/import-history',
		answers: {
			...base({ simkl: { signed_in: false, on: false } }),
			'POST /api/v1/my/simkl': { ...DEVICE, interval: 1 },
			'POST /api/v1/my/simkl/check': { status: 200, json: { state: 'signed_in', status: simklStatus({ signed_in: true, on: false }) } },
			'PUT /api/v1/my/simkl': { status: 500, json: { error: '"Bring in what I watch elsewhere" could not be turned on' } }
		},
		steps: async (page) => {
			await page.getByRole('button', { name: 'Continue with Simkl' }).click();
			await page.getByText('"Bring in what I watch elsewhere" could not be turned on.').waitFor();
		}
	},

	// Step 2: what Simkl answered, with the counts per part and the Library matches.
	preview: {
		path: '/settings/import-history?step=preview&source=simkl',
		answers: { ...base(), 'GET /api/v1/my/simkl/preview': preview('simkl') }
	},

	// Step 2 while the preview is still read.
	'preview-loading': {
		path: '/settings/import-history?step=preview&source=simkl',
		answers: {
			...base(),
			'GET /api/v1/my/simkl/preview': async () => {
				await new Promise((r) => setTimeout(r, 20000));
				return preview('simkl');
			}
		},
		loading: true
	},

	// Step 2 when the source did not answer: LoadError with Try again.
	'preview-error': {
		path: '/settings/import-history?step=preview&source=simkl',
		answers: { ...base(), 'GET /api/v1/my/simkl/preview': { status: 500, json: { error: 'the source did not answer' } } }
	},

	// A Kid or a restricted account: no sign-in controls, one clear state.
	blocked: {
		path: '/settings/import-history',
		answers: {
			'GET /api/v1/my/simkl': { allowed: false, client_id: false, signed_in: false, waiting: false, on: false },
			'GET /api/v1/my/trakt': { allowed: false, client_id: false, client_secret: false, signed_in: false, waiting: false, on: false }
		}
	}
});
