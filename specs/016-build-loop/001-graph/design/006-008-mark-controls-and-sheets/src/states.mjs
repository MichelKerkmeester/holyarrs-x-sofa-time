// The screens of phase 008, the mark controls and sheets on a Library show.
// Only Murders in the Building (tmdb 800004) is in the Library. Season 6 has
// episodes 1 and 2 watched, season 5 is fully watched, season 4 has no marks.
// The clock of the pictures stands at 28 December 2026, 12:00 UTC.
import { NOW, omitbState } from './data.mjs';

// A fresh copy per answer, so a write in one picture never leaks into another.
const copy = (v) => JSON.parse(JSON.stringify(v));

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// Scrolls the seasons into view so the ticks stand in the picture.
async function toSeasons(page) {
	await page.locator('[data-testid="season-row"]').evaluate((el) => el.scrollIntoView({ block: 'start' }));
	await page.mouse.wheel(0, -120);
}

const watched = { 'GET /api/v1/my/watched/show/800004': () => copy(omitbState()) };

// Opens the date sheet of season 6 from its season tick.
async function openSeasonSheet(page) {
	await toSeasons(page);
	await page.locator('[data-testid="season-tick"][data-season="6"]').click();
}

// Picks a season pill and frames the seasons again.
async function pickSeason(page, name) {
	await page.getByRole('button', { name }).click();
	await toSeasons(page);
}

const states = {
	// The season tick in the some state: two of the five aired episodes watched.
	filled: {
		path: '/title/show/800004',
		answers: watched,
		steps: async (page, view) => {
			await toSeasons(page);
			if (view.phone) {
				await page.locator('[data-testid="play-tick"][data-season="6"][data-episode="3"]').evaluate((el) => el.scrollIntoView({ inline: 'nearest', block: 'nearest' }));
			}
		}
	},
	// A season with no marks: the tick is a quiet ring, every episode tick too.
	none: {
		path: '/title/show/800004',
		answers: watched,
		steps: (page) => pickSeason(page, 'Season 4')
	},
	// A fully watched season: the tick is a green fill, every episode tick too.
	all: {
		path: '/title/show/800004',
		answers: watched,
		steps: (page) => pickSeason(page, 'Season 5')
	},
	// A press on the tick of episode 5 asks about the earlier unwatched ones.
	question: {
		path: '/title/show/800004',
		answers: watched,
		steps: async (page) => {
			await toSeasons(page);
			const tick = page.locator('[data-testid="play-tick"][data-season="6"][data-episode="5"]');
			await tick.evaluate((el) => el.scrollIntoView({ inline: 'nearest', block: 'nearest' }));
			await tick.click();
		}
	},
	// The season tick opens the date sheet. Pick a date shows the month grid.
	date: {
		path: '/title/show/800004',
		answers: watched,
		steps: async (page) => {
			await openSeasonSheet(page);
			await page.locator('[data-choice="earlier"]').click();
			await page.locator('[data-day="2026-12-22"]').click();
		}
	},
	// The month heading opens the year list.
	picker: {
		path: '/title/show/800004',
		answers: watched,
		steps: async (page) => {
			await openSeasonSheet(page);
			await page.locator('[data-choice="earlier"]').click();
			await page.locator('[data-testid="month-heading"]').click();
		}
	},
	// A year opens the month list of that year.
	months: {
		path: '/title/show/800004',
		answers: watched,
		steps: async (page) => {
			await openSeasonSheet(page);
			await page.locator('[data-choice="earlier"]').click();
			await page.locator('[data-testid="month-heading"]').click();
			await page.locator('[data-year="2026"]').click();
		}
	},
	// A press on the tick of a fully watched season offers a rewatch and removal.
	rewatch: {
		path: '/title/show/800004',
		answers: watched,
		steps: async (page) => {
			await pickSeason(page, 'Season 5');
			await page.locator('[data-testid="season-tick"][data-season="5"]').click();
		}
	},
	// Remove marks asks first, with the number of plays it takes away.
	remove: {
		path: '/title/show/800004',
		answers: watched,
		steps: async (page) => {
			await pickSeason(page, 'Season 5');
			await page.locator('[data-testid="season-tick"][data-season="5"]').click();
			await page.locator('[data-testid="menu-remove"]').click();
		}
	},
	// Save date with Just now marks the season and shows one Undo.
	marked: {
		path: '/title/show/800004',
		answers: {
			...watched,
			'POST /api/v1/my/plays': { status: 201, json: { ids: [111, 112, 113], title_id: 12, watched_at: NOW } }
		},
		steps: async (page) => {
			await openSeasonSheet(page);
			await page.getByRole('button', { name: 'Save date' }).click();
		},
		notices: true
	},
	// Save date is pressed and the write is still on its way. The answer comes
	// late, so the picture holds the button with its spinner and no toast yet.
	saving: {
		path: '/title/show/800004',
		answers: {
			...watched,
			'POST /api/v1/my/plays': async () => {
				await sleep(10000);
				return { status: 201, json: { ids: [111, 112, 113], title_id: 12, watched_at: NOW } };
			}
		},
		steps: async (page) => {
			await openSeasonSheet(page);
			await page.getByRole('button', { name: 'Save date' }).click();
		}
	},
	// A failed save keeps the sheet open with the choice and says so.
	failed: {
		path: '/title/show/800004',
		answers: {
			...watched,
			'POST /api/v1/my/plays': { status: 500, json: { error: 'save failed' } }
		},
		steps: async (page) => {
			await openSeasonSheet(page);
			await page.getByRole('button', { name: 'Save date' }).click();
		},
		notices: true
	}
};

// SHOOT_STATES lists the states one run of shoot.mjs takes, so the demo
// sign-in is not asked for every state at once. Empty takes them all.
const wanted = (typeof process !== 'undefined' ? process.env.SHOOT_STATES ?? '' : '').split(',').filter(Boolean);
export default wanted.length ? Object.fromEntries(wanted.map((k) => [k, states[k]])) : states;
