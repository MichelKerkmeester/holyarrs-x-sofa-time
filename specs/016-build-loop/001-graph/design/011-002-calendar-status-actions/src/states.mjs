// The states of the calendar status words and actions mockup.
// One crafted answer of made-up dates stands under every state, so the same
// title, episode and number read the same on every picture. The titles are the
// demo server's own; their picture files are read from its image server, whose
// address is taken from a real answer at run time, never written down here.
// The film Dune: Part Three and its poster come from the titles list of the
// demo build, read at run time as well.
import { readFileSync } from 'node:fs';

const TITLES_URL = new URL('../../../../../../../../runs/titles.json', import.meta.url);

function demoTitles() {
	try {
		return JSON.parse(readFileSync(TITLES_URL, 'utf8'));
	} catch {
		throw new Error('cannot read the titles list of the demo build; the movie row needs the poster of Dune: Part Three');
	}
}

// The image server of the demo, read once from a real calendar answer.
let basePromise = null;
function imageBase(run) {
	if (!basePromise) {
		basePromise = (async () => {
			const login = await fetch(`${run.url}/api/v1/auth/login`, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ name: run.user, password: run.password })
			});
			if (login.status >= 300) throw new Error(`demo sign-in failed: ${login.status}`);
			const cookie = login.headers.get('set-cookie')?.split(';')[0] ?? '';
			const r = await fetch(`${run.url}/api/v1/calendar?from=2026-12-01&to=2027-01-31`, { headers: { cookie } });
			const a = await r.json();
			const url = (a.dates ?? []).map((d) => d.backdrop || d.poster || d.banner).find(Boolean);
			if (!url) throw new Error('the demo calendar answer holds no picture address');
			return new URL(url).origin;
		})();
	}
	return basePromise;
}

