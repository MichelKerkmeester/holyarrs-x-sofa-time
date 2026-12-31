// The states of the five forms of the sheet that adds a movie: each form alone in
// its box (part-*), and the real title page with that form's sheet open (page-*).
// One made-up dataset (data.mjs) feeds the page states, so the same title, date and
// numbers read the same everywhere. The part page reads its names, posters, Pick
// rules and folders from the demo server's own answers, with the folder paths made
// up so no machine path reaches a picture.
import {
	movieMetadataAnswer,
	movieLookupAnswer,
	movieExtrasAnswer,
	foldersAnswer,
	postTitlesAnswer,
	createdTitleAnswer,
	putCreatedAnswer,
	deleteCreatedAnswer,
	deleteFollowAnswer
} from './data.mjs';

export default () => {
	// The part page fetches the two films, the Pick rules and the folders. Only the
	// folders need an answer of their own: their real paths are machine paths.
	const partAnswers = {
		'GET /api/v1/library-folders': foldersAnswer
	};

	// The answers the one-tap add needs on top of the movie page: the create, the
	// read of the created title and the writes the sheet can make.
	const pageAnswers = {
		'GET /api/v1/metadata/movie/900026': movieMetadataAnswer,
		'GET /api/v1/titles/lookup': movieLookupAnswer,
		'GET /api/v1/extras/movie/900026': movieExtrasAnswer,
		'GET /api/v1/library-folders': foldersAnswer,
		'POST /api/v1/titles': postTitlesAnswer,
		'GET /api/v1/titles/30': createdTitleAnswer,
		'PUT /api/v1/titles/30': putCreatedAnswer,
		'POST /api/v1/titles/30/delete': deleteCreatedAnswer,
		'DELETE /api/v1/titles/30/follow': deleteFollowAnswer
	};

	const states = {};
	// The part box draws the loading state among its states, so the still check skips
	// the loading marks.
	for (const v of ['now', 'A', 'B', 'C', 'D', 'E']) {
		states[`part-${v}`] = { path: `/variant-part?v=${v}`, crop: '[data-part]', loading: true, answers: partAnswers };
	}
	for (const v of ['A', 'B', 'C', 'D', 'E']) {
		states[`page-${v}`] = {
			path: `/title/movie/900026?variant=${v}`,
			answers: pageAnswers,
			steps: async (page) => {
				// One tap on Download adds the film at once and opens the sheet with
				// Quality, Start looking and Undo. The phone bar carries its own test
				// id, so the click takes whichever button the view shows.
				await page
					.locator('[data-testid="hero-download"]:visible, [data-testid="hero-download-phone"]:visible')
					.first()
					.click();
				const dialog = page.getByRole('dialog');
				await dialog.waitFor({ state: 'visible' });
				// Every form draws the line that says the film is in as a status.
				await dialog.locator('[role="status"]').first().waitFor({ state: 'visible' });
				// Park the pointer off the sheet so no hover fill shows in the picture.
				await page.mouse.move(4, 4);
			}
		};
	}
	return states;
};
