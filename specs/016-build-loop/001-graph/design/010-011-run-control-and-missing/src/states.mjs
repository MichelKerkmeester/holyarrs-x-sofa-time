// The states of the fifth mockup: Stop on the run view, the stopped run, the latest run on the
// plain address, and the Watchlist choice on the check step. One made-up import stands behind
// every picture of this feature, so the numbers agree. Only the states that are new in this
// mockup stand below. The earlier pictures stay in their own folders.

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
		missing_failed: 0,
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

// The three open titles of run 41. Their pending rows are the 8 unmatched items of the done view:
// 6 episodes of The Office and one movie each of Dune and The Thing.
const MATCHES = [
	{
		match_id: 101,
		kind: 'show',
		source_title: 'The Office',
		source_year: 2005,
		parts: ['episodes'],
		episodes: 6,
		candidates: [
			{ tmdb_id: '2316', title: 'The Office', year: 2005, country: 'US' },
			{ tmdb_id: '3499', title: 'The Office', year: 2001, country: 'GB' }
		]
	},
	{
		match_id: 102,
		kind: 'movie',
		source_title: 'Dune',
		source_year: 2021,
		parts: ['movies'],
		episodes: 1,
		candidates: [
			{ tmdb_id: '438631', title: 'Dune', year: 2021, country: 'US' },
			{ tmdb_id: '841', title: 'Dune', year: 1984, country: 'US' }
		]
	},
	{
		match_id: 103,
		kind: 'movie',
		source_title: 'The Thing',
		source_year: 1982,
		parts: ['movies'],
		episodes: 1,
		candidates: [
			{ tmdb_id: '1091', title: 'The Thing', year: 1982, country: 'US' },
			{ tmdb_id: '49591', title: 'The Thing', year: 2011, country: 'US' }
		]
	}
];

const matchList = (matches = MATCHES, runId = 41) => ({ run_id: runId, state: 'done', matches });

// The run the owner stopped mid episodes: movies finished, the episode rows written so far stay,
// and the parts that never started are skipped with stopped.
const STOPPED = runAnswer(
	41,
	'done',
	[
		part('movies', { state: 'done', total: 186, imported: 182, skipped: 2, unmatched: 2 }),
		part('episodes', { state: 'skipped', total: 1204, imported: 800, skipped: 5, unmatched: 4, error: 'stopped' }),
		part('ratings', { state: 'skipped', total: 142, error: 'stopped' }),
		part('watchlist', { state: 'skipped', total: 20, error: 'stopped' }),
		part('lists', { state: 'skipped', total: 3, error: 'stopped' }),
		part('favourites', { state: 'skipped' }),
		part('dropped', { state: 'skipped' })
	],
	{ stopped_at: '2026-12-28T11:56:00Z', finished_at: '2026-12-28T11:56:00Z' }
);

// The same done run, started with Download what is missing: the done sentence names the missing titles.
const DONE_DOWNLOAD = runAnswer(41, 'done', RUN_PARTS.done, { download_missing: true });

// The member's own run, started with the asking card: two missing titles could not be asked for.
const DONE_ASK = runAnswer(51, 'done', RUN_PARTS.done, { download_missing: true, missing_failed: 2 });

// The session of a member who may only ask, for the pictures of that account.
const MEMBER_ME = { id: 2, name: 'demo.member', via: 'password', csrf: 'member-csrf', role: 'member', perms: ['ask'], has_password: true, avatar: null };

// The same preview with nothing on the watchlist missing from the server.
const previewNoMissing = () => {
	const p = preview('simkl');
	p.parts.watchlist.missing = 0;
	return p;
};