// One set of made-up dates around the fixed clock, built on the demo titles.
// Every status of the spec appears once: have, missing (one episode and
// several of one day), problem, searching, not kept, getting with a
// percentage, upcoming, and a movie home release. The past holds one day, so
// the header and the day of the clock share the first screen.
function craftedDates(base, me, opts = {}) {
	if (opts.empty) return [];
	const img = (w, f) => `${base}/images/${w}/${f}`;
	const follower = { id: 1, name: me, me: true };
	const film = Object.values(demoTitles().movies).find((m) => m.name === 'Dune: Part Three');
	if (!film) throw new Error('the titles list holds no Dune: Part Three');
	const ep = (o) => ({ kind: 'episode', timed: true, following: true, followers: [follower], ...o });
	const dates = [
		// Yesterday: two past episodes of one show on one day, one row, and one past episode not in the Library.
		ep({ title_id: 19, name: 'Below Deck', year: 2013, date: '2026-12-27T01:00:00Z', item_id: 401, season: 13, episode: 10, tmdb: '870002', air_day: '2026-12-27', runtime: 60, network: 'Bravo', season_total: 16, season_last: 18, state: 'wanted', keep_up_to_date: true, backdrop: img('w1280', 's2900-b0.jpg'), poster: img('w500', 's2900-p.jpg') }),
		ep({ title_id: 19, name: 'Below Deck', year: 2013, date: '2026-12-27T01:00:00Z', item_id: 402, season: 13, episode: 11, tmdb: '870002', air_day: '2026-12-27', runtime: 60, network: 'Bravo', season_total: 16, season_last: 18, state: 'wanted', keep_up_to_date: true, backdrop: img('w1280', 's2900-b0.jpg'), poster: img('w500', 's2900-p.jpg') }),
		ep({ title_id: 12, name: 'Only Murders in the Building', year: 2021, date: '2026-12-27T01:00:00Z', item_id: 103, season: 6, episode: 5, tmdb: '800004', air_day: '2026-12-27', runtime: 38, network: 'Hulu', season_total: 10, season_last: 10, state: 'wanted', keep_up_to_date: true, backdrop: img('w1280', 's48830-b0.jpg'), poster: img('w500', 's48830-p.jpg') }),
		// The day of the clock: an episode of a show that is not kept up to date.
		ep({ title_id: 19, name: 'Below Deck', year: 2013, date: '2026-12-28T01:00:00Z', item_id: 403, season: 13, episode: 12, episode_name: 'Baddies on Deck', tmdb: '870002', air_day: '2026-12-28', runtime: 60, network: 'Bravo', season_total: 16, season_last: 18, state: 'wanted', keep_up_to_date: false, backdrop: img('w1280', 's2900-b0.jpg'), poster: img('w500', 's2900-p.jpg') }),
		// Coming dates: one downloads by itself, one is only searching so far.
		ep({ title_id: 12, name: 'Only Murders in the Building', year: 2021, date: '2026-12-29T01:00:00Z', item_id: 104, season: 6, episode: 6, episode_name: 'London Bridges', tmdb: '800004', air_day: '2026-12-29', runtime: 38, network: 'Hulu', season_total: 10, season_last: 10, state: 'not_out_yet', keep_up_to_date: true, backdrop: img('w1280', 's48830-b0.jpg'), poster: img('w500', 's48830-p.jpg') }),
		ep({ title_id: 13, name: 'P-Valley', year: 2020, date: '2026-12-29T01:00:00Z', item_id: 131, season: 3, episode: 5, tmdb: '800005', air_day: '2026-12-29', runtime: 60, network: 'STARZ', season_total: 9, season_last: 9, state: 'searching', keep_up_to_date: true, backdrop: img('w1280', 's19678-b0.jpg'), poster: img('w500', 's19678-p.jpg') }),
		// A date whose download runs now, with its percentage, and one whose search failed.
		ep({ title_id: 20, name: 'Expedition Unknown', year: 2015, date: '2026-12-30T01:00:00Z', item_id: 569, season: 18, episode: 1, episode_name: 'Biggest American Treasure Hunt', tmdb: '870003', air_day: '2026-12-30', runtime: 42, network: 'Discovery', season_total: 6, season_last: 6, state: 'downloading', keep_up_to_date: true, backdrop: img('w1280', 's612-b0.jpg'), poster: img('w500', 's612-p.jpg') }),
		ep({ title_id: 18, name: "It's Florida, Man", year: 2024, date: '2026-12-30T01:00:00Z', item_id: 176, season: 3, episode: 4, tmdb: '870001', air_day: '2026-12-30', runtime: 30, network: 'HBO', season_total: 6, season_last: 6, state: 'failed', keep_up_to_date: true, backdrop: img('w1280', 's80035-b0.jpg'), poster: img('w500', 's80035-p.jpg') }),
		// An episode already in the Library before its day.
		ep({ title_id: 21, name: 'Home Town', year: 2017, date: '2026-12-31T01:00:00Z', item_id: 719, season: 11, episode: 1, episode_name: 'House Full of Memories', tmdb: '870004', air_day: '2026-12-31', runtime: 60, network: 'HGTV', season_total: 5, season_last: 5, season_have: 1, state: 'in_library', keep_up_to_date: true, backdrop: img('w1280', 's12135-b0.jpg'), poster: img('w500', 's12135-p.jpg') }),
		// Two coming dates on one day.
		ep({ title_id: 18, name: "It's Florida, Man", year: 2024, date: '2027-01-01T01:00:00Z', item_id: 177, season: 3, episode: 5, episode_name: 'Jet Ski', tmdb: '870001', air_day: '2027-01-01', runtime: 30, network: 'HBO', season_total: 6, season_last: 6, state: 'not_out_yet', keep_up_to_date: true, backdrop: img('w1280', 's80035-b0.jpg'), poster: img('w500', 's80035-p.jpg') }),
		ep({ title_id: 13, name: 'P-Valley', year: 2020, date: '2027-01-01T01:00:00Z', item_id: 132, season: 3, episode: 6, episode_name: 'Nine Nights', tmdb: '800005', air_day: '2027-01-01', runtime: 60, network: 'STARZ', season_total: 9, season_last: 9, state: 'not_out_yet', keep_up_to_date: true, backdrop: img('w1280', 's19678-b0.jpg'), poster: img('w500', 's19678-p.jpg') }),
		ep({ title_id: 21, name: 'Home Town', year: 2017, date: '2027-01-03T01:00:00Z', item_id: 720, season: 11, episode: 2, episode_name: 'The Blueberry Farm', tmdb: '870004', air_day: '2027-01-03', runtime: 60, network: 'HGTV', season_total: 5, season_last: 5, season_have: 1, state: 'not_out_yet', keep_up_to_date: true, backdrop: img('w1280', 's12135-b0.jpg'), poster: img('w500', 's12135-p.jpg') }),
		// A movie home release.
		{ title_id: 900026, name: film.name, year: film.year, kind: 'digital', date: '2027-01-05T00:00:00Z', digital_date: '2027-01-05', tmdb: String(film.id), genres: film.genres, state: 'not_out_yet', keep_up_to_date: true, following: true, followers: [follower], backdrop: img('w1280', film.backdrop), poster: img('w500', film.poster) }
	];
	// A Kid account is sent only the dates its rating allows.
	return opts.kid ? dates.filter((d) => d.name !== 'P-Valley') : dates;
}

// The calendar answer of a state: the crafted dates under the demo's own counts.
function calendarAnswer(run, me, opts = {}) {
	return async () => {
		const base = await imageBase(run);
		return { dates: craftedDates(base, me, opts), from: '2026-12-01', to: '2027-02-28', my_follows: 23, people: 2, library_empty: false };
	};
}

