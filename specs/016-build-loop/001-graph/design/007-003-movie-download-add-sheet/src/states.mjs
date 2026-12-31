// The states of the movie download button and the one-tap add sheet, on top
// of the part 1 states of phase 002. One made-up dataset (data.mjs) feeds
// every picture, so the same title, date and number read the same everywhere.
import {
	movieMetadataAnswer,
	movieLookupAnswer,
	movieExtrasAnswer,
	releasedExtrasAnswer,
	releasedMetadataAnswer,
	memberMeAnswer,
	foldersAnswer,
	duneTitleAnswer,
	duneExtrasAnswer,
	parasiteTitleAnswer,
	parasiteExtrasAnswer,
	spiritedTitleAnswer,
	spiritedExtrasAnswer,
	toy2TitleAnswer,
	toy2ExtrasAnswer,
	postTitlesAnswer,
	createdTitleAnswer,
	putCreatedAnswer,
	deleteCreatedAnswer,
	deleteFollowAnswer,
	postTitlesConflictAnswer,
	foldersGroupAnswer,
	kidMeAnswer,
	martyMetadataAnswer,
	martyLookupAnswer,
	martyExtrasAnswer
} from './data.mjs';

// The movie not out yet, as the owner sees it.
const movieAnswers = {
	'GET /api/v1/metadata/movie/900026': movieMetadataAnswer,
	'GET /api/v1/titles/lookup': movieLookupAnswer,
	'GET /api/v1/extras/movie/900026': movieExtrasAnswer,
	'GET /api/v1/library-folders': foldersAnswer
};

// The answers the one-tap add needs on top of the movie page: the create,
// the reads of the created title and the writes of the sheet.
const addSheetAnswers = {
	...movieAnswers,
	'POST /api/v1/titles': postTitlesAnswer,
	'GET /api/v1/titles/30': createdTitleAnswer,
	'PUT /api/v1/titles/30': putCreatedAnswer,
	'POST /api/v1/titles/30/delete': deleteCreatedAnswer,
	'DELETE /api/v1/titles/30/follow': deleteFollowAnswer
};

// Scroll so the new things sit in frame. On a phone the movie facts card
// stands above the buttons, so the card goes to the top and the buttons
// stay below it. Else the facts line sits mid-frame: the action row of the
// hero stays above it and the story and score tiles below it.
async function frameFacts(page, view) {
	await page.evaluate(
		({ offset, phone }) => {
			const facts = phone ? document.querySelector('[data-testid="movie-facts"]') : null;
			const el = facts ?? document.querySelector('[data-testid="title-facts-line"]');
			if (!el) return;
			const y = el.getBoundingClientRect().top + window.scrollY;
			window.scrollTo(0, Math.max(0, y - (facts ? 24 : offset)));
		},
		{ offset: view.phone ? 430 : 540, phone: view.phone }
	);
}

// Click the movie button and wait for the sheet the one-tap add opens.
async function openAddSheet(page) {
	await page.getByTestId('hero-download').click();
	await page.getByTestId('edit-quality').waitFor({ state: 'visible' });
}

// Click the movie button whose add answers 409, and wait for the full form.
async function openAddForm(page) {
	await page.getByTestId('hero-download').click();
	await page.locator('#folder').waitFor({ state: 'visible' });
}

export default () => ({
	// No digital or disc date yet: Download when released, the facts card
	// beside the page body on desktop and above the buttons on a phone.
	movie: {
		path: '/title/movie/900026',
		answers: movieAnswers,
		steps: frameFacts
	},
	// One tap on Download when released adds the movie at once and opens the
	// sheet with Quality, Start looking and Undo.
	'movie-add-sheet': {
		path: '/title/movie/900026',
		answers: addSheetAnswers,
		steps: openAddSheet
	},
	// The add answers 409 because a storage group leaves the folder open:
	// the full add form opens instead of the sheet.
	'movie-add-form': {
		path: '/title/movie/900026',
		answers: { ...movieAnswers, 'POST /api/v1/titles': postTitlesConflictAnswer, 'GET /api/v1/library-folders': foldersGroupAnswer },
		steps: openAddForm
	},
	// Owned, a download at 62 percent: the button fills with the progress.
	'movie-downloading': {
		path: '/title/movie/900012',
		answers: {
			'GET /api/v1/titles/9': parasiteTitleAnswer,
			'GET /api/v1/extras/movie/900012': parasiteExtrasAnswer,
			'GET /api/v1/library-folders': foldersAnswer
		},
		steps: frameFacts
	},
	// Owned, no file yet and a held release with a reason: Looking for a
	// release, with the reason as the hint under the label.
	'movie-looking': {
		path: '/title/movie/900015',
		answers: {
			'GET /api/v1/titles/10': spiritedTitleAnswer,
			'GET /api/v1/extras/movie/900015': spiritedExtrasAnswer,
			'GET /api/v1/library-folders': foldersAnswer
		},
		steps: frameFacts
	},
	// Owned, the file is on the server: On server, with Save to device beside
	// the label.
	'movie-on-server': {
		path: '/title/movie/900016',
		answers: {
			'GET /api/v1/titles/2': duneTitleAnswer,
			'GET /api/v1/extras/movie/900016': duneExtrasAnswer,
			'GET /api/v1/library-folders': foldersAnswer
		},
		steps: frameFacts
	},
	// The same owned movie as the made-up Kid: today's button, no Save to
	// device, no manager actions.
	'movie-kid': {
		path: '/title/movie/900016',
		answers: {
			'GET /api/v1/auth/me': kidMeAnswer,
			'GET /api/v1/titles/2': duneTitleAnswer,
			'GET /api/v1/extras/movie/900016': duneExtrasAnswer,
			'GET /api/v1/library-folders': foldersAnswer
		},
		steps: frameFacts
	},
	// Owned, the download failed: the button keeps the own state word.
	'movie-failed': {
		path: '/title/movie/900022',
		answers: {
			'GET /api/v1/titles/4': toy2TitleAnswer,
			'GET /api/v1/extras/movie/900022': toy2ExtrasAnswer,
			'GET /api/v1/library-folders': foldersAnswer
		},
		steps: frameFacts
	},
	// The digital date is long past: Download, and no facts card.
	released: {
		path: '/title/movie/900011',
		answers: {
			'GET /api/v1/extras/movie/900011': releasedExtrasAnswer,
			'GET /api/v1/metadata/movie/900011': releasedMetadataAnswer,
			'GET /api/v1/library-folders': foldersAnswer
		},
		steps: frameFacts
	},
	// A member on the movie not out yet: Request, no Download.
	member: {
		path: '/title/movie/900026',
		answers: { 'GET /api/v1/auth/me': memberMeAnswer, ...movieAnswers },
		steps: frameFacts
	},
	// Not out yet at all: Download when released and the facts card without
	// the In cinemas now card, because the cinema date is still ahead.
	'movie-not-out': {
		path: '/title/movie/900027',
		answers: {
			'GET /api/v1/metadata/movie/900027': martyMetadataAnswer,
			'GET /api/v1/titles/lookup': martyLookupAnswer,
			'GET /api/v1/extras/movie/900027': martyExtrasAnswer,
			'GET /api/v1/library-folders': foldersAnswer
		},
		steps: frameFacts
	}
});
