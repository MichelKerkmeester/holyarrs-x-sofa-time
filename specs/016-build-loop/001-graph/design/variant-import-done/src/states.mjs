// The states of the import-done variants.
// Two families of pictures. part-now and part-A to part-E crop the gallery box
// on /variant-part, which holds the done run with its real counts and open
// matches, and under it the stopped, failed, undone, download, undated and
// part-error states, all from one answer set, so every variant shows the same
// data. page-A to page-E open the real import page with ?variant=A to E, with
// the undo question open and the done view scrolled into view. Their answers
// are the run-control mockup's own, so the page around the component is the
// page people know. One made-up import stands behind every picture, so the
// numbers agree.

const ACCOUNT = 'demo.member';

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
		counts: { watched_movies: 186, watched_episodes: 1204, plantowatch: 20, library_movies: 184, library_shows: 61 },
		parts: {
			movies: { available: true, count: 186, library_matches: 184 },
			episodes: { available: true, count: 1204, library_matches: 809 },
			ratings: { available: true, count: 142, library_matches: 140 },
			watchlist: { available: true, count: 20, library_matches: 13, shows: 12, movies: 8, missing: 7 },
			lists: { available: true, count: 3, library_matches: 3, names: ['Weekend films', 'Documentaries', 'To watch with Sam'] },
			favourites: { available: false, count: 0, library_matches: 0 },
			dropped: { available: false, count: 0, library_matches: 0 }
		},
		...over
	};
}

// The account-only read carries the account name and the owner watch history switch.
const accountOnly = (source, over = {}) => preview(source, { counts: { watched_movies: 0, watched_episodes: 0, plantowatch: 0, library_movies: 0, library_shows: 0 }, ...over });

const base = () => ({
	'GET /api/v1/my/simkl': simklStatus(),
	'GET /api/v1/my/trakt': traktStatus(),
	'GET /api/v1/my/simkl/preview?account_only=true': accountOnly('simkl'),
	'GET /api/v1/my/trakt/preview?account_only=true': accountOnly('trakt')
});

// One run part row, as GET /api/v1/my/import/runs/{id} answers it.
const part = (p, over = {}) => ({ part: p, state: 'queued', total: 0, imported: 0, skipped: 0, unmatched: 0, failed: 0, undated: 0, error: '', ...over });

// The done run every picture tells: 1,198 of 1,204 episodes and 184 of 186
// movies came across, with ratings, lists and the Watchlist behind them.
const DONE_PARTS = [
	part('movies', { state: 'done', total: 186, imported: 182, skipped: 2, unmatched: 2 }),
	part('episodes', { state: 'done', total: 1204, imported: 1192, skipped: 6, unmatched: 6 }),
	part('ratings', { state: 'done', total: 142, imported: 140, skipped: 2 }),
	part('watchlist', { state: 'done', total: 20, imported: 20 }),
	part('lists', { state: 'done', total: 3, imported: 3 }),
	part('favourites', { state: 'skipped' }),
	part('dropped', { state: 'skipped' })
];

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

const DONE = runAnswer(41, 'done', DONE_PARTS);

// The run the owner stopped mid episodes: the movies finished, the episode rows
// written so far stay, and the parts that never started are skipped.
const STOPPED = runAnswer(
	42,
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

// A failed run: the connection dropped after the movies, so the episodes part
// carries the error and only what came across shows.
const FAILED = runAnswer(
	43,
	'failed',
	[
		part('movies', { state: 'done', total: 186, imported: 182, skipped: 2, unmatched: 2 }),
		part('episodes', { state: 'failed', total: 1204, error: 'Simkl did not answer.' }),
		part('ratings', { state: 'skipped' }),
		part('watchlist', { state: 'skipped' }),
		part('lists', { state: 'skipped' }),
		part('favourites', { state: 'skipped' }),
		part('dropped', { state: 'skipped' })
	],
	{ error: 'Simkl did not answer.' }
);

// The same done run after Undo.
const UNDONE = runAnswer(44, 'undone', DONE_PARTS);

// The done run started with Download what is missing: the done sentence names
// the missing titles.
const DONE_DOWNLOAD = runAnswer(45, 'done', DONE_PARTS, { download_missing: true });

// The done run with items that came across without a date.
const DONE_UNDATED = runAnswer(
	46,
	'done',
	DONE_PARTS.map((p) => (p.part === 'episodes' ? { ...p, undated: 5 } : p))
);

// The done run with one part that failed: the lists could not be read.
const DONE_PART_ERROR = runAnswer(
	47,
	'done',
	DONE_PARTS.map((p) => (p.part === 'lists' ? { ...p, state: 'failed', imported: 0, error: 'The list could not be read.' } : p))
);

// The three open titles of run 41, so the help card shows its count.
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

// One answer set for every gallery state, so part-now and part-A to part-E
// compare like with like.
const galleryAnswers = {
	'GET /api/v1/my/import/runs/41': DONE,
	'GET /api/v1/my/import/runs/42': STOPPED,
	'GET /api/v1/my/import/runs/43': FAILED,
	'GET /api/v1/my/import/runs/44': UNDONE,
	'GET /api/v1/my/import/runs/45': DONE_DOWNLOAD,
	'GET /api/v1/my/import/runs/46': DONE_UNDATED,
	'GET /api/v1/my/import/runs/47': DONE_PART_ERROR,
	'GET /api/v1/my/import/runs/41/matches': matchList()
};

// The real page with one variant in its place, the undo question open and the
// done view scrolled into the middle of the picture.
const pageState = (v) => ({
	path: `/settings/import-history?step=done&run=41&variant=${v}`,
	answers: { ...base(), 'GET /api/v1/my/import/runs/41': DONE, 'GET /api/v1/my/import/runs/41/matches': matchList() },
	steps: async (page) => {
		const undo = page.getByRole('button', { name: 'Undo import' }).first();
		await undo.waitFor();
		await page.evaluate(() => document.querySelector('[data-step-heading]')?.scrollIntoView({ block: 'center' }));
		await undo.click();
		await page.locator('[data-testid="ask-text"]').waitFor();
		// Park the mouse, so no picture shows a hover ring a touch screen cannot produce.
		await page.mouse.move(1, 1);
	}
});

const partState = (v) => ({ path: `/variant-part?v=${v}`, answers: galleryAnswers, crop: '[data-part]' });

export default () => ({
	'part-now': partState('now'),
	'part-A': partState('A'),
	'part-B': partState('B'),
	'part-C': partState('C'),
	'part-D': partState('D'),
	'part-E': partState('E'),
	'page-A': pageState('A'),
	'page-B': pageState('B'),
	'page-C': pageState('C'),
	'page-D': pageState('D'),
	'page-E': pageState('E')
});
