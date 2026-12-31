// The states of the second mockup: the check step, the run view, the done view and the bell message.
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

// One run part row, as GET /api/v1/my/import/runs/{id} answers it.
const part = (p, over = {}) => ({ part: p, state: 'queued', total: 0, imported: 0, skipped: 0, unmatched: 0, failed: 0, undated: 0, error: '', ...over });

// The run every picture tells: 1,204 episodes and 186 movies read, ratings, lists and the Watchlist behind them.
// Mid run: movies done, episodes at 809 of 1,204, the rest waiting. Done: 1,198 of 1,204 episodes and 184 of 186 movies came across, 8 items unmatched.
const RUN_PARTS = {
	running: [
		part('movies', { state: 'done', total: 186, imported: 182, skipped: 2, unmatched: 2 }),
		part('episodes', { state: 'running', total: 1204, imported: 800, skipped: 5, unmatched: 4 }),
		part('ratings', { total: 142 }),
		part('watchlist', { total: 20 }),
		part('lists', { total: 3 }),
		part('favourites', { state: 'skipped' }),
		part('dropped', { state: 'skipped' })
	],
	done: [
		part('movies', { state: 'done', total: 186, imported: 182, skipped: 2, unmatched: 2 }),
		part('episodes', { state: 'done', total: 1204, imported: 1192, skipped: 6, unmatched: 6 }),
		part('ratings', { state: 'done', total: 142, imported: 140, skipped: 2 }),
		part('watchlist', { state: 'done', total: 20, imported: 20 }),
		part('lists', { state: 'done', total: 3, imported: 3 }),
		part('favourites', { state: 'skipped' }),
		part('dropped', { state: 'skipped' })
	],
	failedRows: [
		part('movies', { state: 'done', total: 186, imported: 182, skipped: 2, unmatched: 2 }),
		part('episodes', { state: 'failed', total: 1204, imported: 500, error: 'Simkl stopped answering.' }),
		part('ratings', { total: 142 }),
		part('watchlist', { total: 20 }),
		part('lists', { total: 3 }),
		part('favourites', { state: 'skipped' }),
		part('dropped', { state: 'skipped' })
	],
	failedEmpty: [
		part('movies', { state: 'failed', total: 186 }),
		part('episodes', { total: 1204 }),
		part('ratings', { total: 142 }),
		part('watchlist', { total: 20 }),
		part('lists', { total: 3 }),
		part('favourites', { state: 'skipped' }),
		part('dropped', { state: 'skipped' })
	]
};

function runAnswer(id, state, parts, over = {}) {
	return {
		id,
		source: 'simkl',
		state,
		with_movies: true,
		with_episodes: true,
		with_ratings: true,
		with_watchlist: true,
		with_lists: true,
		with_favourites: false,
		with_dropped: false,
		download_missing: false,
		error: '',
		created_at: '2026-12-28T11:50:00Z',
		started_at: '2026-12-28T11:50:05Z',
		finished_at: state === 'running' ? null : '2026-12-28T11:58:00Z',
		undone_at: state === 'undone' ? '2026-12-28T11:59:00Z' : null,
		stopped_at: null,
		parts,
		...over
	};
}

const RUNNING = runAnswer(41, 'running', RUN_PARTS.running);
const DONE = runAnswer(41, 'done', RUN_PARTS.done);

