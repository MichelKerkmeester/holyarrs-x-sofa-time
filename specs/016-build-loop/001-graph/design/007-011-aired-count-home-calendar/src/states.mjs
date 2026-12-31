// The states of the aired-count mockup for Home, Calendar and the season tools.
// One source for every picture: FILES says how many episodes of a season are on the
// server (the same made-up counts as the Library mockup of phase 010), and AIRED says
// how many have aired at the viewer's clock (28 December 2026, 12:00 UTC, shared
// decision 46). The demo server runs two days later, so its own aired fields count one
// more Only Murders episode and the first Expedition Unknown episode of season 18;
// the fields this phase adds follow the viewer's clock instead.
//
// Picture addresses: the demo server names its pictures on the fake server one port
// above the API port, and its home answer carries backdrops but no posters. Every
// card of the home answer gets its real poster from the demo picture set as a
// protocol-relative address, which the browser resolves over plain http. That fills
// the Calendar tile and the Coming this week tile, which read the poster field.

// title id -> season number -> episodes with a file. Only aired episodes get files here.
const FILES = {
	5: { 1: 9, 2: 8 }, // Severance: 17 of 19 aired on the server
	6: { 1: 8, 2: 8 }, // Wednesday: all 16 aired on the server
	11: { 1: 5 }, // Chernobyl: all 5 on the server
	12: { 1: 10, 2: 10, 3: 10, 4: 10, 5: 10, 6: 0 } // Only Murders: 50 of the aired on the server, season 6 still airing
};

// 'titleId:season' -> aired episodes at the viewer's clock, counted from the demo
// server's own air days. Covers every season the fetched calendar ranges hold.
const AIRED = {
	'5:1': 9,
	'5:2': 10,
	'6:1': 8,
	'6:2': 8,
	'11:1': 5,
	'12:1': 10,
	'12:2': 10,
	'12:3': 10,
	'12:4': 10,
	'12:5': 10,
	'12:6': 5, // E6 airs 29 December, after the viewer's today
	'13:3': 5,
	'18:2': 6,
	'18:3': 4,
	'19:12': 16,
	'19:13': 12,
	'20:17': 7,
	'20:18': 0, // the season premiere airs 30 December, after the viewer's today
	'21:9': 16,
	'21:10': 16,
	'21:11': 1,
	'22:1': 9,
	'22:2': 7,
	'22:3': 6
};

// title id -> poster file of the demo picture set, for every title the home answer names.
const POSTERS = {
	1: 'm157336-p.jpg',
	2: 'm438631-p.jpg',
	3: 'm862-p.jpg',
	4: 'm863-p.jpg',
	5: 's95396-p.jpg',
	6: 's119051-p.jpg',
	7: 'm603-p.jpg',
	8: 'm27205-p.jpg',
	9: 'm496243-p.jpg',
	10: 'm129-p.jpg',
	11: 's87108-p.jpg',
	12: 's48830-p.jpg',
	13: 's19678-p.jpg',
	15: 'm238-p.jpg',
	16: 'm278-p.jpg',
	17: 'm13-p.jpg',
	18: 's80035-p.jpg',
	19: 's2900-p.jpg',
	20: 's612-p.jpg',
	21: 's12135-p.jpg',
	22: 's93405-p.jpg'
};

// Gives every card of the home answer its real poster. The server sends backdrops
// only, so the tiles that read the poster field (Calendar, Coming this week, New
// for you) stand empty without this.
function withHomePosters(answer, poster) {
	for (const value of Object.values(answer ?? {})) {
		if (!Array.isArray(value)) continue;
		for (const card of value) {
			const file = card && POSTERS[card.title_id];
			if (file) card.poster = poster(file);
		}
	}
	return answer;
}

// The home answer with the two new fields. 660 episodes have aired at the viewer's
// clock and 88 of them are on the server (the FILES counts above). on_disk keeps its
// old meaning and counts the same made-up files the old way, so the answer agrees
// with itself; items, parts, missing and downloading stay as the server sends them.
function withHomeAired(answer, aired, airedOnDisk) {
	const s = answer?.library?.show;
	if (s) {
		s.aired = aired;
		s.aired_on_disk = airedOnDisk;
		s.on_disk = airedOnDisk;
	}
	return answer;
}

