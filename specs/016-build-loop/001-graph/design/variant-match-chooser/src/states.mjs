// The states of the match-chooser variants. part-now and part-A to part-E crop
// the box of the variant page; page-A to page-E show the real import-history
// page at its matches step with the variant in its place, scrolled so the
// chooser is well in view. One made-up run stands behind every picture, so the
// facts agree.

const ACCOUNT = 'demo.member';

const simklStatus = (over = {}) => ({ allowed: true, client_id: true, signed_in: true, waiting: false, on: true, ...over });
const traktStatus = (over = {}) => ({ allowed: true, client_id: true, client_secret: true, signed_in: false, waiting: false, on: false, ...over });

// The account-only read carries the account name and the owner watch history switch.
const accountOnly = (source, over = {}) => ({
	source,
	allowed: true,
	signed_in: true,
	account: ACCOUNT,
	watch_history_on: true,
	partial: false,
	counts: { watched_movies: 0, watched_episodes: 0, plantowatch: 0, library_movies: 0, library_shows: 0 },
	parts: {},
	...over
});

const base = (over = {}) => ({
	'GET /api/v1/my/simkl': simklStatus(over.simkl),
	'GET /api/v1/my/trakt': traktStatus(over.trakt),
	'GET /api/v1/my/simkl/preview?account_only=true': accountOnly('simkl', over.simklPreview),
	'GET /api/v1/my/trakt/preview?account_only=true': accountOnly('trakt', over.traktPreview)
});

// The three open titles of run 41, as GET /api/v1/my/import/runs/41/matches answers them.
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

const matchList = { run_id: 41, state: 'done', matches: MATCHES };

// Scrolls so the step heading stands just under the top bar, then grows the
// window so no row hides behind the fixed bars. Phone and desktop both.
async function toChooser(page, view) {
	await page.evaluate(() => {
		const h = document.querySelector('[data-step-heading]');
		if (!h) return;
		const y = h.getBoundingClientRect().top + window.scrollY - 80;
		window.scrollTo(0, Math.max(0, y));
	});
	await tall(page, view);
}

// A long page may be drawn taller, so no row hides behind the fixed button or the tab bar.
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

const part = (v) => ({
	path: `/variant-part?v=${v}`,
	crop: '[data-part]'
});

const pageState = (v) => ({
	path: `/settings/import-history?step=matches&run=41&variant=${v}`,
	answers: { ...base(), 'GET /api/v1/my/import/runs/41/matches': matchList },
	steps: toChooser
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
