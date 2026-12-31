// The states of the month view and count mockup: the month grid with its
// agenda and count card, the count bar over List and Cards, a crowded day and
// the sheet behind its more button, and the loading, empty, failed and member
// months. Every state stands on the phase 002 and 003 mockups, so the status
// words, the Download and Keep buttons and the waiting show's Add or Ask link
// stay in the pictures. One crafted answer of made-up dates stands under every
// state, so the same title, episode and number read the same on every picture.
// The titles are the demo server's own or come from the titles list of the
// demo build, read at run time; their picture files are read from the image
// server of the demo, whose address is taken from a real answer at run time,
// never written down here.
import { readFileSync } from 'node:fs';

const TITLES_URL = new URL('../../../../../../../../runs/titles.json', import.meta.url);

function demoTitles() {
	try {
		return JSON.parse(readFileSync(TITLES_URL, 'utf8'));
	} catch {
		throw new Error('cannot read the titles list of the demo build; the waiting show and the movie row need it');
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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// One set of made-up dates around the fixed clock, built on the demo titles.
// Every status of the spec appears once: have, missing (one episode and
// several of one day), problem, searching, not kept, getting with a
// percentage, upcoming, a movie home release, and a followed show outside the
// Library with a past day, a coming day and two episodes on one day. The past
// holds one day, so the header and the day of the clock share the first screen.
// One coming day holds five titles, so the grid folds it behind a more button.
function craftedDates(base, me, opts = {}) {
	if (opts.empty) return [];
	const img = (w, f) => `${base}/images/${w}/${f}`;
	const follower = { id: 1, name: me, me: true };
	const titles = demoTitles();
	const film = Object.values(titles.movies).find((m) => m.name === 'Dune: Part Three');
	if (!film) throw new Error('the titles list holds no Dune: Part Three');
	// The waiting show: followed, not in the Library, with no title id of its own.
	const wait = Object.values(titles.shows).find((s) => s.name === 'Wednesday');
	if (!wait) throw new Error('the titles list holds no Wednesday');
	const ep = (o) => ({ kind: 'episode', timed: true, following: true, followers: [follower], ...o });
	// A waiting episode has no title_id and no item_id; its TMDB id names it. It
	// carries no episode name, because none is known for sure.
	const waiting = (o) => ({
		kind: 'episode',
		title_id: 0,
		timed: true,
		following: true,
		followers: [follower],
		name: wait.name,
		year: wait.year,
		tmdb: String(wait.tmdb),
		network: wait.network,
		runtime: 45,
		season_total: 8,
		season_last: 8,
		poster: img('w500', wait.poster),
		backdrop: img('w1280', wait.backdrop),
		still: img('w1280', wait.backdrop),
		...o
	});
	const dates = [
		// Yesterday: two past episodes of the waiting show on one day, one row
		// with one link, then two past episodes of one Library show on one day,
		// one row, and one past episode not in the Library. The waiting episodes
		// air first, so the rows keep their air time order.
		waiting({ date: '2026-12-27T00:30:00Z', air_day: '2026-12-27', season: 3, episode: 1 }),
		waiting({ date: '2026-12-27T00:30:00Z', air_day: '2026-12-27', season: 3, episode: 2 }),
		ep({ title_id: 19, name: 'Below Deck', year: 2013, date: '2026-12-27T01:00:00Z', item_id: 401, season: 13, episode: 10, tmdb: '870002', air_day: '2026-12-27', runtime: 60, network: 'Bravo', season_total: 16, season_last: 18, state: 'wanted', keep_up_to_date: true, backdrop: img('w1280', 's2900-b0.jpg'), poster: img('w500', 's2900-p.jpg') }),
		ep({ title_id: 19, name: 'Below Deck', year: 2013, date: '2026-12-27T01:00:00Z', item_id: 402, season: 13, episode: 11, tmdb: '870002', air_day: '2026-12-27', runtime: 60, network: 'Bravo', season_total: 16, season_last: 18, state: 'wanted', keep_up_to_date: true, backdrop: img('w1280', 's2900-b0.jpg'), poster: img('w500', 's2900-p.jpg') }),
		ep({ title_id: 12, name: 'Only Murders in the Building', year: 2021, date: '2026-12-27T01:00:00Z', item_id: 103, season: 6, episode: 5, tmdb: '800004', air_day: '2026-12-27', runtime: 38, network: 'Hulu', season_total: 10, season_last: 10, state: 'wanted', keep_up_to_date: true, backdrop: img('w1280', 's48830-b0.jpg'), poster: img('w500', 's48830-p.jpg') }),
		// The day of the clock: an episode of a show that is not kept up to date.
		ep({ title_id: 19, name: 'Below Deck', year: 2013, date: '2026-12-28T01:00:00Z', item_id: 403, season: 13, episode: 12, episode_name: 'Baddies on Deck', tmdb: '870002', air_day: '2026-12-28', runtime: 60, network: 'Bravo', season_total: 16, season_last: 18, state: 'wanted', keep_up_to_date: false, backdrop: img('w1280', 's2900-b0.jpg'), poster: img('w500', 's2900-p.jpg') }),
		// Coming dates: one episode of the waiting show still to come, airing
		// first so its tile stands first in the day column, then one date that
		// downloads by itself and one only searching so far.
		waiting({ date: '2026-12-29T00:30:00Z', air_day: '2026-12-29', season: 3, episode: 3 }),
		ep({ title_id: 12, name: 'Only Murders in the Building', year: 2021, date: '2026-12-29T01:00:00Z', item_id: 104, season: 6, episode: 6, episode_name: 'London Bridges', tmdb: '800004', air_day: '2026-12-29', runtime: 38, network: 'Hulu', season_total: 10, season_last: 10, state: 'not_out_yet', keep_up_to_date: true, backdrop: img('w1280', 's48830-b0.jpg'), poster: img('w500', 's48830-p.jpg') }),
		ep({ title_id: 13, name: 'P-Valley', year: 2020, date: '2026-12-29T01:00:00Z', item_id: 131, season: 3, episode: 5, tmdb: '800005', air_day: '2026-12-29', runtime: 60, network: 'STARZ', season_total: 9, season_last: 9, state: 'searching', keep_up_to_date: true, backdrop: img('w1280', 's19678-b0.jpg'), poster: img('w500', 's19678-p.jpg') }),
		// The crowded day: a date whose download runs now, with its percentage,
		// one whose search failed, and three episodes already in the Library.
		// The three use seasons no other picture names, so their season counts
		// never contradict another day of the same show.
		ep({ title_id: 20, name: 'Expedition Unknown', year: 2015, date: '2026-12-30T01:00:00Z', item_id: 569, season: 18, episode: 1, episode_name: 'Biggest American Treasure Hunt', tmdb: '870003', air_day: '2026-12-30', runtime: 42, network: 'Discovery', season_total: 6, season_last: 6, state: 'downloading', keep_up_to_date: true, backdrop: img('w1280', 's612-b0.jpg'), poster: img('w500', 's612-p.jpg') }),
		ep({ title_id: 18, name: "It's Florida, Man", year: 2024, date: '2026-12-30T01:00:00Z', item_id: 176, season: 3, episode: 4, tmdb: '870001', air_day: '2026-12-30', runtime: 30, network: 'HBO', season_total: 6, season_last: 6, state: 'failed', keep_up_to_date: true, backdrop: img('w1280', 's80035-b0.jpg'), poster: img('w500', 's80035-p.jpg') }),
		ep({ title_id: 19, name: 'Below Deck', year: 2013, date: '2026-12-30T01:00:00Z', item_id: 411, season: 12, episode: 5, tmdb: '870002', air_day: '2026-12-30', runtime: 60, network: 'Bravo', season_total: 10, season_have: 10, season_last: 10, state: 'in_library', keep_up_to_date: true, backdrop: img('w1280', 's2900-b0.jpg'), poster: img('w500', 's2900-p.jpg') }),
		ep({ title_id: 12, name: 'Only Murders in the Building', year: 2021, date: '2026-12-30T01:00:00Z', item_id: 111, season: 5, episode: 8, tmdb: '800004', air_day: '2026-12-30', runtime: 38, network: 'Hulu', season_total: 10, season_have: 10, season_last: 10, state: 'in_library', keep_up_to_date: true, backdrop: img('w1280', 's48830-b0.jpg'), poster: img('w500', 's48830-p.jpg') }),
		ep({ title_id: 21, name: 'Home Town', year: 2017, date: '2026-12-30T01:00:00Z', item_id: 731, season: 10, episode: 3, tmdb: '870004', air_day: '2026-12-30', runtime: 60, network: 'HGTV', season_total: 8, season_have: 8, season_last: 8, state: 'in_library', keep_up_to_date: true, backdrop: img('w1280', 's12135-b0.jpg'), poster: img('w500', 's12135-p.jpg') }),
		// An episode already in the Library before its day.
		ep({ title_id: 21, name: 'Home Town', year: 2017, date: '2026-12-31T01:00:00Z', item_id: 719, season: 11, episode: 1, episode_name: 'House Full of Memories', tmdb: '870004', air_day: '2026-12-31', runtime: 60, network: 'HGTV', season_total: 5, season_last: 5, state: 'in_library', keep_up_to_date: true, backdrop: img('w1280', 's12135-b0.jpg'), poster: img('w500', 's12135-p.jpg') }),
		// Two coming dates on one day.
		ep({ title_id: 18, name: "It's Florida, Man", year: 2024, date: '2027-01-01T01:00:00Z', item_id: 177, season: 3, episode: 5, episode_name: 'Jet Ski', tmdb: '870001', air_day: '2027-01-01', runtime: 30, network: 'HBO', season_total: 6, season_last: 6, state: 'not_out_yet', keep_up_to_date: true, backdrop: img('w1280', 's80035-b0.jpg'), poster: img('w500', 's80035-p.jpg') }),
		ep({ title_id: 13, name: 'P-Valley', year: 2020, date: '2027-01-01T01:00:00Z', item_id: 132, season: 3, episode: 6, episode_name: 'Nine Nights', tmdb: '800005', air_day: '2027-01-01', runtime: 60, network: 'STARZ', season_total: 9, season_last: 9, state: 'not_out_yet', keep_up_to_date: true, backdrop: img('w1280', 's19678-b0.jpg'), poster: img('w500', 's19678-p.jpg') }),
		ep({ title_id: 21, name: 'Home Town', year: 2017, date: '2027-01-03T01:00:00Z', item_id: 720, season: 11, episode: 2, episode_name: 'The Blueberry Farm', tmdb: '870004', air_day: '2027-01-03', runtime: 60, network: 'HGTV', season_total: 5, season_last: 5, state: 'not_out_yet', keep_up_to_date: true, backdrop: img('w1280', 's12135-b0.jpg'), poster: img('w500', 's12135-p.jpg') }),
		// A movie home release.
		{ title_id: 900026, name: film.name, year: film.year, kind: 'digital', date: '2027-01-05T00:00:00Z', digital_date: '2027-01-05', tmdb: String(film.id), genres: film.genres, state: 'not_out_yet', keep_up_to_date: true, following: true, followers: [follower], backdrop: img('w1280', film.backdrop), poster: img('w500', film.poster) }
	];
	// A Kid account is sent only the dates its rating allows. The waiting show
	// stays within the limit; the show above it never reaches the account.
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

export default (run) => {
	// Every state answers the account's view write, so no write reaches the demo server.
	const base = { 'PUT /api/v1/my/views': {} };
	const owner = { ...base, ...downloadsAnswer(true), 'GET /api/v1/calendar': calendarAnswer(run, 'demo.owner') };
	const memberMe = (perms) => async ({ real }) => ({ ...(await real()), role: 'member', perms, max_rating: '', name: 'demo.member' });
	// The first screen holds the header and the top of the page; the month grid starts at the top.
	const toTop = async (page) => {
		await page.evaluate(() => window.scrollTo(0, 0));
	};

	return {
		// The filled month as a manager: the grid with its chips, today outlined,
		// the past days dim, the legend under it, and beside it the count card
		// and the agenda of the next 3 weeks with today's card first.
		month: { path: '/calendar?view=month', answers: owner, steps: toTop },
		// The count bar over the List: one line above the dates.
		list: { path: '/calendar?view=list', answers: owner, steps: toTop },
		// The count bar over the Cards, with the header and its Month choice.
		cards: { path: '/calendar?view=cards', answers: owner, steps: toTop },
		// The crowded day of the grid: the more button on wide screens, the
		// poster cell on phones, and the sheet with every title of the day
		// standing on the month behind it.
		daysheet: {
			path: '/calendar?view=month',
			answers: owner,
			steps: async (page, view) => {
				if (view.phone) await page.locator('[data-testid="cal-pcell-2026-12-30"]').click();
				else await page.locator('[data-testid="cal-cell-2026-12-30"] [data-testid="cal-more"]').click();
				// Park the mouse off the sheet, so no row shows its hover underline.
				await page.mouse.move(4, 4);
			}
		},
		// The month while its dates are still on their way: the grid's shape.
		loading: {
			path: '/calendar?view=month',
			loading: true,
			answers: {
				...base,
				'GET /api/v1/calendar': async () => {
					await sleep(8000);
					return calendarAnswer(run, 'demo.owner')();
				}
			}
		},
		// The month with no dates at all: an empty grid and one line.
		empty: {
			path: '/calendar?view=month',
			answers: { ...base, ...downloadsAnswer(false), 'GET /api/v1/calendar': calendarAnswer(run, 'demo.owner', { empty: true }) },
			steps: toTop
		},
		// The month that failed to load: only the message with its retry, as the
		// List shows, and no empty grid under it that would read as nothing this month.
		error: {
			path: '/calendar?view=month',
			answers: { ...base, 'GET /api/v1/calendar': { status: 500, json: { error: 'The calendar could not be read' } } },
			steps: toTop
		},
		// A member who may ask: the short legend, the count words without your,
		// and one Ask link on the waiting card, never a Download or Keep.
		member: {
			path: '/calendar?view=month',
			answers: { ...base, ...downloadsAnswer(false), 'GET /api/v1/auth/me': memberMe(['ask']), 'GET /api/v1/calendar': calendarAnswer(run, 'demo.member') },
			steps: toTop
		}
	};
};