// A long page may be drawn taller, so no row hides behind the fixed button or the tab bar.
// The height is the content bottom plus the fixed bars at the bottom, so the button sits
// right below the last row instead of floating in empty space. Phone and desktop both.
async function tall(page, view) {
	const m = await page.evaluate(() => {
		// A click can scroll the page, so the picture starts at the top again.
		window.scrollTo(0, 0);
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
	const base = view.phone ? 844 : 900;
	const h = Math.ceil(m.contentBottom + m.stack + 16);
	if (h > base && h < 2000) await page.setViewportSize({ width: view.phone ? 390 : 1440, height: h });
}

export default () => ({
	// The second Watchlist card picked: the shield line of the summary card changes on desktop.
	'check-download': {
		path: '/settings/import-history?step=check&source=simkl',
		answers: { ...base(), 'GET /api/v1/my/simkl/preview': preview('simkl') },
		steps: async (page, view) => {
			// The invisible input covers the label, so the click targets the label element itself.
			await page.locator('label.wlcard', { hasText: 'Download what is missing' }).click();
			await page.locator('label.wlcard.picked', { hasText: 'Download what is missing' }).waitFor();
			await tall(page, view);
		}
	},

	// Nothing on the watchlist is missing from the server: the second card is disabled.
	'check-no-missing': {
		path: '/settings/import-history?step=check&source=simkl',
		answers: { ...base(), 'GET /api/v1/my/simkl/preview': previewNoMissing() },
		steps: async (page, view) => {
			// Exact, because the shield line of the summary card also contains the words Your watchlist.
			await page.getByText('Your watchlist', { exact: true }).waitFor();
			await tall(page, view);
		}
	},

	// A member who may only ask: the second card asks for the missing titles instead of downloading them.
	'check-ask': {
		path: '/settings/import-history?step=check&source=simkl',
		answers: {
			...base(),
			'GET /api/v1/auth/me': MEMBER_ME,
			'GET /api/v1/my/simkl/preview': preview('simkl')
		},
		steps: async (page, view) => {
			await page.getByText('Asks for the 7 titles that are not on the server.').waitFor();
			await tall(page, view);
		}
	},

	// The run view mid run: 64 percent, movies read with a tick, episodes Now, the rest to go, Stop under the rows.
	run: {
		path: '/settings/import-history?step=run&run=41',
		answers: { ...base(), 'GET /api/v1/my/import/runs/41': RUNNING },
		steps: async (page, view) => {
			await page.getByRole('button', { name: 'Stop' }).waitFor();
			await tall(page, view);
		}
	},

	// Stop pressed: the button is busy and disabled while the stop request runs, so a second press sends nothing.
	'run-stopping': {
		path: '/settings/import-history?step=run&run=41',
		answers: {
			...base(),
			'GET /api/v1/my/import/runs/41': RUNNING,
			'POST /api/v1/my/import/runs/41/stop': async () => {
				await new Promise((r) => setTimeout(r, 20000));
				return RUNNING;
			}
		},
		loading: true,
		steps: async (page, view) => {
			await page.getByRole('button', { name: 'Stop' }).click();
			await page.locator('button[aria-busy="true"]', { hasText: 'Stop' }).waitFor();
			await tall(page, view);
		}
	},

	// The stopped run: Import stopped, the tiles of what came across, and Undo import.
	stopped: {
		path: '/settings/import-history?step=done&run=41',
		answers: { ...base(), 'GET /api/v1/my/import/runs/41': STOPPED, 'GET /api/v1/my/import/runs/41/matches': matchList([]) },
		steps: async (page, view) => {
			await page.getByText('What came across stays. Undo takes it back.').waitFor();
			await tall(page, view);
		}
	},

	// The member's done view: the asking sentence, and the missing titles that could not be asked for.
	'done-ask': {
		path: '/settings/import-history?step=done&run=51',
		answers: {
			...base(),
			'GET /api/v1/auth/me': MEMBER_ME,
			'GET /api/v1/my/import/runs/51': DONE_ASK,
			'GET /api/v1/my/import/runs/51/matches': matchList(MATCHES, 51)
		},
		steps: async (page, view) => {
			await page.getByText('You asked for the missing titles.').waitFor();
			await page.getByText('2 missing titles could not be added or asked for.').waitFor();
			await tall(page, view);
		}
	},

	// The plain address opens the latest run that is not undone. Here it is the done run that was
	// started with Download what is missing, so the done sentence names the missing titles.
	latest: {
		path: '/settings/import-history',
		answers: {
			...base(),
			'GET /api/v1/my/import/runs': { runs: [DONE_DOWNLOAD] },
			'GET /api/v1/my/import/runs/41': DONE_DOWNLOAD,
			'GET /api/v1/my/import/runs/41/matches': matchList()
		},
		steps: async (page, view) => {
			await page.getByText('The missing titles are on their way.').waitFor();
			await page.getByText('3 titles need your help').waitFor();
			await tall(page, view);
		}
	}
});
