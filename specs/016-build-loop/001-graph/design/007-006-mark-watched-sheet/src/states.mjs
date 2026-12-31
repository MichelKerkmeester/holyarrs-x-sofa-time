// The states of the mark watched button, its sheet and the season entries, on
// top of the watched progress of phase 005. One made-up dataset (data.mjs)
// feeds every picture, so the same title, season, episode and number read the
// same everywhere.
import {
	showTitleAnswer,
	showMetadataAnswer,
	showExtrasAnswer,
	showReviewsAnswer,
	showEpisodesAnswer,
	showWatchedAnswer,
	downloadsViewAnswer,
	andorMetadataAnswer,
	andorReviewsAnswer,
	andorWatchedAnswer,
	movieMetadataAnswer,
	movieLookupAnswer,
	movieExtrasAnswer,
	duneWatchedAnswer,
	foldersAnswer,
	kidMeAnswer,
	postPlayAnswer,
	postPlayFailAnswer,
	deletePlayAnswer,
	SHOW,
	NOW
} from './data.mjs';

// The owned show, as the owner who manages the Library sees it.
const showAnswers = {
	'GET /api/v1/titles/12': showTitleAnswer,
	'GET /api/v1/metadata/show/800004': showMetadataAnswer,
	'GET /api/v1/extras/show/800004': showExtrasAnswer,
	'GET /api/v1/metadata/show/800004/reviews': showReviewsAnswer,
	'GET /api/v1/library-folders': foldersAnswer,
	'GET /api/v1/titles/12/episodes': showEpisodesAnswer,
	'GET /api/v1/my/watched/show/800004': showWatchedAnswer,
	'GET /api/v1/downloads/view': downloadsViewAnswer
};

// The unowned show, Andor, with nothing watched. The lookup and the extras
// pass through to the demo server, which holds the real title.
const andorAnswers = {
	'GET /api/v1/metadata/show/800007': andorMetadataAnswer,
	'GET /api/v1/metadata/show/800007/reviews': andorReviewsAnswer,
	'GET /api/v1/my/watched/show/800007': andorWatchedAnswer,
	'GET /api/v1/library-folders': foldersAnswer
};

// The movie not out on digital or disc yet, with nothing watched.
const movieAnswers = {
	'GET /api/v1/metadata/movie/900026': movieMetadataAnswer,
	'GET /api/v1/titles/lookup': movieLookupAnswer,
	'GET /api/v1/extras/movie/900026': movieExtrasAnswer,
	'GET /api/v1/library-folders': foldersAnswer,
	'GET /api/v1/my/watched/movie/900026': duneWatchedAnswer
};

// The mark watched button: the page's own button on a phone, the popover
// trigger on desktop, which carries the same words as its accessible name.
const markSel = (view) => (view.phone ? '[data-testid="mark-watched"]' : 'button[aria-label="Mark watched"]');

// Open the mark sheet of the show and wait for its choices.
async function openShowMark(page, view) {
	await page.click(markSel(view));
	await page.locator('[data-testid="choice-next"]').waitFor({ state: 'visible' });
}

// Open the mark sheet of the movie and wait for its when rows.
async function openMovieMark(page, view) {
	await page.click(markSel(view));
	await page.locator('[data-testid="when-now"]').waitFor({ state: 'visible' });
}

// Scroll one season card under the top of the frame.
async function scrollCard(page, name, offset) {
	await page.evaluate(
		({ name, offset }) => {
			const el = [...document.querySelectorAll('[data-testid="season-card"]')].find((c) => c.textContent.includes(name));
			if (!el) return;
			const y = el.getBoundingClientRect().top + window.scrollY;
			window.scrollTo(0, Math.max(0, y - offset));
		},
		{ name, offset }
	);
}

// Open one season card and frame it with its episode rows.
async function openSeason(page, view, name) {
	await page.locator('[data-testid="season-card"]', { hasText: name }).locator('button.head').click();
	await page.locator('[data-testid="episode"]').first().waitFor({ state: 'visible' });
	await scrollCard(page, name, view.phone ? 125 : 90);
}

// Park the pointer where nothing reacts. A click leaves the mouse over a row,
// and a scroll moves another row under it, whose hover ring would read as a
// watched tick in the picture.
async function parkMouse(page) {
	const spot = await page.evaluate(() => {
		const pts = [
			[innerWidth - 6, innerHeight - 6],
			[innerWidth - 6, 6],
			[6, innerHeight - 6],
			[innerWidth / 2, innerHeight - 6]
		];
		for (const [x, y] of pts) {
			const el = document.elementFromPoint(x, y);
			if (el && !el.closest('button, a, input, [role="menu"], [role="dialog"]')) return [x, y];
		}
		return [innerWidth - 6, innerHeight - 6];
	});
	await page.mouse.move(spot[0], spot[1]);
}

