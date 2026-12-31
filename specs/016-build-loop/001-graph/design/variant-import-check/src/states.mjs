// The states of the import-check variants. part-now and part-A to part-E crop
// the box of the variant page; page-A to page-E show the real import page with
// the variant in its place, scrolled so the check step is well in view.
// One made-up import stands behind every picture, so the facts agree.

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

// Starts at the top, so the group name and the whole step stand in view, then
// grows the window so no row hides behind the tab bar. Phone and desktop both.
async function toCheck(page, view) {
	await page.evaluate(() => window.scrollTo(0, 0));
	await tall(page, view);
}

// A long page may be drawn taller, so no row hides behind the fixed bars.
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
	if (h > base && h < 2400) await page.setViewportSize({ width: view.phone ? 390 : 1440, height: h });
}

// The Watchlist-off state of the variant page: press the Watchlist control of
// that state, then the second choice disables and the choice falls back.
async function watchOff(page) {
	const section = page.locator('section.state', { hasText: 'Watchlist switched off' });
	await section.locator('[data-testid="hi-part-watchlist"]').click();
	await section.locator('input[name="hi-download-missing"][disabled]').waitFor();
}

const part = (v) => ({
	path: `/variant-part?v=${v}`,
	crop: '[data-part]',
	steps: v === 'now' ? undefined : watchOff
});

const pageState = (v) => ({
	path: `/settings/import-history?step=check&source=simkl&variant=${v}`,
	answers: { ...base(), 'GET /api/v1/my/simkl/preview': preview('simkl') },
	steps: toCheck
});

export default () => ({
	'part-now': part('now'),
	'part-A': part('A'),
	'part-B': part('B'),
	'part-C': part('C'),
	'part-D': part('D'),
	'part-E': part('E'),
	'page-A': pageState('A'),
	'page-B': pageState('B'),
	'page-C': pageState('C'),
	'page-D': pageState('D'),
	'page-E': pageState('E')
});