// A long phone page may be drawn taller, so no row hides behind the fixed button or the tab bar.
// The height is the content bottom plus the fixed bars at the bottom, so the button sits
// right below the last row instead of floating in empty space.
async function tall(page, view) {
	if (!view.phone) return;
	const m = await page.evaluate(() => {
		const page = document.querySelector('.page');
		if (!page) return null;
		const pad = parseFloat(getComputedStyle(page).paddingBottom) || 0;
		const contentBottom = page.getBoundingClientRect().bottom + window.scrollY - pad;
		let stack = 0;
		for (const el of document.querySelectorAll('body *')) {
			if (getComputedStyle(el).position !== 'fixed') continue;
			const r = el.getBoundingClientRect();
			if (r.height > 0 && r.top > window.innerHeight / 2) stack = Math.max(stack, window.innerHeight - r.top);
		}
		return { contentBottom, stack };
	});
	if (!m) return;
	const h = Math.ceil(m.contentBottom + m.stack + 16);
	if (h > 844 && h < 2000) await page.setViewportSize({ width: 390, height: h });
}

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

	// The check step: a switch and count per part, the list names, the summary card on desktop.
	check: {
		path: '/settings/import-history?step=check&source=simkl',
		answers: { ...base(), 'GET /api/v1/my/simkl/preview': preview('simkl') },
		steps: tall
	},

	// The check step while the preview is still read.
	'check-loading': {
		path: '/settings/import-history?step=check&source=simkl',
		answers: {
			...base(),
			'GET /api/v1/my/simkl/preview': async () => {
				await new Promise((r) => setTimeout(r, 20000));
				return preview('simkl');
			}
		},
		loading: true
	},

	// The check step when the source did not answer: LoadError with Try again.
	'check-error': {
		path: '/settings/import-history?step=check&source=simkl',
		answers: { ...base(), 'GET /api/v1/my/simkl/preview': { status: 500, json: { error: 'the source did not answer' } } }
	},

	// A Kid or a restricted account: no sign-in controls, one clear state.
	blocked: {
		path: '/settings/import-history',
		answers: {
			'GET /api/v1/my/simkl': { allowed: false, client_id: false, signed_in: false, waiting: false, on: false },
			'GET /api/v1/my/trakt': { allowed: false, client_id: false, client_secret: false, signed_in: false, waiting: false, on: false }
		}
	},

	// The run view mid run: 64 percent, movies read with a tick, episodes Now, the rest to go.
	run: {
		path: '/settings/import-history?step=run&run=41',
		answers: { ...base(), 'GET /api/v1/my/import/runs/41': RUNNING },
		steps: tall
	},

	// The run view while the polls fail: the run stays, a soft note says it tries again.
	// The four views of a state shoot at the same time and share this one answer, so a time
	// window stands in for a per-view count: every first read lands inside it, and the polls
	// after it fail.
	'run-lost': {
		path: '/settings/import-history?step=run&run=41',
		answers: {
			...base(),
			'GET /api/v1/my/import/runs/41': (() => {
				let t0 = 0;
				const down = { status: 500, json: { error: 'the server did not answer' } };
				return () => {
					if (!t0) t0 = Date.now();
					return Date.now() - t0 < 15000 ? RUNNING : down;
				};
			})()
		},
		steps: async (page, view) => {
			// The note adds height, so wait for it before the page is measured. The window
			// above runs in real time, so the wait is longer than the poll interval.
			await page.getByText('The connection dropped. Trying again.').waitFor({ timeout: 45000 });
			await tall(page, view);
		}
	},

	// The done view: tiles of what came across, Go to Up next, Undo import, and the note that stands where matches will be.
	done: {
		path: '/settings/import-history?step=done&run=41',
		answers: { ...base(), 'GET /api/v1/my/import/runs/41': DONE },
		steps: tall
	},

	// The done view with the Undo question open over it.
	'done-undo': {
		path: '/settings/import-history?step=done&run=41',
		answers: { ...base(), 'GET /api/v1/my/import/runs/41': DONE },
		steps: async (page, view) => {
			await tall(page, view);
			await page.getByRole('button', { name: 'Undo import' }).click();
			await page.getByTestId('ask-text').waitFor();
		}
	},

	// A failed run with rows behind it: tiles and Undo stay, the part error shows under them.
	'failed-rows': {
		path: '/settings/import-history?step=done&run=42',
		answers: { ...base(), 'GET /api/v1/my/import/runs/42': runAnswer(42, 'failed', RUN_PARTS.failedRows) },
		steps: tall
	},

	// A failed run with nothing behind it: no tiles, no Undo, only Try again.
	'failed-empty': {
		path: '/settings/import-history?step=done&run=43',
		answers: { ...base(), 'GET /api/v1/my/import/runs/43': runAnswer(43, 'failed', RUN_PARTS.failedEmpty, { error: 'Simkl stopped answering.' }) }
	},

	// The run after Undo: the import is out again.
	undone: {
		path: '/settings/import-history?step=done&run=41',
		answers: { ...base(), 'GET /api/v1/my/import/runs/41': runAnswer(41, 'undone', RUN_PARTS.done) }
	},

	// A run id that is not there any more.
	'run-gone': {
		path: '/settings/import-history?step=done&run=99',
		answers: { ...base(), 'GET /api/v1/my/import/runs/99': { status: 404, json: { error: 'no such run' } } }
	},

	// The bell with the message a finished run sends: its own title, and Open leads to this page.
	bell: {
		path: '/settings/import-history',
		answers: {
			...base(),
			'GET /api/v1/messages': {
				messages: [{ id: 91, kind: 'history_import', text: 'Your import from Simkl is done. 1,198 episodes and 184 movies came across.', created_at: '2026-12-28T11:58:00Z', read_at: null }],
				unread: 1
			}
		},
		steps: async (page, view) => {
			if (view.phone) {
				await page.getByRole('button', { name: 'Manage' }).click();
				await page.getByRole('link', { name: /Recent alerts/ }).click();
			} else {
				await page.locator('button.alerts-bell').click();
			}
			// The row shows the title and the first sentence of the text, without its full stop.
			await page.getByText('Your history is in').waitFor();
			await page.getByText('Your import from Simkl is done').waitFor();
		}
	}
});
