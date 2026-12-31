// The states of the year and past cards. Each state answers the routes the
// page reads from the made-up dataset in data.mjs, so every picture tells one story.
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
		// A Kid account is a different person: a made-up name, a member role and a rating cap.
		...(opts.kid
			? {
					'GET /api/v1/auth/me': async ({ real }) => ({ ...((await real()) ?? {}), max_rating: 'PG-13', role: 'member' }),
					'GET /api/v1/my/profile': async ({ real }) => ({ ...((await real()) ?? {}), display_name: 'Milo', username: 'demo.member' }),
				}
			: {}),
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

// The clock of the tool stands in December. The January states move it and reload.
const januaryClock = async (page) => {
	await page.clock.setFixedTime(new Date('2027-01-02T12:00:00Z'));
	await page.reload();
	await page.locator('[data-testid="wrapped-row"]').waitFor({ timeout: 15000 });
};

const scrolled = async (page, view) => {
	await waitRow(page);
	await scrollToRow(page, view);
};

export default {
	// The month page as it stands: the grid, the panel with its earlier lines,
	// and the top of the Wrapped row. The Open button of earlier phases is gone.
	filled: { path: '/profile/viewing', answers: answers() },

	// The Wrapped row and the six tiles, whole in the picture: two month cards
	// with the New mark, the locked year card third, then the older months.
	row: { path: '/profile/viewing', answers: answers(), steps: scrolled },

	// The row while its read runs: card skeletons and no earlier lines yet.
	loading: { path: '/profile/viewing', loading: true, answers: answers({ wrappedDelay: 4000 }), steps: scrollToRow },

	// The row when its read fails: the error with its retry stands in its place.
	error: { path: '/profile/viewing', answers: answers({ wrappedError: true }), steps: scrolled },

	// No finished month and no year: the row says when the first Wrapped is ready.
	none: {
		path: '/profile/viewing',
		answers: answers({ empty: true }),
		steps: async (page, view) => {
			await waitRow(page);
			if (view.phone) await scrollToRow(page, view);
		},
	},

	// January: the month that just ended keeps its New mark, the year that just
	// ended opens third with its own New mark, and the new year is left out.
	january: { path: '/profile/viewing', answers: answers({ today: '2027-01' }), steps: async (page, view) => {
		await januaryClock(page);
		await scrolled(page, view);
	} },

	// The year card opens the year view of Wrapped with its share and save actions.
	'year-view': { path: '/profile/viewing', answers: answers({ today: '2027-01' }), steps: async (page, view) => {
		await januaryClock(page);
		await stubShare('ok')(page);
		await scrolled(page, view);
		await page.locator('[data-testid="wrapped-card-year-2026"]').click();
		await parkMouse(page);
		await waitForPng(page);
	} },

	// A Kid account sees its own row: the stored month is absent and the year
	// card stays locked, because a limited view never reads the stored row.
	kid: { path: '/profile/viewing', answers: answers({ kid: true }), steps: scrolled },
};
