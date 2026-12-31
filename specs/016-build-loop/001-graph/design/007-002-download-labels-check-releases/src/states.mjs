// The states of the title page buttons, part 1: the Download labels, the
// visible Check releases pill, the facts line and the score tiles.
// One made-up dataset (data.mjs) feeds every picture, so the same title,
// season and number read the same everywhere.
import {
	showTitleAnswer,
	showMetadataAnswer,
	showExtrasAnswer,
	showReviewsAnswer,
	movieMetadataAnswer,
	movieLookupAnswer,
	movieExtrasAnswer,
	releasedExtrasAnswer,
	releasedMetadataAnswer,
	memberMeAnswer,
	foldersAnswer
} from './data.mjs';

// The owned show, as the owner who manages the Library sees it.
const showAnswers = {
	'GET /api/v1/titles/12': showTitleAnswer,
	'GET /api/v1/metadata/show/800004': showMetadataAnswer,
	'GET /api/v1/extras/show/800004': showExtrasAnswer,
	'GET /api/v1/metadata/show/800004/reviews': showReviewsAnswer,
	'GET /api/v1/library-folders': foldersAnswer
};

// The movie not out yet, as the owner sees it.
const movieAnswers = {
	'GET /api/v1/metadata/movie/900026': movieMetadataAnswer,
	'GET /api/v1/titles/lookup': movieLookupAnswer,
	'GET /api/v1/extras/movie/900026': movieExtrasAnswer,
	'GET /api/v1/library-folders': foldersAnswer
};

// Scroll so the facts line sits mid-frame: the action row of the hero stays
// above it and the story and score tiles below it, all in one picture.
async function frameFacts(page, view) {
	await page.evaluate((offset) => {
		const el = document.querySelector('[data-testid="title-facts-line"]');
		if (!el) return;
		const y = el.getBoundingClientRect().top + window.scrollY;
		window.scrollTo(0, Math.max(0, y - offset));
	}, view.phone ? 430 : 540);
}

export default () => ({
	// Download names the missing seasons 4 to 6 while season 3 downloads.
	show: {
		path: '/title/show/800004',
		answers: showAnswers,
		steps: frameFacts
	},
	// No digital or disc date yet: Download when released, with Check
	// releases beside Trailer. The reviews tile is dashed, there are none.
	movie: {
		path: '/title/movie/900026',
		answers: movieAnswers,
		steps: frameFacts
	},
	// The digital date is long past: Download.
	released: {
		path: '/title/movie/900011',
		answers: {
			'GET /api/v1/extras/movie/900011': releasedExtrasAnswer,
			'GET /api/v1/metadata/movie/900011': releasedMetadataAnswer,
			'GET /api/v1/library-folders': foldersAnswer
		},
		steps: frameFacts
	},
	// A member: Request in the first slot, no Download or Check releases.
	member: {
		path: '/title/movie/900026',
		answers: { 'GET /api/v1/auth/me': memberMeAnswer, ...movieAnswers },
		steps: frameFacts
	},
	// The More menu of the unowned movie: Check releases is not in it.
	// No scroll: the menu opens from the hero row at the top of the page.
	'movie-more': {
		path: '/title/movie/900026',
		answers: movieAnswers,
		steps: async (page) => {
			await page.getByRole('button', { name: 'More actions' }).first().click();
		}
	}
});
