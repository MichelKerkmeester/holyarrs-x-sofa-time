// The states of the five Wrapped row forms. The part states draw one form alone
// in the box the tool crops to, with the row as people meet it (three rows with
// different card titles and a row with one card) and its other states under it.
// The page states put the form in its real place on the viewing page, scrolled so
// the row is well in view. The Wrapped view itself is the same part in every form,
// so the page pictures keep the row in view instead of opening it over the row.
// Every story answers the routes from the made-up dataset in data.mjs, so the same
// title, count and date reads the same on every picture and on all five forms.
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
	TITLES
} from './data.mjs';

const w500 = (file) => (file ? `https://image.tmdb.org/t/p/w500/${file}` : '');

// The backdrop file of the failed picture of the no-art story. No other card on
// the part page uses it, so its failure stays inside that story.
const FAILED_ART = '3jDXL4Xvj3AzDOF6UH1xeyHW8MH.jpg';

// The stories of the part page. Each is a wrapped answer plus the month the row
// reads as its today, so the January swap and the New marks stand where they stand
// on the real page.
function stories() {
	const dec = wrappedAnswer('2026-12');
	const jan = wrappedAnswer('2027-01');
	const feb = wrappedAnswer('2027-02');
	// One card: a member who watched last year and nothing yet this year, in January,
	// so the year that just ended stands alone, open and marked New.
	const single = { months: [], years: jan.years.filter((y) => y.year === 2026) };
	// No art: August has no backdrop at all, and July's picture fails to load.
	const noart = {
		months: dec.months
			.filter((m) => m.month === '2026-08' || m.month === '2026-07')
			.map((m) => (m.month === '2026-07' ? { ...m, backdrop: w500(FAILED_ART) } : m)),
		years: dec.years.filter((y) => y.year === 2026)
	};
	// A Kid account: a limited view never reads the stored month, so it is absent.
	const kid = wrappedAnswer('2026-12', { kid: true });
	return { dec, jan, feb, single, noart, kid };
}

// The answers of the viewing page, as the mockup of the feature answers them.
function pageAnswers(opts = {}) {
	const profile = async ({ real }) => ({
		...((await real()) ?? {}),
		...profileAnswer()
	});
	return {
		'GET /api/v1/my/profile': profile,
		'GET /api/v1/my/profile-settings': settingsAnswer(opts.activity ?? false),
		'GET /api/v1/my/month': ({ url }) => monthAnswer(url.searchParams.get('month') ?? '2026-12', opts),
		'GET /api/v1/my/month/day': ({ url }) => dayAnswer(url.searchParams.get('date') ?? '', opts),
		'GET /api/v1/my/wrapped': async () => wrappedAnswer(opts.today ?? '2026-12', opts),
		'GET /api/v1/my/wrapped/2026': () => yearAnswer(2026),
		'GET /api/v1/my/lists': () => listsAnswer(),
		'GET /api/v1/my/ratings/still': () => stillAnswer(),
		'GET /api/v1/my/ratings': () => ratingsAnswer()
	};
}

// Park the mouse in a corner after a scroll, so no tooltip shows in the picture.
const parkMouse = async (page) => {
	await page.mouse.move(4, 4);
	await page.waitForTimeout(300);
};

// Scroll the Wrapped row under the top bar, so the cards are whole in the picture.
const scrollToRow = async (page, view) => {
	const offset = view.phone ? 60 : 80;
	await page.evaluate((offset) => {
		const el = document.querySelector('[data-testid="wrapped-row"]');
		if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - offset);
	}, offset);
	await parkMouse(page);
};

// Wait until the row shows real content, not its skeletons.
const waitRow = (page) =>
	page
		.locator('[data-testid="wrapped-row"] [data-testid^="wrapped-card-"], [data-testid="wrapped-row"] .first, [data-testid="wrapped-row"] .ui-loaderr')
		.first()
		.waitFor({ timeout: 20000 });

export default (run) => {
	const s = stories();
	const storyAnswers = {
		'GET /api/v1/my/wrapped?story=dec': s.dec,
		'GET /api/v1/my/wrapped?story=jan': s.jan,
		'GET /api/v1/my/wrapped?story=feb': s.feb,
		'GET /api/v1/my/wrapped?story=single': s.single,
		'GET /api/v1/my/wrapped?story=noart': s.noart,
		'GET /api/v1/my/wrapped?story=kid': s.kid,
		// July's picture of the no-art story fails to load.
		[`GET /api/v1/artwork/tmdb/w780/${FAILED_ART}`]: { status: 500, json: { error: 'no' } }
	};

	// Every part state shows the loading section of the gallery, so the stillness
	// check takes the picture with its loading marks standing.
	const part = (v) => ({ path: `/variant-part?v=${v}`, answers: storyAnswers, crop: '[data-part]', loading: true });
	const pageState = (k) => ({
		path: `/profile/viewing?variant=${k}`,
		answers: pageAnswers(),
		steps: async (page, view) => {
			await waitRow(page);
			await scrollToRow(page, view);
		}
	});

	return {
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
};
