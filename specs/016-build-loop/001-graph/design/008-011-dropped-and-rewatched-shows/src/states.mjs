// The states of the dropped and rewatched shows mockup.
// One source for every picture of this feature: SHOWS holds the made-up watch
// history behind the Up next list, WATCHED the plays behind it, CHERNOBYL the
// finished show the person watches again, and DROPPED_PVALLEY the drop behind
// the Dropped section, so every count, name and date agrees across the pictures.
// Posters and backdrops are the demo server's own pictures, addressed without
// a scheme so the Poster part draws them over plain http. The tool fixes the
// clock at noon UTC.

const NOW = '2026-12-28T12:00:00Z';

export default (run) => {
	const api = new URL(run.url);
	const pic = (f) => `//${api.hostname}:${Number(api.port) + 1}/images/w500/${f}`;
	const wide = (f) => `//${api.hostname}:${Number(api.port) + 1}/images/w1280/${f}`;

	// The eight shows in progress, newest last watched first. Same data as the
	// tick mockup of this feature, so the pictures tell one story.
	const SHOWS = [
		{
			title_id: 12,
			tmdb_id: '800004',
			name: 'Only Murders in the Building',
			year: 2021,
			poster: pic('s48830-p.jpg'),
			backdrop: wide('s48830-b0.jpg'),
			logo: null,
			genres: ['Comedy', 'Crime', 'Mystery'],
			single_season: false,
			next: { item_id: 102, season: 6, episode: 4, tmdb_season: 6, tmdb_episode: 4, name: 'Doubles', air_date: '2026-12-15T01:00:00Z', state: 'wanted', keep_up_to_date: true },
			left: 2,
			watched: 53,
			total: 55,
			last_watched_at: '2026-12-27T20:30:00Z'
		},
		{
			title_id: 22,
			tmdb_id: '800041',
			name: 'Squid Game',
			year: 2021,
			poster: pic('s93405-p.jpg'),
			backdrop: null,
			logo: null,
			genres: ['Action & Adventure', 'Mystery', 'Drama'],
			single_season: false,
			next: { item_id: 742, season: 3, episode: 3, tmdb_season: 3, tmdb_episode: 3, name: "It's Not Your Fault", air_date: '2025-06-27T01:00:00Z', state: 'downloading', keep_up_to_date: true },
			left: 4,
			watched: 18,
			total: 22,
			last_watched_at: '2026-12-26T19:00:00Z'
		},
		{
			title_id: 19,
			tmdb_id: '870002',
			name: 'Below Deck',
			year: 2013,
			poster: pic('s2900-p.jpg'),
			backdrop: null,
			logo: null,
			genres: ['Drama', 'Travel'],
			single_season: false,
			next: { item_id: 401, season: 13, episode: 10, tmdb_season: 13, tmdb_episode: 10, name: 'Nauti Boys', air_date: '2026-12-14T01:00:00Z', state: 'wanted', keep_up_to_date: true },
			left: 3,
			watched: 195,
			total: 198,
			last_watched_at: '2026-12-24T21:00:00Z'
		},
		{
			title_id: 18,
			tmdb_id: '870001',
			name: "It's Florida, Man",
			year: 2024,
			poster: pic('s80035-p.jpg'),
			backdrop: null,
			logo: null,
			genres: ['Comedy'],
			single_season: false,
			next: { item_id: 175, season: 3, episode: 3, tmdb_season: 3, tmdb_episode: 3, name: 'Cobra', air_date: '2026-12-18T01:00:00Z', state: 'held', keep_up_to_date: true },
			left: 2,
			watched: 14,
			total: 16,
			last_watched_at: '2026-12-18T20:00:00Z'
		},
		{
			title_id: 21,
			tmdb_id: '870004',
			name: 'Home Town',
			year: 2017,
			poster: pic('s12135-p.jpg'),
			backdrop: null,
			logo: null,
			genres: ['DIY'],
			single_season: false,
			next: { item_id: 719, season: 11, episode: 1, tmdb_season: 11, tmdb_episode: 1, name: 'House Full of Memories', air_date: '2026-12-27T01:00:00Z', state: 'searching', keep_up_to_date: true },
			left: 1,
			watched: 144,
			total: 145,
			last_watched_at: '2026-12-15T20:00:00Z'
		},
		{
			title_id: 20,
			tmdb_id: '870003',
			name: 'Expedition Unknown',
			year: 2015,
			poster: pic('s612-p.jpg'),
			backdrop: null,
			logo: null,
			genres: ['Adventure', 'Mystery', 'History'],
			single_season: false,
			next: { item_id: 568, season: 17, episode: 7, tmdb_season: 17, tmdb_episode: 7, name: 'Chasing Civil War Gold', air_date: '2026-08-12T01:00:00Z', state: 'wanted', keep_up_to_date: true },
			left: 1,
			watched: 160,
			total: 161,
			last_watched_at: '2026-12-10T20:00:00Z'
		},
		{
			title_id: 13,
			tmdb_id: '800005',
			name: 'P-Valley',
			year: 2020,
			poster: pic('s19678-p.jpg'),
			backdrop: null,
			logo: null,
			genres: ['Drama', 'Crime'],
			single_season: false,
			next: { item_id: 127, season: 3, episode: 1, tmdb_season: 3, tmdb_episode: 1, name: 'Stack City', air_date: '2026-12-04T01:00:00Z', state: 'wanted', keep_up_to_date: true },
			left: 5,
			watched: 18,
			total: 23,
			last_watched_at: '2026-12-05T20:00:00Z'
		},
		{
			title_id: 23,
			tmdb_id: '800007',
			name: 'Andor',
			year: 2022,
			poster: pic('s83867-p.jpg'),
			backdrop: wide('s83867-b.jpg'),
			logo: null,
			genres: ['Drama', 'Action & Adventure'],
			single_season: false,
			next: { item_id: 801, season: 2, episode: 6, tmdb_season: 2, tmdb_episode: 6, name: 'What a Festive Evening', air_date: '2025-04-29T01:00:00Z', state: 'wanted', keep_up_to_date: true },
			left: 9,
			watched: 15,
			total: 24,
			last_watched_at: '2026-12-20T20:00:00Z'
		}
	];

	// Chernobyl: finished in November, then episodes 1 and 2 watched again, the
	// newest play this morning. The rewatch rule puts it back with the label
	// Watching again, next episode 3, and the newest date makes it the header.
	const CHERNOBYL = {
		title_id: 11,
		tmdb_id: '800003',
		name: 'Chernobyl',
		year: 2019,
		poster: pic('s87108-p.jpg'),
		backdrop: wide('s87108-b.jpg'),
		logo: null,
		genres: ['Drama', 'History'],
		single_season: true,
		next: { item_id: 1103, season: 1, episode: 3, tmdb_season: 1, tmdb_episode: 3, name: 'Open Wide, O Earth', air_date: '2019-05-20T01:00:00Z', state: 'in_library', keep_up_to_date: true },
		again: true,
		left: 3,
		watched: 2,
		total: 5,
		last_watched_at: '2026-12-28T09:00:00Z'
	};
	const AGAIN_SHOWS = [CHERNOBYL, ...SHOWS];

	// P-Valley dropped: the Up next answer without it and with the count of 1.
	const PVALLEY_OUT = SHOWS.filter((s) => s.title_id !== 13);

	// The split days setting is a week, so both groups have shows.
	const upNext = (shows, extra = {}) => ({ enabled: true, linked: true, days: 7, dropped: 0, shows, ...extra });

	// The plays behind the list, one answer per show. The newest play of each
	// show carries its last watched date, so the dates agree.
	const plays = (titleId, tmdb, rows) => ({
		kind: 'show',
		tmdb_id: tmdb,
		ref: '',
		title_id: titleId,
		in_library: true,
		hidden: false,
		plays: rows.map(([id, season, episode, at]) => ({ id, season, episode, watched_at: at }))
	});
	const WATCHED = {
		'GET /api/v1/my/watched/show/800004': plays(12, '800004', [
			[9101, 6, 1, '2026-12-09T20:00:00Z'],
			[9102, 6, 2, '2026-12-16T20:00:00Z'],
			[9103, 6, 3, '2026-12-27T20:30:00Z']
		]),
		'GET /api/v1/my/watched/show/800041': plays(22, '800041', [
			[9201, 3, 1, '2026-12-20T19:00:00Z'],
			[9202, 3, 2, '2026-12-26T19:00:00Z']
		]),
		'GET /api/v1/my/watched/show/870002': plays(19, '870002', [
			[9301, 13, 1, '2026-10-12T21:00:00Z'],
			[9302, 13, 2, '2026-10-19T21:00:00Z'],
			[9303, 13, 3, '2026-10-26T21:00:00Z'],
			[9304, 13, 4, '2026-11-02T21:00:00Z'],
			[9305, 13, 5, '2026-11-09T21:00:00Z'],
			[9306, 13, 6, '2026-11-16T21:00:00Z'],
			[9307, 13, 7, '2026-11-23T21:00:00Z'],
			[9308, 13, 8, '2026-11-30T21:00:00Z'],
			[9309, 13, 9, '2026-12-24T21:00:00Z']
		]),
		'GET /api/v1/my/watched/show/870001': plays(18, '870001', [
			[9401, 3, 1, '2026-12-12T20:00:00Z'],
			[9402, 3, 2, '2026-12-18T20:00:00Z']
		]),
		'GET /api/v1/my/watched/show/870004': plays(21, '870004', [
			[9501, 10, 9, '2026-12-08T20:00:00Z'],
			[9502, 10, 10, '2026-12-15T20:00:00Z']
		]),
		'GET /api/v1/my/watched/show/870003': plays(20, '870003', [
			[9601, 17, 1, '2026-07-20T20:00:00Z'],
			[9602, 17, 2, '2026-07-27T20:00:00Z'],
			[9603, 17, 3, '2026-08-03T20:00:00Z'],
			[9604, 17, 4, '2026-08-10T20:00:00Z'],
			[9605, 17, 5, '2026-08-17T20:00:00Z'],
			[9606, 17, 6, '2026-12-10T20:00:00Z']
		]),
		'GET /api/v1/my/watched/show/800005': plays(13, '800005', [
			[9701, 2, 8, '2026-11-28T20:00:00Z'],
			[9702, 2, 9, '2026-12-05T20:00:00Z']
		]),
		'GET /api/v1/my/watched/show/800007': plays(23, '800007', [
			[9801, 1, 1, '2026-11-02T20:00:00Z'],
			[9802, 1, 2, '2026-11-02T20:00:00Z'],
			[9803, 1, 3, '2026-11-03T20:00:00Z'],
			[9804, 1, 4, '2026-11-03T20:00:00Z'],
			[9805, 1, 5, '2026-11-04T20:00:00Z'],
			[9806, 1, 6, '2026-11-04T20:00:00Z'],
			[9807, 1, 7, '2026-11-05T20:00:00Z'],
			[9808, 1, 8, '2026-11-05T20:00:00Z'],
			[9809, 1, 9, '2026-11-06T20:00:00Z'],
			[9810, 1, 10, '2026-11-06T20:00:00Z'],
			[9811, 1, 11, '2026-11-07T20:00:00Z'],
			[9812, 1, 12, '2026-11-07T20:00:00Z'],
			[9813, 2, 1, '2026-12-19T20:00:00Z'],
			[9814, 2, 4, '2026-12-19T21:00:00Z'],
			[9815, 2, 5, '2026-12-20T20:00:00Z']
		]),
		// Chernobyl: all five episodes in November, then 1 and 2 again. The
		// newest play is this morning, which is its last watched date.
		'GET /api/v1/my/watched/show/800003': plays(11, '800003', [
			[9901, 1, 1, '2026-11-02T20:00:00Z'],
			[9902, 1, 2, '2026-11-03T20:00:00Z'],
			[9903, 1, 3, '2026-11-04T20:00:00Z'],
			[9904, 1, 4, '2026-11-05T20:00:00Z'],
			[9905, 1, 5, '2026-11-06T20:00:00Z'],
			[9906, 1, 1, '2026-12-27T09:00:00Z'],
			[9907, 1, 2, '2026-12-28T09:00:00Z']
		])
	};

	// The drop behind the Dropped section: P-Valley, dropped this morning.
	const DROPPED_PVALLEY = {
		titles: [{ kind: 'show', tmdb_id: '800005', ref: '', title_id: 13, name: 'P-Valley', year: 2020, poster: pic('s19678-p.jpg'), dropped_at: '2026-12-28T11:30:00Z' }]
	};

	// The answers every state shares.
	const base = {
		'GET /api/v1/my/views': {},
		...WATCHED
	};

	// A drop state: every view reads the before list first, the drop write flips
	// the read to the after list. The write waits until all four views have made
	// their first read, so no first read ever sees the after list.
	function dropping(extra = {}) {
		let dropped = false;
		let reads = 0;
		return {
			...base,
			'GET /api/v1/my/up-next': () => {
				reads += 1;
				return upNext(dropped ? PVALLEY_OUT : SHOWS, { dropped: dropped ? 1 : 0 });
			},
			'PUT /api/v1/my/dropped/show/800005': async () => {
				for (let i = 0; i < 120 && reads < 4; i++) await new Promise((r) => setTimeout(r, 100));
				dropped = true;
				return { kind: 'show', tmdb_id: '800005', ref: '', dropped_at: NOW };
			},
			...extra
		};
	}

	// A bring back state: the section opens on the before list, the delete write
	// flips the read to the list with P-Valley back and no drop.
	function bringingBack(extra = {}) {
		let back = false;
		let reads = 0;
		return {
			...base,
			'GET /api/v1/my/up-next': () => {
				reads += 1;
				return back ? upNext(SHOWS) : upNext(PVALLEY_OUT, { dropped: 1 });
			},
			'GET /api/v1/my/dropped': DROPPED_PVALLEY,
			'DELETE /api/v1/my/dropped/show/800005': async () => {
				for (let i = 0; i < 120 && reads < 4; i++) await new Promise((r) => setTimeout(r, 100));
				back = true;
				return { status: 204 };
			},
			...extra
		};
	}

	// Open the dots menu of one show and wait for its Drop show item.
	const openMenu = (name, scope) => async (page) => {
		const root = scope ? page.locator(scope) : page;
		await root.getByRole('button', { name: `More for ${name}` }).click();
		await page.getByRole('menuitem', { name: 'Drop show' }).waitFor({ state: 'visible', timeout: 15000 });
	};

	// Drop P-Valley from its row menu and wait for the toast.
	const dropRow = (toastText) => async (page) => {
		await page.locator('[data-testid="up-next-row"]', { hasText: 'P-Valley' }).getByRole('button', { name: 'More for P-Valley' }).click();
		await page.getByRole('menuitem', { name: 'Drop show' }).click();
		await page.locator('.toasts > *', { hasText: toastText }).waitFor({ state: 'visible', timeout: 20000 });
		// Park the mouse in the corner, so no picture shows a hover ring that a
		// touch screen cannot produce.
		await page.mouse.move(1, 1);
	};

	return {
		// The dots menu on a list row, after its tick.
		'row-menu': {
			path: '/watch',
			answers: { ...base, 'GET /api/v1/my/up-next': upNext(SHOWS) },
			steps: openMenu('Below Deck')
		},
		// The dots menu on a poster card, at the end of its name line.
		'card-menu': {
			path: '/watch',
			answers: { ...base, 'GET /api/v1/my/up-next': upNext(SHOWS), 'PUT /api/v1/my/views': { ok: true } },
			steps: async (page, view) => {
				if (view.phone) await page.getByRole('button', { name: 'Show as posters' }).click();
				else await page.getByRole('radio', { name: 'Posters' }).click();
				await page.locator('[data-testid="poster-cell"]').first().waitFor({ state: 'visible', timeout: 15000 });
				await openMenu('Squid Game')(page);
			}
		},
		// The dots menu in the header, after the tick. A phone has no header,
		// so the phone picture opens the same menu on the show's row.
		'hero-menu': {
			path: '/watch',
			answers: { ...base, 'GET /api/v1/my/up-next': upNext(SHOWS) },
			steps: async (page, view) => {
				if (view.phone) await openMenu('Only Murders in the Building')(page);
				else await openMenu('Only Murders in the Building', '[data-testid="watch-hero"]')(page);
			}
		},
		// Drop P-Valley from its row: the row leaves at once, the toast offers
		// Undo and the Dropped link appears below the list.
		dropped: {
			path: '/watch',
			notices: true,
			answers: dropping(),
			steps: async (page) => {
				await dropRow('P-Valley dropped')(page);
				await page.evaluate(() => document.querySelector('.dropped-link')?.scrollIntoView({ block: 'center' }));
			}
		},
		// A rejected drop: the row stays and the toast says so.
		'drop-failed': {
			path: '/watch',
			notices: true,
			answers: {
				...base,
				'GET /api/v1/my/up-next': upNext(SHOWS),
				'PUT /api/v1/my/dropped/show/800005': { status: 500, json: { error: 'no' } }
			},
			steps: async (page) => {
				await dropRow('Could not drop P-Valley')(page);
				await page.evaluate(() => {
					const row = [...document.querySelectorAll('[data-testid="up-next-row"]')].find((r) => r.textContent.includes('P-Valley'));
					row?.scrollIntoView({ block: 'center' });
				});
			}
		},
		// The Up next page with the folded Dropped section at its end.
		upnext: {
			path: '/watch/up-next',
			answers: { ...base, 'GET /api/v1/my/up-next': upNext(PVALLEY_OUT, { dropped: 1 }) },
			steps: async (page) => {
				await page.locator('[data-testid="dropped-fold"]').waitFor({ state: 'visible', timeout: 15000 });
				await page.evaluate(() => document.querySelector('[data-testid="dropped-fold"]')?.scrollIntoView({ block: 'center' }));
			}
		},
		// The Dropped section open: P-Valley with its poster, date and Bring back.
		'dropped-open': {
			path: '/watch/up-next?dropped=1',
			answers: {
				...base,
				'GET /api/v1/my/up-next': upNext(PVALLEY_OUT, { dropped: 1 }),
				'GET /api/v1/my/dropped': DROPPED_PVALLEY
			},
			steps: async (page) => {
				await page.locator('[data-testid="dropped-row"]', { hasText: 'P-Valley' }).waitFor({ state: 'visible', timeout: 15000 });
				await page.evaluate(() => document.querySelector('[data-testid="dropped-section"]')?.scrollIntoView({ block: 'center' }));
			}
		},
		// Bring back P-Valley: the row leaves the section, the show returns to
		// Up next and the toast offers Undo.
		'bring-back': {
			path: '/watch/up-next?dropped=1',
			notices: true,
			answers: bringingBack(),
			steps: async (page) => {
				await page.getByRole('button', { name: 'Bring back P-Valley' }).click();
				await page.locator('.toasts > *', { hasText: 'P-Valley is back' }).waitFor({ state: 'visible', timeout: 20000 });
				await page.evaluate(() => {
					const cell = [...document.querySelectorAll('[data-testid="poster-cell"]')].find((c) => c.textContent.includes('P-Valley'));
					cell?.scrollIntoView({ block: 'center' });
				});
				await page.mouse.move(1, 1);
			}
		},
		// Chernobyl watched again: the label on the header and on its row.
		again: {
			path: '/watch',
			answers: { ...base, 'GET /api/v1/my/up-next': upNext(AGAIN_SHOWS) },
			steps: async (page, view) => {
				await page.locator('[data-testid="up-next-row"]', { hasText: 'Chernobyl' }).waitFor({ state: 'visible', timeout: 15000 });
				if (!view.phone) await page.locator('[data-testid="watch-hero"]', { hasText: 'Watching again' }).waitFor({ state: 'visible', timeout: 15000 });
			}
		},
		// The same label on the poster card.
		'again-card': {
			path: '/watch',
			answers: { ...base, 'GET /api/v1/my/up-next': upNext(AGAIN_SHOWS), 'PUT /api/v1/my/views': { ok: true } },
			steps: async (page, view) => {
				if (view.phone) await page.getByRole('button', { name: 'Show as posters' }).click();
				else await page.getByRole('radio', { name: 'Posters' }).click();
				await page.locator('[data-testid="poster-cell"]', { hasText: 'Chernobyl' }).waitFor({ state: 'visible', timeout: 15000 });
				// Put the first group at the top, so its whole first card row shows.
				if (!view.phone) await page.evaluate(() => document.querySelector('[data-testid="watch-group-recent"]')?.scrollIntoView({ block: 'start' }));
				await page.mouse.move(1, 1);
			}
		}
	};
};
