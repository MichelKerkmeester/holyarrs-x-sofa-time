// The states of the five Wrapped forms. The part states open the part page
// with one form drawn inline and crop to its box; the page states open the
// real viewing page, scroll the Wrapped row into view and press the November
// card, so the form stands open over the page. Every answer comes from the
// made-up dataset in data.mjs.
import {
	monthAnswer,
	dayAnswer,
	wrappedAnswer,
	yearAnswer,
	listsAnswer,
	stillAnswer,
	ratingsAnswer,
	profileAnswer,
	settingsAnswer
} from './data.mjs';

function answers(opts = {}) {
	const profile = async ({ real }) => ({
		...((await real()) ?? {}),
		...profileAnswer()
	});
	return {
		'GET /api/v1/my/profile': profile,
		'GET /api/v1/my/profile-settings': settingsAnswer(opts.activity ?? false),
		'GET /api/v1/my/month': ({ url }) => {
			const month = url.searchParams.get('month') ?? '2026-12';
			const state = url.searchParams.get('state');
			const a = monthAnswer(month, opts);
			// The state of missing facts keeps the totals but no title, day or genre.
			if (state === 'nofacts' && a.summary) {
				a.summary = { ...a.summary, top_show: null, busiest_day: null, top_genre: '' };
			}
			return a;
		},
		'GET /api/v1/my/month/day': ({ url }) => dayAnswer(url.searchParams.get('date') ?? '', opts),
		'GET /api/v1/my/wrapped': () => wrappedAnswer(opts.today ?? '2026-12', opts),
		'GET /api/v1/my/wrapped/2026': () => yearAnswer(2026),
		'GET /api/v1/my/lists': () => listsAnswer(),
		'GET /api/v1/my/ratings/still': () => stillAnswer(),
		'GET /api/v1/my/ratings': () => ratingsAnswer()
	};
}

// Park the mouse in a corner after a click, so no button tooltip shows in the picture.
const parkMouse = async (page) => {
	await page.mouse.move(4, 4);
	await page.waitForTimeout(300);
};

// Wait until the save button has its image (or its failure), so no picture
// shows a busy button. The button drops aria-busy when the build ends.
const waitForPng = (page) =>
	page.locator('[data-testid="wrapped-save"]:not([aria-busy])').first().waitFor({ timeout: 20000 }).catch(() => {});

// Wait until the row shows real content, not its skeletons, so a scroll offset
// is computed on the final layout.
const waitRow = (page) =>
	page
		.locator('[data-testid="wrapped-row"] [data-testid^="wrapped-card-"], [data-testid="wrapped-row"] .first, [data-testid="wrapped-row"] .ui-loaderr')
		.first()
		.waitFor({ timeout: 20000 });

// Scroll the Wrapped row under the top bar, so the cards are whole in the picture.
const scrollToRow = async (page, view) => {
	const offset = view.phone ? 60 : 80;
	await page.evaluate((offset) => {
		const el = document.querySelector('[data-testid="wrapped-row"]');
		if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - offset);
	}, offset);
	await parkMouse(page);
};

// The page states press the November card, so the form opens over the page
// with its share and save actions under it.
const openWrapped = async (page, view) => {
	await waitRow(page);
	await scrollToRow(page, view);
	await page.locator('[data-testid="wrapped-card-2026-11"]').click();
	await parkMouse(page);
	await waitForPng(page);
};

const part = (v) => ({
	path: `/variant-part?v=${v}`,
	crop: '[data-part]',
	answers: answers(),
	steps: async (page) => {
		await waitForPng(page);
		await parkMouse(page);
	}
});
const pageState = (v) => ({ path: `/profile/viewing?variant=${v}`, answers: answers(), steps: openWrapped });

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
	'page-E': pageState('E')
};