// The calendar answer with the two new fields on every episode entry of a known season.
async function withCalendarAired({ real }) {
	const a = await real();
	for (const e of a?.dates ?? []) {
		const key = `${e.title_id}:${e.season}`;
		if (e.kind !== 'episode' || !e.title_id || !(key in AIRED)) continue;
		e.season_aired = AIRED[key];
		e.season_aired_have = Math.min(FILES[e.title_id]?.[e.season] ?? 0, AIRED[key]);
	}
	return a;
}

// The title answer of Only Murders with the same made-up file counts over its seasons.
// Its clock-sensitive fields follow the viewer's clock too: season 6 has five aired
// episodes, its last aired 22 December and its next airs 29 December.
async function withTitleFiles({ real }) {
	const t = await real();
	const files = FILES[t?.id];
	if (!files || !t?.show) return t;
	let inLibrary = 0;
	let aired = 0;
	let airedInLibrary = 0;
	let notOut = 0;
	for (const s of t.show.seasons ?? []) {
		if (t.id === 12 && s.number === 6) {
			s.aired = AIRED['12:6'];
			s.not_out_yet = s.episodes - s.aired;
			s.next_air_date = '2026-12-29T01:00:00Z';
			s.next_air_day = '2026-12-29';
		}
		const have = files[s.number] ?? 0;
		s.in_library = have;
		s.aired_in_library = Math.min(have, s.aired ?? 0);
		if (s.number > 0 || s.keep_up_to_date) {
			inLibrary += have;
			aired += s.aired ?? 0;
			airedInLibrary += s.aired_in_library;
			notOut += Math.max(0, (s.episodes ?? 0) - (s.aired ?? 0));
		}
	}
	t.show.in_library = inLibrary;
	t.show.aired = aired;
	t.show.aired_in_library = airedInLibrary;
	t.show.not_out_yet = notOut;
	t.show.gaps = Math.max(0, aired - airedInLibrary);
	t.show.next_air_date = '2026-12-29T01:00:00Z';
	t.show.last_air_date = '2026-12-22T01:00:00Z';
	return t;
}

const calendarAnswers = {
	'GET /api/v1/calendar': withCalendarAired
};

export default (run) => {
	const api = new URL(run.url);
	const poster = (file) => `//${api.hostname}:${Number(api.port) + 1}/images/w500/${file}`;
	const homeAnswers = {
		'GET /api/v1/home': async ({ real }) => withHomePosters(withHomeAired(await real(), 660, 88), poster)
	};

	return {
		// Home: the Library tile's TV panel reads its aired episodes and carries their bar.
		home: { path: '/', answers: homeAnswers },
		// Home with no aired episode yet: the panel reads 0 aired episodes and its bar is empty.
		'home-zero': {
			path: '/',
			answers: {
				'GET /api/v1/home': async ({ real }) => {
					const a = withHomePosters(withHomeAired(await real(), 0, 0), poster);
					const s = a?.library?.show;
					if (s) Object.assign(s, { on_disk: 0, downloading: 0, missing: 0 });
					return a;
				}
			}
		},
		// Calendar at the viewer's today: the season words count aired episodes.
		calendar: { path: '/calendar', answers: calendarAnswers },
		// A shared month link, September 2025: seasons complete and on the server read
		// Full season in the Library (Wednesday, Only Murders), an airing one reads its count.
		'calendar-full': {
			path: '/calendar?month=2025-09',
			answers: calendarAnswers,
			steps: async (page, view) => {
				// On the phone the fold cuts the Only Murders row, so the list moves up a little.
				if (view.phone) await page.mouse.wheel(0, 200);
			}
		},
		// March 2025: Severance season 2 reads 8 of 10 aired in the Library.
		'calendar-part': {
			path: '/calendar?month=2025-03',
			answers: calendarAnswers,
			steps: async (page, view) => {
				// On the phone the fold cuts the March 21 row, so the list moves up a little.
				if (view.phone) await page.mouse.wheel(0, 160);
			}
		},
		// The season tools of Only Murders season 6: the line counts aired episodes.
		'season-tools': {
			path: '/library/12?tab=library',
			answers: {
				'GET /api/v1/titles/12': withTitleFiles
			},
			steps: async (page, view) => {
				// The tools icon on a wide window, the row's own menu on a phone.
				await page.locator('button[aria-label="Season 6 tools"]:visible').first().click();
				if (view.phone) await page.getByRole('menuitem', { name: 'Season tools' }).click();
			}
		}
	};
};
