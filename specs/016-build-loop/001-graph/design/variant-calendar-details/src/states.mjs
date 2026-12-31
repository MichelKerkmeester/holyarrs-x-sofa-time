// The states of the five forms of the calendar details. Every state stands on one
// crafted answer of made-up dates, so the same title, date and number read the same
// on every picture and on all five forms. part-now draws the present components with
// the same data; part-A to part-E draw one form each, cropped to the box that holds
// them; part-member draws the box as a member, who sees no action that would fail;
// page-A to page-E put the form in its real place on the List page, scrolled to
// today with the details sheet of a row open. The titles are the demo server's own
// or come from the titles list of the demo build, read at run time; their picture
// files are read from the image server of the demo, whose address is taken from a
// real answer at run time, never written down here.
import { readFileSync } from 'node:fs';

const TITLES_URL = new URL('../../../../../../../../runs/titles.json', import.meta.url);

function demoTitles() {
	try {
		return JSON.parse(readFileSync(TITLES_URL, 'utf8'));
	} catch {
		throw new Error('cannot read the titles list of the demo build; the movie rows need it');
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
// The episode cast of the earlier phases stays as it was. The movies carry the
// five gate fields the server fills from the title row: the driver, the delay,
// the day the gate opens and whether it is open at the clock. One kept movie
// (Hostiles) stands past its home date with its gate still closed, so its row
// reads the gate words next to a Download. One album date (Coldplay, Parachutes)
// carries the artist, the song count and the cover from the titles list. Eight
// filler days after the count window give the list room to scroll.
function craftedDates(base, me) {
	const img = (w, f) => `${base}/images/${w}/${f}`;
	const follower = { id: 1, name: me, me: true };
	const titles = demoTitles();
	const ep = (o) => ({ kind: 'episode', timed: true, following: true, followers: [follower], ...o });
	// A waiting episode has no title_id and no item_id; its TMDB id names it. It
	// carries no episode name, because none is known for sure.
	const wait = Object.values(titles.shows).find((s) => s.name === 'Wednesday');
	if (!wait) throw new Error('the titles list holds no Wednesday');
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
	// A movie date with its gate fields, as the server fills them from the title
	// row. The opening day follows the driver and the delay, so the words never
	// contradict the dates: open means the clock has reached the opening day.
	const film = (name, o) => {
		const found = Object.entries(titles.movies).find(([, m]) => m.name === name);
		if (!found) throw new Error(`the titles list holds no ${name}`);
		const [key, m] = found;
		return {
			title_id: Number(key),
			name: m.name,
			year: m.year,
			tmdb: String(m.id),
			genres: m.genres,
			following: true,
			followers: [follower],
			keep_up_to_date: true,
			poster: img('w500', m.poster),
			backdrop: img('w1280', m.backdrop),
			...o
		};
	};
	// An album date: the artist's own list gives the cover, the song count and the length.
	const artist = Object.values(titles.artists).find((a) => a.name === 'Coldplay');
	if (!artist) throw new Error('the titles list holds no Coldplay');
	const album = Object.values(artist.albums).find((a) => a.title === 'Parachutes');
	if (!album) throw new Error('the titles list holds no Parachutes');
	const record = {
		kind: 'album',
		title_id: 31,
		part_id: 311,
		name: artist.name,
		album: album.title,
		album_type: 'album',
		tracks: album.tracks.length,
		have: 0,
		nth: 1,
		length_min: Math.round(album.tracks.reduce((n, t) => n + t[2], 0) / 60),
		genres: artist.genres,
		date: '2027-01-07T00:00:00Z',
		state: 'not_out_yet',
		keep_up_to_date: true,
		following: true,
		followers: [follower],
		poster: img('w500', album.cover)
	};
	const dates = [
		// Yesterday: two past episodes of the waiting show on one day, one row
		// with one link, then two past episodes of one Library show on one day,
		// one row, and one past episode not in the Library.
		waiting({ date: '2026-12-27T00:30:00Z', air_day: '2026-12-27', season: 3, episode: 1 }),
		waiting({ date: '2026-12-27T00:30:00Z', air_day: '2026-12-27', season: 3, episode: 2 }),
		ep({ title_id: 19, name: 'Below Deck', year: 2013, date: '2026-12-27T01:00:00Z', item_id: 401, season: 13, episode: 10, tmdb: '870002', air_day: '2026-12-27', runtime: 60, network: 'Bravo', season_total: 16, season_last: 18, state: 'wanted', keep_up_to_date: true, backdrop: img('w1280', 's2900-b0.jpg'), poster: img('w500', 's2900-p.jpg') }),
		ep({ title_id: 19, name: 'Below Deck', year: 2013, date: '2026-12-27T01:00:00Z', item_id: 402, season: 13, episode: 11, tmdb: '870002', air_day: '2026-12-27', runtime: 60, network: 'Bravo', season_total: 16, season_last: 18, state: 'wanted', keep_up_to_date: true, backdrop: img('w1280', 's2900-b0.jpg'), poster: img('w500', 's2900-p.jpg') }),
		ep({ title_id: 12, name: 'Only Murders in the Building', year: 2021, date: '2026-12-27T01:00:00Z', item_id: 103, season: 6, episode: 5, tmdb: '800004', air_day: '2026-12-27', runtime: 38, network: 'Hulu', season_total: 10, season_last: 10, state: 'wanted', keep_up_to_date: true, backdrop: img('w1280', 's48830-b0.jpg'), poster: img('w500', 's48830-p.jpg') }),
		// A kept movie past its home date whose gate is still closed: the delay
		// keeps the search closed, so the row reads the gate words and keeps Download.
		film('Hostiles', { kind: 'digital', date: '2026-12-20T00:00:00Z', digital_date: '2026-12-20', state: '', release_gate: 'released', gate_delay_days: 14, gate_driver: 'digital', gate_opens_at: '2027-01-03T00:00:00Z', gate_open: false }),
		// The day of the clock: an episode of a show that is not kept up to date,
		// and a movie in cinemas with no home date yet. Its gate falls back to
		// 90 days after the cinema date, and movies sort first, so its card
		// stands first today.
		ep({ title_id: 19, name: 'Below Deck', year: 2013, date: '2026-12-28T01:00:00Z', item_id: 403, season: 13, episode: 12, episode_name: 'Baddies on Deck', tmdb: '870002', air_day: '2026-12-28', runtime: 60, network: 'Bravo', season_total: 16, season_last: 18, state: 'wanted', keep_up_to_date: false, backdrop: img('w1280', 's2900-b0.jpg'), poster: img('w500', 's2900-p.jpg') }),
		film("Don't Look Up", { kind: 'cinema', date: '2026-12-28T00:00:00Z', cinema_date: '2026-12-28', state: 'not_out_yet', release_gate: 'released', gate_delay_days: 0, gate_driver: 'cinema_plus_90', gate_opens_at: '2027-03-28T00:00:00Z', gate_open: false }),
		// Coming dates: one episode of the waiting show still to come, airing
		// first so its tile stands first in the day column, then one date that
		// downloads by itself and one only searching so far.
		waiting({ date: '2026-12-29T00:30:00Z', air_day: '2026-12-29', season: 3, episode: 3 }),
		ep({ title_id: 12, name: 'Only Murders in the Building', year: 2021, date: '2026-12-29T01:00:00Z', item_id: 104, season: 6, episode: 6, episode_name: 'London Bridges', tmdb: '800004', air_day: '2026-12-29', runtime: 38, network: 'Hulu', season_total: 10, season_last: 10, state: 'not_out_yet', keep_up_to_date: true, backdrop: img('w1280', 's48830-b0.jpg'), poster: img('w500', 's48830-p.jpg') }),
		ep({ title_id: 13, name: 'P-Valley', year: 2020, date: '2026-12-29T01:00:00Z', item_id: 131, season: 3, episode: 5, tmdb: '800005', air_day: '2026-12-29', runtime: 60, network: 'STARZ', season_total: 9, season_last: 9, state: 'searching', keep_up_to_date: true, backdrop: img('w1280', 's19678-b0.jpg'), poster: img('w500', 's19678-p.jpg') }),
		// The crowded day: a date whose download runs now, with its percentage,
		// one whose search failed, and three episodes already in the Library.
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
		// The movie home release of the earlier phases, now with its gate fields.
		film('Dune: Part Three', { kind: 'digital', date: '2027-01-05T00:00:00Z', digital_date: '2027-01-05', state: 'not_out_yet', release_gate: 'released', gate_delay_days: 0, gate_driver: 'digital', gate_opens_at: '2027-01-05T00:00:00Z', gate_open: false }),
		// The album date: a debut album still ahead, with its artist and song count.
		record,
		// A movie whose gate driver is empty: the row keeps the phase 2 words.
		film('Hot Summer Nights', { kind: 'digital', date: '2027-01-08T00:00:00Z', digital_date: '2027-01-08', state: 'not_out_yet', release_gate: 'released', gate_delay_days: 0, gate_driver: '', gate_opens_at: '2027-01-08T00:00:00Z', gate_open: false }),
		// A movie gated on its cinema date.
		film('Marty Supreme', { kind: 'cinema', date: '2027-01-10T00:00:00Z', cinema_date: '2027-01-10', state: 'not_out_yet', release_gate: 'in_cinemas', gate_delay_days: 0, gate_driver: 'cinema', gate_opens_at: '2027-01-10T00:00:00Z', gate_open: false }),
		// A movie whose gate adds 14 days to its cinema date.
		film('Wonka', { kind: 'cinema', date: '2027-01-12T00:00:00Z', cinema_date: '2027-01-12', state: 'not_out_yet', release_gate: 'in_cinemas', gate_delay_days: 14, gate_driver: 'cinema', gate_opens_at: '2027-01-26T00:00:00Z', gate_open: false }),
		// A movie gated on announced: the search may start any time.
		film('The King', { kind: 'digital', date: '2027-01-14T00:00:00Z', digital_date: '2027-01-14', state: 'not_out_yet', release_gate: 'announced', gate_delay_days: 0, gate_driver: 'announced', gate_open: true }),
		// A movie with a long name, on a free day: every form wraps it to two lines.
		film('Everything Everywhere All at Once', { kind: 'digital', date: '2027-01-16T00:00:00Z', digital_date: '2027-01-16', state: 'not_out_yet', release_gate: 'released', gate_delay_days: 0, gate_driver: 'digital', gate_opens_at: '2027-01-16T00:00:00Z', gate_open: false }),
		// Filler days after the count window. They give the list room below the
		// last movie day, so a movie day can scroll to the top of the page
		// instead of stopping at the end of the document. They stand outside
		// the next 3 weeks, so the count and the month agenda never see them.
		ep({ title_id: 19, name: 'Below Deck', year: 2013, date: '2027-01-18T01:00:00Z', item_id: 404, season: 13, episode: 13, tmdb: '870002', air_day: '2027-01-18', runtime: 60, network: 'Bravo', season_total: 16, season_last: 18, state: 'not_out_yet', keep_up_to_date: true, backdrop: img('w1280', 's2900-b0.jpg'), poster: img('w500', 's2900-p.jpg') }),
		ep({ title_id: 12, name: 'Only Murders in the Building', year: 2021, date: '2027-01-19T01:00:00Z', item_id: 105, season: 6, episode: 7, tmdb: '800004', air_day: '2027-01-19', runtime: 38, network: 'Hulu', season_total: 10, season_last: 10, state: 'not_out_yet', keep_up_to_date: true, backdrop: img('w1280', 's48830-b0.jpg'), poster: img('w500', 's48830-p.jpg') }),
		ep({ title_id: 21, name: 'Home Town', year: 2017, date: '2027-01-20T01:00:00Z', item_id: 721, season: 11, episode: 3, tmdb: '870004', air_day: '2027-01-20', runtime: 60, network: 'HGTV', season_total: 5, season_last: 5, state: 'not_out_yet', keep_up_to_date: true, backdrop: img('w1280', 's12135-b0.jpg'), poster: img('w500', 's12135-p.jpg') }),
		ep({ title_id: 18, name: "It's Florida, Man", year: 2024, date: '2027-01-21T01:00:00Z', item_id: 178, season: 3, episode: 6, tmdb: '870001', air_day: '2027-01-21', runtime: 30, network: 'HBO', season_total: 6, season_last: 6, state: 'not_out_yet', keep_up_to_date: true, backdrop: img('w1280', 's80035-b0.jpg'), poster: img('w500', 's80035-p.jpg') }),
		ep({ title_id: 13, name: 'P-Valley', year: 2020, date: '2027-01-22T01:00:00Z', item_id: 133, season: 3, episode: 7, tmdb: '800005', air_day: '2027-01-22', runtime: 60, network: 'STARZ', season_total: 9, season_last: 9, state: 'not_out_yet', keep_up_to_date: true, backdrop: img('w1280', 's19678-b0.jpg'), poster: img('w500', 's19678-p.jpg') }),
		ep({ title_id: 20, name: 'Expedition Unknown', year: 2015, date: '2027-01-23T01:00:00Z', item_id: 570, season: 18, episode: 2, tmdb: '870003', air_day: '2027-01-23', runtime: 42, network: 'Discovery', season_total: 6, season_last: 6, state: 'not_out_yet', keep_up_to_date: true, backdrop: img('w1280', 's612-b0.jpg'), poster: img('w500', 's612-p.jpg') }),
		ep({ title_id: 19, name: 'Below Deck', year: 2013, date: '2027-01-24T01:00:00Z', item_id: 405, season: 13, episode: 14, tmdb: '870002', air_day: '2027-01-24', runtime: 60, network: 'Bravo', season_total: 16, season_last: 18, state: 'not_out_yet', keep_up_to_date: true, backdrop: img('w1280', 's2900-b0.jpg'), poster: img('w500', 's2900-p.jpg') }),
		ep({ title_id: 12, name: 'Only Murders in the Building', year: 2021, date: '2027-01-25T01:00:00Z', item_id: 106, season: 6, episode: 8, tmdb: '800004', air_day: '2027-01-25', runtime: 38, network: 'Hulu', season_total: 10, season_last: 10, state: 'not_out_yet', keep_up_to_date: true, backdrop: img('w1280', 's48830-b0.jpg'), poster: img('w500', 's48830-p.jpg') })
	];
	return dates;
}

// The calendar answer of a state: the crafted dates under the demo's own counts.
function calendarAnswer(run, me) {
	return async () => {
		const base = await imageBase(run);
		return { dates: craftedDates(base, me), from: '2026-12-01', to: '2027-02-28', my_follows: 23, people: 2, library_empty: false };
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

// The descriptions the sheets read, so a sheet shows real text. The episode
// overviews belong to the season of the show the part page and the page states
// open; the movie overview belongs to the movie whose sheet the part page opens.
function metadataAnswers() {
	const titles = demoTitles();
	const dlq = Object.values(titles.movies).find((m) => m.name === "Don't Look Up");
	if (!dlq) throw new Error("the titles list holds no Don't Look Up");
	return {
		'GET /api/v1/metadata/show/870002/seasons/13': {
			episodes: [
				{ number: 10, overview: 'The crew takes a last-minute charter and finds the boat already booked.' },
				{ number: 11, overview: 'A storm moves in while the guests turn on each other.' },
				{ number: 12, overview: 'A rival captain challenges the crew to a race across the bay.' },
				{ number: 13, overview: 'The season ends with a farewell dinner nobody wants to leave.' },
				{ number: 14, overview: 'The crew looks back at the summer and forward to the next one.' }
			]
		},
		[`GET /api/v1/metadata/movie/${dlq.id}`]: { overview: 'Two astronomers try to warn the world about a comet heading straight for it.' }
	};
}

export default (run) => {
	// Every state answers the account's view write, so no write reaches the demo server.
	const base = { 'PUT /api/v1/my/views': {} };
	const owner = { ...base, ...downloadsAnswer(true), ...metadataAnswers(), 'GET /api/v1/calendar': calendarAnswer(run, 'demo.owner') };
	// A member sees no action that would fail: the same box under a member's name.
	const member = {
		...owner,
		'GET /api/v1/auth/me': async ({ real }) => {
			const me = await real();
			if (!me) return me;
			return { ...me, name: 'Demo Member', role: 'member', perms: [] };
		}
	};
	// Scrolls a day of the List under the bars. The rows above draw as they come near
	// and grow, so the scroll repeats until the day stops moving.
	const scrollToDay = async (page, day, view) => {
		const off = view.phone ? 130 : 60;
		for (let i = 0; i < 8; i++) {
			const moved = await page.evaluate(
				({ day, off }) => {
					const el = document.querySelector(`section.day[data-day="${day}"]`);
					if (!el) return false;
					const top = el.getBoundingClientRect().top;
					if (Math.abs(top - off) < 2) return false;
					window.scrollTo(0, window.scrollY + top - off);
					return true;
				},
				{ day, off }
			);
			await page.waitForTimeout(600);
			if (!moved) break;
		}
	};
	// Opens the details sheet of the not-kept episode row of today. The click lands on
	// the row's own link, which each form draws the same, so the selector takes any
	// of them; the position stays on the picture, clear of the status and its buttons.
	const openToday = async (page, view) => {
		await scrollToDay(page, '2026-12-28', view);
		const row = page.locator('section.day[data-day="2026-12-28"] [data-testid="cal-item"]', { hasText: 'Below Deck' }).first();
		await row.locator('a.hit, a.art, button.caps').first().click({ position: { x: 40, y: 24 } });
		// Park the mouse off the sheet, so no row shows its hover underline.
		await page.mouse.move(4, 4);
	};

	// The part page reads ?v= for the form it draws itself and ?variant= for the
	// real rows and tiles inside it, so both agree on one form.
	const part = (v, answers = owner) => ({ path: `/variant-part?v=${v}${v === 'now' ? '' : `&variant=${v}`}`, answers, crop: '[data-part]' });
	const pageState = (k) => ({ path: `/calendar?view=list&variant=${k}`, answers: owner, steps: openToday });
	// Cards view: today's column under the bars with its tiles drawn, so the line on
	// a tile stands in full view beside the others.
	const openCards = async (page, view) => {
		await scrollToDay(page, '2026-12-28', view);
		const tile = page.locator('section.day[data-day="2026-12-28"] [data-testid="cal-tile"]').first();
		await tile.waitFor({ state: 'visible', timeout: 15000 });
		await page.mouse.move(4, 4);
	};
	// Month view: on a wide screen a chip of today's cell opens the sheet of its
	// group; on a phone the poster cell of a day with one group does. The agenda of
	// the next three weeks stands beside the grid or under it.
	const openMonth = async (page, view) => {
		if (view.phone) {
			const cell = page.locator('[data-testid="cal-pcell-2026-12-31"]');
			await cell.scrollIntoViewIfNeeded();
			await cell.click();
		} else {
			const chip = page.locator('[data-testid="cal-cell-2026-12-28"] button[data-testid="cal-chip"]', { hasText: 'Below Deck' }).first();
			await chip.scrollIntoViewIfNeeded();
			await chip.click();
		}
		await page.mouse.move(4, 4);
	};
	const pageCards = (k) => ({ path: `/calendar?view=cards&variant=${k}`, answers: owner, steps: openCards });
	const pageMonth = (k) => ({ path: `/calendar?view=month&variant=${k}`, answers: owner, steps: openMonth });

	return {
		'part-now': part('now'),
		'part-A': part('A'),
		'part-B': part('B'),
		'part-C': part('C'),
		'part-D': part('D'),
		'part-E': part('E'),
		'part-member': part('A', member),
		'page-A': pageState('A'),
		'page-B': pageState('B'),
		'page-C': pageState('C'),
		'page-D': pageState('D'),
		'page-E': pageState('E'),
		'page-cards-A': pageCards('A'),
		'page-cards-B': pageCards('B'),
		'page-cards-C': pageCards('C'),
		'page-cards-D': pageCards('D'),
		'page-cards-E': pageCards('E'),
		'page-month-A': pageMonth('A'),
		'page-month-B': pageMonth('B'),
		'page-month-C': pageMonth('C'),
		'page-month-D': pageMonth('D'),
		'page-month-E': pageMonth('E')
	};
};
