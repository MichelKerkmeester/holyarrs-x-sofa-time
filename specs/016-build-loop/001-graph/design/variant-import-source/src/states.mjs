// The states of the import-source variants. part-now and part-A to part-E crop
// the box of the variant page; page-A to page-E show the real import page with
// the variant in its place, scrolled so the source choice is well in view.
// page-signin shows the shared sign-in sheet open over the real page.
// One made-up import stands behind every picture, so the facts agree.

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

// The code the sign-in sheet shows, as the source would send it.
const DEVICE = { user_code: 'ABCD-1234', verification_url: 'https://simkl.com/pin', interval: 5 };

// Scrolls so the step heading stands just under the top bar, then grows the
// window so no row hides behind the tab bar. Phone and desktop both.
async function toChooser(page, view) {
	await page.evaluate(() => {
		const h = document.querySelector('[data-step-heading]');
		if (!h) return;
		const y = h.getBoundingClientRect().top + window.scrollY - 80;
		window.scrollTo(0, Math.max(0, y));
	});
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

// The variant page reads its posters once; the picture waits until that settled.
async function postersSettled(page) {
	await page.waitForSelector('[data-posters-done="true"]');
}

const part = (v) => ({
	path: `/variant-part?v=${v}`,
	crop: '[data-part]',
	steps: postersSettled
});

const pageState = (v) => ({
	path: `/settings/import-history?step=source&variant=${v}`,
	answers: base(),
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
	'page-E': pageState('E'),

	// The sign-in sheet open over the real page: Simkl is set up but signed out,
	// so Continue asks for a code. The poll is answered so no write faults.
	'page-signin': {
		path: '/settings/import-history?step=source&variant=A',
		answers: {
			...base({ simkl: { signed_in: false } }),
			'POST /api/v1/my/simkl': DEVICE,
			'POST /api/v1/my/simkl/check': { state: 'waiting', status: simklStatus({ signed_in: false }) }
		},
		steps: async (page, view) => {
			await page.getByRole('button', { name: 'Continue with Simkl' }).click();
			await page.getByTestId('hi-code').waitFor();
			await tall(page, view);
		}
	}
});
