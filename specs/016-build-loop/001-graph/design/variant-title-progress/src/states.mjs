// The five forms of the title progress panel and the present one. The part
// states draw one form alone in its box; the page states put each form in its
// real place on the demo show, scrolled so the panel is well in view.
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

// The demo show with its made-up season facts, watched plays and downloads,
// the same dataset the present mockup pictures read.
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

// The part page reads the show's art for the block that shows the real place.
const partAnswers = {
	'GET /api/v1/metadata/show/800004': showMetadataAnswer
};

// Scroll until the panel sits well in view, under the title on a phone and
// at the top of the hero on desktop.
async function scrollToProgress(page, view) {
	await page.evaluate((offset) => {
		const els = [...document.querySelectorAll('[data-testid="title-progress"]')].filter((e) => e.getClientRects().length > 0);
		const el = els[0];
		if (!el) return;
		const y = el.getBoundingClientRect().top + window.scrollY;
		window.scrollTo(0, Math.max(0, y - offset));
	}, view.phone ? 220 : 140);
}

const part = (v) => ({
	path: `/variant-part?v=${v}`,
	answers: partAnswers,
	crop: '[data-part]',
	// The loading block of the page draws the app's skeleton marks.
	loading: true
});

const pageState = (v) => ({
	path: `/title/show/800004?variant=${v}`,
	answers: { ...showAnswers, ...showWatched, ...marksRead },
	steps: (page, view) => scrollToProgress(page, view)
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
	'page-E': pageState('E')
});