// The running download of the getting date, so its row reads the percentage.
const downloadsAnswer = (withRow) => ({
	'GET /api/v1/downloads/view': {
		downloads: withRow
			? [{ id: 1, title_id: 20, name: 'Expedition Unknown', title: 'Expedition Unknown', state: 'downloading', active: true, progress: 0.42, episodes: [{ slot_id: 569, season: 18, episode: 1, label: 'S18E1', state: 'downloading' }] }]
			: []
	}
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default (run) => {
	// Every state answers the account's view write, so no write reaches the demo server.
	const base = { 'PUT /api/v1/my/views': {} };
	const owner = { ...base, ...downloadsAnswer(true), 'GET /api/v1/calendar': calendarAnswer(run, 'demo.owner') };
	const memberMe = async ({ real }) => ({ ...(await real()), role: 'member', perms: ['ask'], max_rating: '', name: 'demo.member' });
	const kidMe = async ({ real }) => ({ ...(await real()), role: 'member', perms: [], max_rating: 'TV-14', name: 'demo.member' });
	// The first screen holds the header and the day of the clock; the page opens scrolled to that day.
	const toTop = async (page) => {
		await page.evaluate(() => window.scrollTo(0, 0));
	};
	// The row of the clock day, and the Download button on it, for the states that press them.
	const todayRow = (page) => page.locator('[data-testid="cal-item"].today').first();
	const pressDownload = async (page) => {
		await todayRow(page).locator('[data-testid="cal-download"]').first().click();
	};

	return {
		// Filled List: every status in words, with Keep and Download on the rows that allow them.
		list: { path: '/calendar?view=list', answers: owner, steps: toTop },
		// Filled Cards: the same dates as day columns with poster tiles. Both widths
		// scroll to the line that starts at the clock day, so its columns stand side
		// by side in the picture, clear of the bar that appears on scrolling and of
		// the phone tab bar. Two passes: the lazy tiles above the clock day change
		// the page height once they draw, and the second pass lands the framing
		// where it stays.
		cards: {
			path: '/calendar?view=cards',
			answers: owner,
			steps: async (page, view) => {
				const offset = view.phone ? 130 : 60;
				for (let i = 0; i < 2; i++) {
					await page.evaluate((off) => {
						const el = document.querySelector('section.today');
						if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - off);
					}, offset);
					await page.waitForTimeout(700);
				}
			}
		},
		// A member without Manage library sees the words and no button.
		member: {
			path: '/calendar?view=list',
			answers: { ...base, ...downloadsAnswer(false), 'GET /api/v1/auth/me': memberMe, 'GET /api/v1/calendar': calendarAnswer(run, 'demo.member') },
			steps: toTop
		},
		// A Kid account sees the words, no button, and only the dates its rating allows.
		kid: {
			path: '/calendar?view=list',
			answers: { ...base, ...downloadsAnswer(false), 'GET /api/v1/auth/me': kidMe, 'GET /api/v1/calendar': calendarAnswer(run, 'demo.member', { kid: true }) },
			steps: toTop
		},
		// The loading marks while the dates are still on their way.
		loading: {
			path: '/calendar?view=list',
			loading: true,
			answers: {
				...base,
				'GET /api/v1/calendar': async () => {
					await sleep(8000);
					return calendarAnswer(run, 'demo.owner')();
				}
			}
		},
		// No date in the years in view.
		empty: { path: '/calendar?view=list', answers: { ...base, 'GET /api/v1/calendar': calendarAnswer(run, 'demo.owner', { empty: true }) } },
		// The dates could not be read.
		error: { path: '/calendar?view=list', answers: { ...base, 'GET /api/v1/calendar': { status: 500, json: { error: 'The calendar could not be read' } } } },
		// The details sheet of the clock day's row, standing on the List behind it.
		sheet: {
			path: '/calendar?view=list',
			answers: owner,
			steps: async (page) => {
				// A press on the left of the row, clear of the status and its buttons.
				await todayRow(page).locator('.hit').first().click({ position: { x: 100, y: 40 } });
			}
		},
		// Download pressed: the search starts and a notice says so.
		downloaded: {
			path: '/calendar?view=list',
			answers: { ...owner, 'POST /api/v1/titles/19/search': { job_ids: [101] } },
			notices: true,
			steps: pressDownload
		},
		// Download pressed and still running: the button spins and both buttons wait.
		busy: {
			path: '/calendar?view=list',
			answers: {
				...owner,
				'POST /api/v1/titles/19/search': async () => {
					await sleep(6000);
					return { job_ids: [101] };
				}
			},
			steps: pressDownload
		},
		// Download refused: the row stays as it was and a notice carries the server's words.
		failed: {
			path: '/calendar?view=list',
			answers: { ...owner, 'POST /api/v1/titles/19/search': { status: 409, json: { error: 'A search for this episode is already running' } } },
			notices: true,
			steps: pressDownload
		}
	};
};
