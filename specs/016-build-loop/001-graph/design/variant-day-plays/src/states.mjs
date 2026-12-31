// The states of the day sheet forms. part-now and part-A to part-E crop the box
// of the part page, which holds the form alone and the states that matter under
// it. page-A to page-E show the real viewing page with the form in its place,
// scrolled so the month card is in view and the day sheet open. One dataset
// feeds every picture, so the facts agree.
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

function answers() {
	return {
		'GET /api/v1/my/profile': async ({ real }) => ({ ...((await real()) ?? {}), ...profileAnswer() }),
		'GET /api/v1/my/profile-settings': settingsAnswer(),
		'GET /api/v1/my/month': ({ url }) => monthAnswer(url.searchParams.get('month') ?? '2026-12'),
		'GET /api/v1/my/month/day': ({ url }) => dayAnswer(url.searchParams.get('date') ?? ''),
		'GET /api/v1/my/wrapped': () => wrappedAnswer(),
		'GET /api/v1/my/wrapped/2026': () => yearAnswer(2026),
		'GET /api/v1/my/lists': () => listsAnswer(),
		'GET /api/v1/my/ratings/still': () => stillAnswer(),
		'GET /api/v1/my/ratings': () => ratingsAnswer(),
	};
}

// The part page always draws its loading state, whose skeletons never settle,
// so every part picture carries the loading flag.
const part = (v) => ({
	path: `/variant-part?v=${v}`,
	answers: answers(),
	crop: '[data-part]',
	loading: true,
});

// Park the mouse in a corner after a click, so no tooltip shows in the picture.
const parkMouse = async (page) => {
	await page.mouse.move(4, 4);
	await page.waitForTimeout(300);
};

// Scrolls the month card under the top bar, then opens the busy day. The wait
// on the day's own label makes sure the month answer has landed, so the tile
// hands the sheet its play count and the sheet reads the day.
async function openDay(page, view) {
	await page.locator('[data-date="2026-12-19"][aria-label*="14 plays"]').waitFor({ timeout: 20000 });
	const offset = view.phone ? 60 : 80;
	await page.evaluate((offset) => {
		const el = document.querySelector('.month-card');
		if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - offset);
	}, offset);
	await page.locator('[data-date="2026-12-19"]').click();
	// The sheet is open and its day answer has landed: the five episodes of the
	// show stand behind their Show all button in every form. Other sheets of the
	// app stay closed, so the open one is the day sheet.
	await page.locator('.ui-sheet[open]').waitFor({ timeout: 20000 });
	await page.getByText('Show all 5', { exact: true }).first().waitFor({ timeout: 20000 });
	await parkMouse(page);
}

const pageState = (v) => ({
	path: `/profile/viewing?variant=${v}`,
	answers: answers(),
	steps: openDay,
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
});
