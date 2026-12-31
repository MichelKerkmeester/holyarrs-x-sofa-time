// The states of the fourth mockup: the match chooser and the done view after a match.
// One made-up import stands behind every picture of this feature, so the numbers agree.
// Only the states that are new in this mockup stand below. The earlier pictures stay in their own folders.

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
// Done: 1,198 of 1,204 episodes and 184 of 186 movies came across, 8 items unmatched.
const RUN_PARTS = {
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

const DONE = runAnswer(41, 'done', RUN_PARTS.done);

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

const matchList = (matches = MATCHES) => ({ run_id: 41, state: 'done', matches });

// The run after The Office was matched: its 6 episodes came across, Dune and The Thing still wait.
const DONE_AFTER = runAnswer(41, 'done', [
	part('movies', { state: 'done', total: 186, imported: 182, skipped: 2, unmatched: 2 }),
	part('episodes', { state: 'done', total: 1204, imported: 1198, skipped: 6, unmatched: 0 }),
	part('ratings', { state: 'done', total: 142, imported: 140, skipped: 2 }),
	part('watchlist', { state: 'done', total: 20, imported: 20 }),
	part('lists', { state: 'done', total: 3, imported: 3 }),
	part('favourites', { state: 'skipped' }),
	part('dropped', { state: 'skipped' })
]);

// A long page may be drawn taller, so no row hides behind the fixed button or the tab bar.
// The height is the content bottom plus the fixed bars at the bottom, so the button sits
// right below the last row instead of floating in empty space. Phone and desktop both.
async function tall(page, view) {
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
	const base = view.phone ? 844 : 900;
	const h = Math.ceil(m.contentBottom + m.stack + 16);
	if (h > base && h < 2000) await page.setViewportSize({ width: view.phone ? 390 : 1440, height: h });
}

export default () => ({
	// The done view: tiles of what came across, the help card with the open titles, Go to Up next, Undo import.
	done: {
		path: '/settings/import-history?step=done&run=41',
		answers: { ...base(), 'GET /api/v1/my/import/runs/41': DONE, 'GET /api/v1/my/import/runs/41/matches': matchList() },
		steps: async (page, view) => {
			await page.getByText('3 titles need your help').waitFor();
			await tall(page, view);
		}
	},

	// The done view after one title was matched: the episodes tile is full, two titles still wait.
	'done-after': {
		path: '/settings/import-history?step=done&run=41',
		answers: { ...base(), 'GET /api/v1/my/import/runs/41': DONE_AFTER, 'GET /api/v1/my/import/runs/41/matches': matchList(MATCHES.slice(1)) },
		steps: async (page, view) => {
			await page.getByText('2 titles need your help').waitFor();
			await tall(page, view);
		}
	},

	// The chooser: three open titles, no pick yet, Save disabled at zero.
	matches: {
		path: '/settings/import-history?step=matches&run=41',
		answers: { ...base(), 'GET /api/v1/my/import/runs/41/matches': matchList() },
		steps: async (page, view) => {
			await page.getByText('Which one did you watch?').waitFor();
			await tall(page, view);
		}
	},

	// Two picks, like the concept draws: the United Kingdom Office and the 2021 Dune.
	'matches-picked': {
		path: '/settings/import-history?step=matches&run=41',
		answers: { ...base(), 'GET /api/v1/my/import/runs/41/matches': matchList() },
		steps: async (page, view) => {
			// The invisible input covers the label, so the click targets the label element itself.
			await page.locator('label.cand', { hasText: 'United Kingdom, 2001' }).click();
			await page.locator('label.cand', { hasText: '2021' }).click();
			await page.getByRole('button', { name: 'Save 2 matches' }).waitFor();
			await tall(page, view);
		}
	}
});
