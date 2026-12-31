// States of the score tile and the rating sheet on the title page.
// The rating routes do not exist on the demo server yet, so every answer here is made up.
// One data set for the feature: demo.owner scored Blade Runner 2049 (movie 900011) 8 with a note,
// Severance (show 800001) season 1 an 8 with a note, and Dune (movie 900016) a 9 with a long note.
const BR = '900011'; // Blade Runner 2049, TMDB score 7.6
const SEV = '800001'; // Severance, TMDB score 8.4
const DUNE = '900016'; // Dune, in the Library as title 2
const HOSTILES = '900013'; // Hostiles, no TMDB score

const row = (kind, tmdb, season, score, note, at) => ({
	kind,
	tmdb_id: tmdb,
	season,
	score,
	note,
	created_at: at,
	updated_at: at
});

const brRow = row('movie', BR, 0, 8, 'The long takes stay with you.', '2026-12-20T20:10:00Z');
const sevRow = row('show', SEV, 1, 8, 'Cold and clever.', '2026-12-21T21:00:00Z');
const duneNote =
	'The desert scenes are huge and quiet. I watched it twice in one week and still found new details in the sound. The middle slows down a little, but the last half hour is worth everything before it.';
const duneRow = row('movie', DUNE, 0, 9, duneNote, '2026-12-22T19:30:00Z');

const get = (kind, tmdb, rows) => ({ [`GET /api/v1/my/ratings/${kind}/${tmdb}`]: { ratings: rows } });

const openSheet = async (page) => {
	await page.getByTestId('your-score').first().click();
};

// Picks a score and saves inside the open sheet.
const pickAndSave = async (page, n) => {
	const dialog = page.getByRole('dialog');
	await dialog.getByRole('button', { name: String(n), exact: true }).click();
	await dialog.getByRole('button', { name: 'Save score' }).click();
};

export default (run) => ({
	// The movie page with no own score yet: the Rate tile first in the score row.
	'tile-empty': {
		path: `/title/movie/${BR}`,
		answers: { ...get('movie', BR, []) }
	},
	// The same page with a saved score: the tile shows 8 and You, first in the row and in the About card.
	'tile-filled': {
		path: `/title/movie/${BR}`,
		answers: { ...get('movie', BR, [brRow]) }
	},
	// The show page with a saved season row: the tile shows that row's score.
	// The tabs push the score row below the desktop fold, so the shot scrolls it into view.
	'show-filled': {
		path: `/title/show/${SEV}`,
		answers: { ...get('show', SEV, [sevRow]) },
		steps: async (page, view) => {
			if (!view.phone) {
				await page.evaluate(() => document.querySelector('.score-row')?.scrollIntoView({ block: 'center' }));
			}
		}
	},
	// The sheet on the movie page, nothing picked yet: Save score waits.
	'sheet-empty': {
		path: `/title/movie/${BR}`,
		answers: { ...get('movie', BR, []) },
		steps: openSheet
	},
	// The sheet on the show page, opened on the saved season row: score, word, note, the Score for choice and Delete score.
	'sheet-filled': {
		path: `/title/show/${SEV}`,
		answers: { ...get('show', SEV, [sevRow]) },
		steps: openSheet
	},
	// After a save: the toast with Undo and the tile now filled.
	'toast-saved': {
		path: `/title/movie/${BR}`,
		answers: {
			...get('movie', BR, []),
			[`PUT /api/v1/my/ratings/movie/${BR}`]: { rating: row('movie', BR, 0, 8, '', '2026-12-28T12:00:00Z') }
		},
		notices: true,
		steps: async (page) => {
			await openSheet(page);
			await pickAndSave(page, 8);
		}
	},
	// After a delete: the toast with Undo and the tile back to Rate.
	'toast-deleted': {
		path: `/title/movie/${BR}`,
		answers: {
			...get('movie', BR, [brRow]),
			[`DELETE /api/v1/my/ratings/movie/${BR}?season=0`]: { deleted: true }
		},
		notices: true,
		steps: async (page) => {
			await openSheet(page);
			await page.getByRole('dialog').getByRole('button', { name: 'Delete score' }).click();
		}
	},
	// A save that fails: the sheet stays open with the error.
	'save-failed': {
		path: `/title/movie/${BR}`,
		answers: {
			...get('movie', BR, []),
			[`PUT /api/v1/my/ratings/movie/${BR}`]: { status: 500, json: { error: 'The server is busy.' } }
		},
		steps: async (page) => {
			await openSheet(page);
			await pickAndSave(page, 8);
		}
	},
	// A title with no other score: the Rate tile still stands first and the About card still renders.
	'no-other-score': {
		path: `/title/movie/${HOSTILES}`,
		answers: { ...get('movie', HOSTILES, []) }
	},
	// The Library page of Dune with a saved score, through the library route. Scrolled so the score row stands in view.
	'library-filled': {
		path: new URL(run.samples['/library/[id]']).pathname,
		answers: { ...get('movie', DUNE, [duneRow]) },
		steps: async (page, view) => {
			await page.mouse.wheel(0, view.phone ? 520 : 330);
		}
	},
	// The About band of the movie page: the Ratings card carries the own row first, then TMDB.
	'about-filled': {
		path: `/title/movie/${BR}`,
		answers: { ...get('movie', BR, [brRow]) },
		steps: async (page) => {
			await page.evaluate(() => document.querySelector('[data-testid="title-ledger"]')?.scrollIntoView());
			await page.mouse.wheel(0, -120);
		}
	},
	// The sheet while the row read is still out: placeholder shapes, no form and no Save score yet.
	'sheet-loading': {
		path: `/title/movie/${BR}`,
		loading: true,
		answers: {
			[`GET /api/v1/my/ratings/movie/${BR}`]: async () => {
				await new Promise(() => {});
				return {};
			}
		},
		steps: openSheet
	},
	// The read fails, as offline: the sheet says so and offers Try again instead of the form.
	'offline': {
		path: `/title/movie/${BR}`,
		answers: {
			[`GET /api/v1/my/ratings/movie/${BR}`]: { status: 503, json: {} }
		},
		steps: openSheet
	},
	// A saved long note: the field holds it and scrolls, the sheet stays the same size.
	'long-note': {
		path: `/title/movie/${DUNE}`,
		answers: { ...get('movie', DUNE, [duneRow]) },
		steps: openSheet
	}
});
