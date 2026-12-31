// The states of the mark-watched-sheet variants. part-now and part-A to
// part-E crop the box of the part page, which holds the form alone and the
// states that matter under it. page-A to page-E show the real title page
// with the form in its place, scrolled so the action row is in view and the
// sheet open. One dataset feeds every picture, so the facts agree.
import {
	showTitleAnswer,
	showMetadataAnswer,
	showExtrasAnswer,
	showReviewsAnswer,
	showEpisodesAnswer,
	showWatchedAnswer,
	downloadsViewAnswer,
	foldersAnswer,
	forTitleAnswer,
	favouritesAnswer,
	droppedAnswer
} from './data.mjs';

const showAnswers = {
	'GET /api/v1/titles/12': showTitleAnswer,
	'GET /api/v1/metadata/show/800004': showMetadataAnswer,
	'GET /api/v1/extras/show/800004': showExtrasAnswer,
	'GET /api/v1/metadata/show/800004/reviews': showReviewsAnswer,
	'GET /api/v1/library-folders': foldersAnswer,
	'GET /api/v1/titles/12/episodes': showEpisodesAnswer,
	'GET /api/v1/downloads/view': downloadsViewAnswer
};

const showWatched = {
	'GET /api/v1/my/watched/show/800004': showWatchedAnswer
};

// The lists, favourites and dropped reads every title page makes.
const marksRead = {
	'GET /api/v1/my/lists/for-title': ({ url }) => forTitleAnswer(url.searchParams.get('kind'), url.searchParams.get('tmdb_id')),
	'GET /api/v1/my/favourites': favouritesAnswer,
	'GET /api/v1/my/dropped': () => droppedAnswer()
};

// The part page reads its names and posters once; the picture waits until
// that read settled.
async function postersSettled(page) {
	await page.waitForSelector('[data-posters-done="true"]');
}

const part = (v) => ({
	path: `/variant-part?v=${v}`,
	crop: '[data-part]',
	steps: postersSettled
});

// Form D draws its calendar inside the sheet: the picture opens it in the
// first instance, so the form's own idea is visible.
const partPick = (v) => ({
	path: `/variant-part?v=${v}`,
	crop: '[data-part]',
	steps: async (page) => {
		await postersSettled(page);
		await page.locator('[data-testid="when-pick"]').first().click();
	}
});

// Scrolls the labelled action row into view, then opens the mark sheet. On
// a phone the sheet rises from the bottom, on desktop the panel opens below
// the button; both hold the same content.
async function openSheet(page) {
	await page.evaluate(() => {
		const el = document.querySelector('[data-title-actions]');
		if (!el) return;
		const y = el.getBoundingClientRect().top + window.scrollY;
		window.scrollTo(0, Math.max(0, y - 140));
	});
	await page.getByRole('button', { name: 'Mark watched', exact: true }).first().click();
	await page.locator('[data-testid="when-now"]:visible').first().waitFor();
}

const pageState = (v) => ({
	path: `/title/show/800004?variant=${v}`,
	answers: { ...showAnswers, ...showWatched, ...marksRead },
	steps: openSheet
});

// The shared date sheet opens from a form's Pick a date row over the real
// page: the calendar every form but D reaches for.
const pagePick = (v) => ({
	path: `/title/show/800004?variant=${v}`,
	answers: { ...showAnswers, ...showWatched, ...marksRead },
	steps: async (page) => {
		await openSheet(page);
		await page.locator('[data-testid="when-pick"]:visible').first().click();
		await page.locator('[data-testid="date-now"]:visible').first().waitFor();
	}
});

export default () => ({
	'part-now': part('now'),
	'part-A': part('A'),
	'part-B': part('B'),
	'part-C': part('C'),
	'part-D': part('D'),
	'part-D-pick': partPick('D'),
	'part-E': part('E'),
	// The same page mirrored right to left, to check the logical properties.
	'part-B-rtl': {
		path: '/variant-part?v=B',
		crop: '[data-part]',
		steps: async (page) => {
			await page.evaluate(() => {
				document.documentElement.dir = 'rtl';
			});
			await postersSettled(page);
		}
	},
	'page-A': pageState('A'),
	'page-B': pageState('B'),
	'page-C': pageState('C'),
	'page-D': pageState('D'),
	'page-E': pageState('E'),
	'page-A-pick': pagePick('A')
});
