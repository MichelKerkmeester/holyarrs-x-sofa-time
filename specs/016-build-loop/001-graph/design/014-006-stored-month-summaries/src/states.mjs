// The states of the stored month summaries. Each state answers the routes the
// page reads from the made-up dataset in data.mjs, so every picture tells one story.
import { monthAnswer, dayAnswer, profileAnswer, settingsAnswer } from './data.mjs';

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

const openDay = (date) => async (page) => {
	await page.locator(`[data-date="${date}"]`).click();
	await parkMouse(page);
};

const openWrapped = async (page) => {
	await page.locator('[data-testid="wrapped-open"]').click();
	await parkMouse(page);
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

// The panel stands below the grid on a phone. Scroll to an exact offset, so the
// kept numbers clear the tab bar in the picture.
const scrollPanel = (y) => async (page, view) => {
	if (!view.phone) return;
	await page.evaluate((y) => {
		document.scrollingElement.scrollTop = y;
	}, y);
	await parkMouse(page);
};

export default {
	// A finished month whose plays were erased keeps its totals. The grid is
	// empty, the panel keeps the numbers, and the card still opens.
	'stored-month': {
		path: '/profile/viewing?month=2026-09',
		answers: answers(),
		steps: scrollPanel(158),
	},
	// A day of that month says the plays were erased, and sends no request.
	'stored-day': {
		path: '/profile/viewing?month=2026-09',
		answers: answers(),
		steps: openDay('2026-09-12'),
	},
	// The normal empty day of a live month, for comparison with the erased day.
	'day-empty-normal': {
		path: '/profile/viewing',
		answers: answers(),
		steps: openDay('2026-12-03'),
	},
	// The card of the stored month opens with its kept summary.
	'stored-wrapped': {
		path: '/profile/viewing?month=2026-09',
		answers: answers(),
		steps: async (page) => {
			await stubShare('ok')(page);
			await openWrapped(page);
			await waitForPng(page);
		},
	},
	// A Kid account never reads the stored row, so its month stays empty and no
	// card opens. The page is shorter, so it scrolls to its end: the whole panel
	// clears the tab bar, and only the pill ghosts faintly under the top bar.
	'kid-stored': {
		path: '/profile/viewing?month=2026-09',
		answers: answers({ kid: true }),
		steps: scrollPanel(9999),
	},
};