export default () => ({
	// The mark sheet of the show: the next episode preselected with its Next
	// up word, the season and the whole show with their aired counts, and the
	// three when rows. A sheet on a phone, a popover panel on desktop.
	'show-mark': {
		path: '/title/show/800004',
		answers: showAnswers,
		steps: (page, view) => openShowMark(page, view)
	},
	// After marking the next episode just now: the toast with Undo, the panel
	// read Watched 14 of 55 with Next S2 E5, and the button still Mark watched
	// because the show is only partly watched.
	'show-marked': {
		path: '/title/show/800004',
		answers: {
			...showAnswers,
			'POST /api/v1/my/plays': postPlayAnswer,
			'DELETE /api/v1/my/plays/8001': deletePlayAnswer
		},
		notices: true,
		steps: async (page, view) => {
			await openShowMark(page, view);
			await page.click('[data-testid="when-now"]');
			await page.locator('.toasts >> text=marked watched').waitFor({ state: 'visible' });
		}
	},
	// Season 2 open, the circle of episode 6 pressed: the question under the
	// row asks about the earlier episodes 4 and 5, with Only this one and
	// Mark 4, 5 and 6. The opened season also carries its Mark season watched
	// button above the rows.
	'show-ask': {
		path: '/title/show/800004',
		answers: showAnswers,
		steps: async (page, view) => {
			await openSeason(page, view, 'Season 2');
			await page.click('button[aria-label="Mark S2 E6 watched"]');
			await page.locator('[data-testid="ask-earlier"]').waitFor({ state: 'visible' });
			if (view.phone) {
				// Row 4 sits below the tabs bar, which stays on a phone.
				await page.evaluate(() => {
					const rows = [...document.querySelectorAll('[data-testid="episode"]')];
					const el = rows[3];
					if (!el) return;
					const y = el.getBoundingClientRect().top + window.scrollY;
					window.scrollTo(0, Math.max(0, y - 240));
				});
			} else {
				// The card head and its Mark season watched button sit under the
				// top bar, which a small scroll up brings back.
				await scrollCard(page, 'Season 2', 60);
			}
			await parkMouse(page);
		}
	},
	// The dots menu of a season card: Download season, Check releases and the
	// new Mark season watched, which opens the same sheet for that season.
	'show-dots': {
		path: '/title/show/800004',
		answers: showAnswers,
		steps: async (page, view) => {
			await scrollCard(page, 'Season 5', view.phone ? 130 : 120);
			await page.click('[data-testid="season-card"]:has-text("Season 5") button[aria-label="Actions for Season 5"]');
			await page.locator('[role="menu"] >> text=Mark season watched').waitFor({ state: 'visible' });
		}
	},
	// The mark sheet of the movie: When did you watch it, with Just now, On
	// release date with the cinema day and Pick a date.
	'movie-mark': {
		path: '/title/movie/900026',
		answers: movieAnswers,
		steps: (page, view) => openMovieMark(page, view)
	},
	// After marking the movie just now: the green Watched button with the date
	// beside it, the Watched row of the facts card and the toast with Undo.
	'movie-marked': {
		path: '/title/movie/900026',
		answers: {
			...movieAnswers,
			'POST /api/v1/my/plays': postPlayAnswer,
			'DELETE /api/v1/my/plays/8001': deletePlayAnswer
		},
		notices: true,
		steps: async (page, view) => {
			await openMovieMark(page, view);
			await page.click('[data-testid="when-now"]');
			await page.locator('.toasts >> text=Marked watched').waitFor({ state: 'visible' });
		}
	},
	// The unowned show: the Mark watched button in the hero row and the list
	// of seasons under the hero, each with its watched circle, and no second
	// Mark watched control.
	'show-unowned': {
		path: '/title/show/800007',
		answers: andorAnswers,
		steps: async (page, view) => {
			// Phone frames the button above the list. Desktop scrolls the whole
			// list into view under the hero row.
			await page.evaluate((phone) => {
				const el = document.querySelector(phone ? '[data-testid="mark-watched"]' : '[data-testid="target-plays"]');
				if (!el) return;
				const r = el.getBoundingClientRect();
				const y = phone ? r.top + window.scrollY - 80 : r.bottom + window.scrollY - innerHeight + 24;
				window.scrollTo(0, Math.max(0, y));
			}, view.phone);
		}
	},
	// The same unowned show as a Kid: no Mark watched button, no season list,
	// because the play read answers 404 for a Kid outside the Library.
	'show-unowned-kid': {
		path: '/title/show/800007',
		answers: {
			...andorAnswers,
			'GET /api/v1/auth/me': kidMeAnswer,
			'GET /api/v1/my/watched/show/800007': { status: 404, json: { message: 'Not found' } }
		}
	},
	// The opened season's Mark season watched button opens the sheet at the
	// when rows for that season. On release date sends one request per air day,
	// so the saving line reads Saving 1 of 7 while the second request runs. The
	// route stands here in the steps: the answers object is shared by the four
	// pictures and cannot count the calls of one picture apart from another.
	'show-saving': {
		path: '/title/show/800004',
		answers: showAnswers,
		steps: async (page, view) => {
			let calls = 0;
			await page.route('**/api/v1/my/plays', async (route) => {
				calls += 1;
				try {
					if (calls > 1) await new Promise((r) => setTimeout(r, 30_000));
					const b = route.request().postDataJSON();
					const n = b?.episodes?.length ?? 1;
					const ids = Array.from({ length: n }, (_, i) => 8001 + i);
					await route.fulfill({
						status: 201,
						json: { ids, title_id: b?.tmdb_id === SHOW.tmdb ? SHOW.id : 0, watched_at: b?.watched_at ?? NOW }
					});
				} catch {
					// The picture closed while this request still ran.
				}
			});
			await openSeason(page, view, 'Season 2');
			const word = view.phone ? 'Mark watched' : 'Mark season watched';
			await page.locator(`[data-testid="season-card"]:has-text("Season 2") >> button:has-text("${word}")`).first().click();
			await page.locator('[data-testid="when-now"]').waitFor({ state: 'visible' });
			await page.click('[data-testid="when-release"]');
			await page.locator('text=Saving').waitFor({ state: 'visible' });
		}
	},
	// A failed save: the toast reads Could not save. Try again. and the sheet
	// stays open with nothing written.
	'show-failed': {
		path: '/title/show/800004',
		answers: { ...showAnswers, 'POST /api/v1/my/plays': postPlayFailAnswer() },
		notices: true,
		steps: async (page, view) => {
			await openShowMark(page, view);
			await page.click('[data-testid="when-now"]');
			await page.locator('.toasts >> text=Could not save').waitFor({ state: 'visible' });
		}
	}
});
