// The states of the share-image variants. Each state answers the routes the
// pages read from the made-up dataset in data.mjs, so every picture tells one
// story. part-* crops the one box of the variant page; page-* opens the real
// page with the Wrapped view open and the variant in its place.
import {
	monthAnswer,
	dayAnswer,
	wrappedAnswer,
	yearAnswer,
	listsAnswer,
	stillAnswer,
	ratingsAnswer,
	profileAnswer,
	settingsAnswer,
} from './data.mjs';

function answers(opts = {}) {
	const profile = async ({ real }) => ({
		...((await real()) ?? {}),
		...profileAnswer(),
	});
	return {
		'GET /api/v1/my/profile': profile,
		'GET /api/v1/my/profile-settings': settingsAnswer(opts.activity ?? false),
		'GET /api/v1/my/month': ({ url }) => monthAnswer(url.searchParams.get('month') ?? '2026-12', opts),
		'GET /api/v1/my/month/day': ({ url }) => dayAnswer(url.searchParams.get('date') ?? '', opts),
		'GET /api/v1/my/wrapped': async () => {
			if (opts.wrappedDelay) await new Promise((r) => setTimeout(r, opts.wrappedDelay));
			if (opts.wrappedError) return { status: 500, json: { error: 'no' } };
			return wrappedAnswer(opts.today ?? '2026-12', opts);
		},
		'GET /api/v1/my/wrapped/2026': () => yearAnswer(2026),
		'GET /api/v1/my/lists': () => listsAnswer(),
		'GET /api/v1/my/ratings/still': () => stillAnswer(),
		'GET /api/v1/my/ratings': () => ratingsAnswer(),
	};
}

// Park the mouse in a corner after a click, so no button tooltip shows in the picture.
const parkMouse = async (page) => {
	await page.mouse.move(4, 4);
	await page.waitForTimeout(300);
};

// The share sheet exists only where the browser offers it, so the state stubs it.
const stubShare = (mode) => async (page) => {
	await page.evaluate((mode) => {
		if (mode === 'none') {
			Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
			Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true });
			return;
		}
		Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true });
		Object.defineProperty(navigator, 'share', {
			value: mode === 'fail' ? async () => Promise.reject(new Error('no share sheet')) : async () => {},
			configurable: true,
		});
	}, mode);
};

const waitForPng = (page) => page.waitForFunction(() => Boolean(window.__wrappedBlob), null, { timeout: 30000 });

// Wait until the row shows real content, not its skeletons, so a scroll offset
// is computed on the final layout.
const waitRow = (page) =>
	page
		.locator('[data-testid="wrapped-row"] [data-testid^="wrapped-card-"], [data-testid="wrapped-row"] .first, [data-testid="wrapped-row"] .ui-loaderr')
		.first()
		.waitFor({ timeout: 20000 });

// Scroll the Wrapped row under the top bar, so the cards and the tiles are whole.
const scrollToRow = async (page, view) => {
	const offset = view.phone ? 60 : 80;
	await page.evaluate((offset) => {
		const el = document.querySelector('[data-testid="wrapped-row"]');
		if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - offset);
	}, offset);
	await parkMouse(page);
};

// The real page with the Wrapped view of the finished month open and the
// variant in its place, the PNG built and the share sheet stubbed in.
const openMonth = async (page, view) => {
	await stubShare('ok')(page);
	await waitRow(page);
	await scrollToRow(page, view);
	await page.locator('[data-testid="wrapped-card-2026-11"]').click();
	await parkMouse(page);
	await waitForPng(page);
};

const part = (v) => ({
	path: `/variant-part?v=${v}`,
	answers: answers(),
	crop: '[data-part]',
	...(v === 'now' ? { steps: async (page) => { await waitForPng(page); await parkMouse(page); } } : {}),
});

const pageState = (v) => ({
	path: `/profile/viewing?variant=${v}`,
	answers: answers(),
	steps: openMonth,
});

export default {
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
};

