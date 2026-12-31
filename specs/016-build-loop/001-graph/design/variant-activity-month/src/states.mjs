// The states of the five month grid forms. The part states open the part page
// with one form and crop to its box; the page states open the real viewing
// page with the form in the month card and press a day, so its sheet opens.
// Every answer comes from the made-up dataset in data.mjs.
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
		'GET /api/v1/my/month': ({ url }) => monthAnswer(url.searchParams.get('month') ?? '2026-12', opts),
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

// Scroll the month card under the top bar, so the form is whole in the picture.
const scrollToMonth = async (page, view) => {
	const offset = view.phone ? 60 : 80;
	await page.evaluate((offset) => {
		const el = document.querySelector('.month-card');
		if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - offset);
	}, offset);
	await parkMouse(page);
};

// The page states press a day with plays, so the day sheet opens over the page
// and shows that the form keeps its action. Every form marks its days with
// data-date, so one selector fits all of them.
const openDay = async (page, view) => {
	await scrollToMonth(page, view);
	await page.locator('[data-date="2026-12-19"]').first().click();
	await parkMouse(page);
};

const part = (v) => ({ path: `/variant-part?v=${v}`, crop: '[data-part]', answers: answers() });
const pageState = (v) => ({ path: `/profile/viewing?variant=${v}`, answers: answers(), steps: openDay });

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
