// The screens of phase 010, marks outside the Library. Andor (tmdb 800007)
// is not in the Library. The clock of the pictures stands at 28 December
// 2026, 12:00 UTC. The title page keeps its own Mark watched button, so
// this part draws only the list of seasons of a show.
import { outsideState, andorState } from './data.mjs';

// A fresh copy per answer, so a write in one picture never leaks into another.
const copy = (v) => JSON.parse(JSON.stringify(v));

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// Scrolls the season list under the hero into view.
async function toPart(page) {
	await page.locator('[data-testid="target-plays"]').evaluate((el) => el.scrollIntoView({ block: 'start' }));
	await page.mouse.wheel(0, -100);
}

const showMarks = { 'GET /api/v1/my/watched/show/800007': () => copy(andorState()) };

// The real metadata answer of a show with no seasons and no air days in it.
async function noSeasons({ real }) {
	const r = await real();
	if (!r) return r;
	const body = { ...r };
	delete body.seasons;
	delete body.dates;
	return { status: 200, json: body };
}

const states = {
	// A show outside the Library: the season list under the hero. Season 2 has
	// 4 of its 12 episodes watched, season 1 is fully watched.
	seasons: {
		path: '/title/show/800007',
		answers: showMarks,
		steps: toPart
	},
	// The tick of Season 2 opens the date sheet for the 8 unwatched aired
	// episodes. On release date shows their first air day, read from the
	// metadata answer, and Pick a date shows nothing until a day is chosen.
	'season-date': {
		path: '/title/show/800007',
		answers: showMarks,
		steps: async (page) => {
			await toPart(page);
			await page.locator('[data-testid="season-tick"][data-season="2"]').click();
		}
	},
	// The play state is still reading: skeleton rows.
	loading: {
		path: '/title/show/800007',
		answers: {
			'GET /api/v1/my/watched/show/800007': async () => {
				await sleep(10000);
				return copy(andorState());
			}
		},
		steps: toPart,
		loading: true
	},
	// The season 1 read failed: its row says so and offers Try again.
	failed: {
		path: '/title/show/800007',
		answers: { ...showMarks, 'GET /api/v1/metadata/show/800007/seasons/1': { status: 500, json: { error: 'season read failed' } } },
		steps: toPart
	},
	// The metadata server knows no seasons of this show.
	'no-seasons': {
		path: '/title/show/800007',
		answers: { 'GET /api/v1/my/watched/show/800007': () => copy(outsideState()), 'GET /api/v1/metadata/show/800007': noSeasons },
		steps: toPart
	},
	// A Kid cannot mark outside the Library: the read answers 404 and the part
	// draws nothing, where an adult sees the season list under the hero. The
	// picture stands on the show page, the page the part stands on.
	kid: {
		path: '/title/show/800007',
		answers: {
			'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), name: 'demo.member', role: 'member', perms: ['ask'], max_rating: 'PG' }),
			'GET /api/v1/my/watched/show/800007': { status: 404, json: { error: 'not found' } }
		},
		steps: async (page) => {
			await page.locator('[data-testid="title-side"]').evaluate((el) => el.scrollIntoView({ block: 'start' }));
			await page.mouse.wheel(0, -350);
		}
	}
};

// SHOOT_STATES lists the states one run of shoot.mjs takes, so the demo
// sign-in is not asked for every state at once. Empty takes them all.
const wanted = (typeof process !== 'undefined' ? process.env.SHOOT_STATES ?? '' : '').split(',').filter(Boolean);
export default wanted.length ? Object.fromEntries(wanted.map((k) => [k, states[k]])) : states;
