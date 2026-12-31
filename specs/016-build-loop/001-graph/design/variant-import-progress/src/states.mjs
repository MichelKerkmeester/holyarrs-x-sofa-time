// The states of the import-progress variants. One made-up import stands behind every
// picture, so the numbers agree: the sample runs live in
// app/lib/variants/import-progress/sample.json, shared by the variant page and this file.
// part-* crops the one box on the variant page (the part standing once, then its other
// states under it). page-* shows the real page with the variant in its place, scrolled so
// the component is well in view. This flow opens no sheet, so no page picture shows one.

import { readFileSync } from 'node:fs';

const sample = JSON.parse(readFileSync(new URL('./app/lib/variants/import-progress/sample.json', import.meta.url), 'utf8'));

const ACCOUNT = 'demo.member';

const simklStatus = (over = {}) => ({ allowed: true, client_id: true, signed_in: true, waiting: false, on: true, ...over });
const traktStatus = (over = {}) => ({ allowed: true, client_id: true, client_secret: true, signed_in: false, waiting: false, on: false, ...over });

// The account-only read carries the account name and the owner watch history switch.
const accountOnly = (source) => ({
	source,
	allowed: true,
	signed_in: true,
	account: ACCOUNT,
	watch_history_on: true,
	partial: false,
	counts: { watched_movies: 0, watched_episodes: 0, plantowatch: 0, library_movies: 0, library_shows: 0 },
	parts: {}
});

const base = () => ({
	'GET /api/v1/my/simkl': simklStatus(),
	'GET /api/v1/my/trakt': traktStatus(),
	'GET /api/v1/my/simkl/preview?account_only=true': accountOnly('simkl'),
	'GET /api/v1/my/trakt/preview?account_only=true': accountOnly('trakt')
});

// The real page, scrolled so the run view is well in view.
const pageState = (k) => ({
	path: `/settings/import-history?step=run&run=41&variant=${k}`,
	answers: { ...base(), 'GET /api/v1/my/import/runs/41': sample.running },
	steps: async (page) => {
		await page.getByRole('button', { name: 'Stop' }).waitFor();
		await page.evaluate(() => {
			const el = document.querySelector('[data-step-heading]');
			if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 80);
		});
	}
});

export default () => ({
	'part-now': { path: '/variant-part?v=now', crop: '[data-part]' },
	'part-A': { path: '/variant-part?v=A', crop: '[data-part]' },
	'part-B': { path: '/variant-part?v=B', crop: '[data-part]' },
	'part-C': { path: '/variant-part?v=C', crop: '[data-part]' },
	'part-D': { path: '/variant-part?v=D', crop: '[data-part]' },
	'part-E': { path: '/variant-part?v=E', crop: '[data-part]' },
	'page-A': pageState('A'),
	'page-B': pageState('B'),
	'page-C': pageState('C'),
	'page-D': pageState('D'),
	'page-E': pageState('E')
});
