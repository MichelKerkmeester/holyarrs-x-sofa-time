// The states of the title page buttons, part 2: the watched button with its
// date, the menu behind it, the date sheet, the remove question and the
// removed toast. The earlier phases stand in the same pictures: the download
// buttons (phases 002 and 003), the season cards (phase 004), the progress
// panel (phase 005) and the mark button with its sheet (phase 006).
// One made-up dataset (data.mjs) feeds every picture, so the same title,
// season, play and date read the same everywhere.
import {
	showTitleAnswer,
	showMetadataAnswer,
	showExtrasAnswer,
	showReviewsAnswer,
	showEpisodesAnswer,
	showWatchedAnswer,
	showWatchedFullAnswer,
	downloadsViewAnswer,
	foldersAnswer,
	movieMetadataAnswer,
	movieLookupAnswer,
	movieExtrasAnswer,
	movieWatchedAnswer,
	deletePlayAnswer
} from './data.mjs';

// The owned show, as the owner who manages the Library sees it.
const showAnswers = {
	'GET /api/v1/titles/12': showTitleAnswer,
	'GET /api/v1/metadata/show/800004': showMetadataAnswer,
	'GET /api/v1/extras/show/800004': showExtrasAnswer,
	'GET /api/v1/metadata/show/800004/reviews': showReviewsAnswer,
	'GET /api/v1/library-folders': foldersAnswer,
	'GET /api/v1/titles/12/episodes': showEpisodesAnswer,
	'GET /api/v1/downloads/view': downloadsViewAnswer
};

// The movie not out yet, as the owner sees it.
const movieAnswers = {
	'GET /api/v1/metadata/movie/900026': movieMetadataAnswer,
	'GET /api/v1/titles/lookup': movieLookupAnswer,
	'GET /api/v1/extras/movie/900026': movieExtrasAnswer,
	'GET /api/v1/library-folders': foldersAnswer
};

// The plays of the movie: one own play on 22 Dec 2026.
const movieWatched = {
	'GET /api/v1/my/watched/movie/900026': movieWatchedAnswer
};

// The plays of the show as the base dataset has them: all of season 1 and
// the first three episodes of season 2, so 13 of 55 aired episodes.
const showWatched = {
	'GET /api/v1/my/watched/show/800004': showWatchedAnswer
};

// The fully watched show: every aired episode has a play, the latest on
// 28 Dec 2026.
const showFull = {
	'GET /api/v1/my/watched/show/800004': showWatchedFullAnswer
};

// Scroll so the facts line sits mid-frame: the action row of the hero stays
// above it and the facts card beside it, all in one picture.
async function frameFacts(page, view) {
	await page.evaluate((offset) => {
		const el = document.querySelector('[data-testid="title-facts-line"]');
		if (!el) return;
		const y = el.getBoundingClientRect().top + window.scrollY;
		window.scrollTo(0, Math.max(0, y - offset));
	}, view.phone ? 430 : 540);
}

// Open the menu behind the green Watched button: the popover menu on
// desktop, the sheet on the phone.
async function openWatched(page, view) {
	await page.getByRole('button', { name: 'Watched', exact: true }).click();
}

// Open the menu and choose one of its rows. The desktop menu and the phone
// sheet carry the same rows under their own test ids.
async function openWatchedRow(page, view, desk, phone) {
	await openWatched(page, view);
	await page.getByTestId(view.phone ? phone : desk).click();
}

// Park the mouse in the corner: a click leaves it hovering whatever slid
// under it when a sheet grew, and a stray hover looks like a chosen day.
async function park(page) {
	await page.mouse.move(4, 4);
}

export default () => ({
	// The movie watched on 22 Dec 2026: the green Watched pill with the date
	// beside it, and the facts card with the Watched row filled. On the phone
	// the card stands in the hero, so the picture stays at the top; on desktop
	// it sits beside the page body, in the frameFacts scroll.
	movie: {
		path: '/title/movie/900026',
		answers: { ...movieAnswers, ...movieWatched },
		steps: (page, view) => (view.phone ? undefined : frameFacts(page, view))
	},
	// The menu behind the green button: Change date with the date, Watched
	// again, Remove from watched in red. A sheet on the phone.
	'movie-menu': {
		path: '/title/movie/900026',
		answers: { ...movieAnswers, ...movieWatched },
		steps: openWatched
	},
	// The show with 13 of 55 aired episodes watched: the progress panel on
	// the art and the Mark watched pill.
	show: {
		path: '/title/show/800004',
		answers: { ...showAnswers, ...showWatched }
	},
	// The fully watched show: the green button reads 28 Dec 2026 and the
	// menu head counts the 55 aired episodes.
	'show-menu': {
		path: '/title/show/800004',
		answers: { ...showAnswers, ...showFull },
		steps: openWatched
	},
	// Change date opens the date sheet with the month grid under Pick a date.
	'change-date': {
		path: '/title/movie/900026',
		answers: { ...movieAnswers, ...movieWatched },
		steps: async (page, view) => {
			await openWatchedRow(page, view, 'menu-change-date', 'watched-change-date');
			await page.locator('[data-testid="date-pick"]:visible').click();
			await park(page);
		}
	},
	// Remove from watched on a show asks first, with one clear main action.
	'remove-ask': {
		path: '/title/show/800004',
		answers: { ...showAnswers, ...showFull },
		steps: async (page, view) => {
			await openWatchedRow(page, view, 'menu-remove-watched', 'watched-remove');
			await park(page);
		}
	},
	// Remove from watched on a movie does not ask: the play goes, the button
	// turns back to Mark watched and one Undo toast offers the way back. On
	// desktop the frameFacts scroll keeps the facts card whole in the frame.
	removed: {
		path: '/title/movie/900026',
		answers: {
			...movieAnswers,
			...movieWatched,
			'DELETE /api/v1/my/plays/41': deletePlayAnswer
		},
		notices: true,
		steps: async (page, view) => {
			await openWatchedRow(page, view, 'menu-remove-watched', 'watched-remove');
			await park(page);
			if (!view.phone) await frameFacts(page, view);
		}
	}
});
