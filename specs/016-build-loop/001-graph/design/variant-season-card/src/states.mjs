// The states of the season-card variant mockup. The part states show one
// variant alone on the variant-part page. The page states show the variant in
// its real place on the title page of the owned show, with two closed seasons
// above the open one and a separate view of completed episodes.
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
	'GET /api/v1/downloads/view': downloadsViewAnswer,
	'GET /api/v1/my/watched/show/800004': showWatchedAnswer,
	'GET /api/v1/my/lists/for-title': ({ url }) => forTitleAnswer(url.searchParams.get('kind'), url.searchParams.get('tmdb_id')),
	'GET /api/v1/my/favourites': favouritesAnswer,
	'GET /api/v1/my/dropped': () => droppedAnswer()
};

// Scroll so the season cards sit well in view on the title page.
async function scrollToSeasons(page) {
	await page.evaluate(() => {
		const el = document.querySelector('[data-testid="season-card"]');
		if (!el) return;
		const y = el.getBoundingClientRect().top + window.scrollY;
		window.scrollTo(0, Math.max(0, y - 120));
	});
}

async function openSeason(page, index) {
	const head = page.locator('[data-testid="season-head"]').nth(index);
	await head.click();
	await page.mouse.move(0, 0);
	await scrollToSeasons(page);
}

const variants = ['A', 'B', 'C', 'D', 'E'];

const partStates = Object.fromEntries([
	['part-now', { path: '/variant-part?v=now', crop: '[data-part]', answers: showAnswers }],
	...variants.map((v) => [`part-${v}`, { path: `/variant-part?v=${v}`, crop: '[data-part]', answers: showAnswers }])
]);

const pageStates = Object.fromEntries(
	variants.flatMap((v) => {
		const state = { path: `/title/show/800004?variant=${v}`, answers: showAnswers };
		return [
			[`page-${v}`, { ...state, steps: (page) => openSeason(page, 2) }],
			[`watched-${v}`, { ...state, steps: (page) => openSeason(page, 0) }]
		];
	})
);

export default () => ({
	...partStates,
	...pageStates
});
