// The states of the title-actions variant mockup. The part states show one
// variant alone on the variant-part page. The page states show the variant in
// its real place on the title page of the owned show.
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

// Scroll so the action row sits well in view on the title page.
async function scrollToActions(page) {
	await page.evaluate(() => {
		const el = document.querySelector('[data-title-actions]');
		if (!el) return;
		const y = el.getBoundingClientRect().top + window.scrollY;
		window.scrollTo(0, Math.max(0, y - 120));
	});
}

const variants = ['A', 'B', 'C', 'D', 'E'];

const partStates = Object.fromEntries([
	['part-now', { path: '/variant-part?v=now', crop: '[data-part]' }],
	...variants.map((v) => [`part-${v}`, { path: `/variant-part?v=${v}`, crop: '[data-part]' }])
]);

const pageStates = Object.fromEntries(
	variants.map((v) => [
		`page-${v}`,
		{
			path: `/title/show/800004?variant=${v}`,
			answers: showAnswers,
			steps: (page, view) => scrollToActions(page)
		}
	])
);

export default () => ({
	...partStates,
	...pageStates
});
