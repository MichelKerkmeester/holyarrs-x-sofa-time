// The states of the Watch page tick mockup.
// One source for every picture of this feature: SHOWS holds the made-up watch
// history behind the Up next list and WATCHED the plays behind the earlier
// episode question, so every count, name and date agrees across the pictures.
// Posters and backdrops are the demo server's own pictures, addressed without
// a scheme so the Poster part draws them over plain http. The tool fixes the
// clock at noon UTC.

const NOW = '2026-12-28T12:00:00Z';

export default (run) => {
	const api = new URL(run.url);
	const pic = (f) => `//${api.hostname}:${Number(api.port) + 1}/images/w500/${f}`;
	const wide = (f) => `//${api.hostname}:${Number(api.port) + 1}/images/w1280/${f}`;

	// The eight shows in progress, newest last watched first. Andor joins the
	// seven the list view mockup drew: its own marks make a show appear that no
	// linked server knows about, and its skipped episodes feed the question.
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

	// The split days setting is a week, so both groups have shows.
	const upNext = (shows, extra = {}) => ({ enabled: true, linked: true, days: 7, shows, ...extra });

	// One show swapped for its row after a tick.
	const swap = (shows, id, patch) => shows.map((s) => (s.title_id === id ? { ...s, ...patch } : s));

	// Below Deck after S13 E10 is marked: the next episode is S13 E11.
	const AFTER_BELOW = swap(SHOWS, 19, {
		next: { item_id: 402, season: 13, episode: 11, tmdb_season: 13, tmdb_episode: 11, name: 'New Sheriff on Deck', air_date: '2026-12-21T01:00:00Z', state: 'wanted', keep_up_to_date: true },
		left: 2,
		watched: 196,
		last_watched_at: NOW
	});
	// Only Murders after S6 E4 is marked: the next episode is S6 E5.
	const AFTER_OMITB = swap(SHOWS, 12, {
		next: { item_id: 103, season: 6, episode: 5, tmdb_season: 6, tmdb_episode: 5, name: 'Forced Perspective', air_date: '2026-12-22T01:00:00Z', state: 'wanted', keep_up_to_date: true },
		left: 1,
		watched: 54,
		last_watched_at: NOW
	});
	// P-Valley after S3 E1 is marked: the next episode is S3 E2.
	const AFTER_PVALLEY = swap(SHOWS, 13, {
		next: { item_id: 128, season: 3, episode: 2, tmdb_season: 3, tmdb_episode: 2, name: 'Monster', air_date: '2026-12-04T01:00:00Z', state: 'wanted', keep_up_to_date: true },
		left: 4,
		watched: 19,
		last_watched_at: NOW
	});
	// Home Town after S11 E1 is marked: no aired episode follows, so the row leaves.
	const AFTER_HOMETOWN = SHOWS.filter((s) => s.title_id !== 21);

	// The plays behind the earlier episode question, one answer per show. The
	// newest play of each show carries its last watched date, so the dates agree.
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
		// Andor: all of season 1, then season 2 episodes 1, 4 and 5. Episodes 2
		// and 3 are skipped, so the tick on episode 6 asks about them.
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
		])
	};

	// The answers every state shares.
	const base = {
		'GET /api/v1/my/views': {},
		...WATCHED
	};

	// A tick state: every view reads the before list first, the mark write flips
	// the read to the after list. The write waits until all four views have made
	// their first read, so no first read ever sees the after list.
	function ticking(after, extra = {}) {
		let marked = false;
		let reads = 0;
		return {
			...base,
			'GET /api/v1/my/up-next': () => {
				reads += 1;
				return upNext(marked ? after : SHOWS);
			},
			'POST /api/v1/my/plays': async () => {
				for (let i = 0; i < 120 && reads < 4; i++) await new Promise((r) => setTimeout(r, 100));
				marked = true;
				return { ids: [901], watched_at: NOW };
			},
			...extra
		};
	}

	// The tick of one row, then a wait for its toast and a scroll back to the top.
	const tickRow = (name, toastText) => async (page) => {
		await page.locator('[data-testid="up-next-row"]', { hasText: name }).getByTestId('play-tick').click();
		await page.locator('.toasts > *', { hasText: toastText }).waitFor({ state: 'visible', timeout: 20000 });
		// The click may have scrolled the row into view; show the page from the top.
		await page.evaluate(() => window.scrollTo(0, 0));
		// Park the mouse in the corner, so no picture shows a hover ring that a
		// touch screen cannot produce.
		await page.mouse.move(1, 1);
	};

	return {
		// The list view before any tick: the header show, the rows and their ticks.
		list: {
			path: '/watch',
			answers: { ...base, 'GET /api/v1/my/up-next': upNext(SHOWS) }
		},
		// The poster grid before any tick: two groups with counts on desktop,
		// one flat grid on a phone.
		grid: {
			path: '/watch',
			answers: { ...base, 'GET /api/v1/my/up-next': upNext(SHOWS), 'PUT /api/v1/my/views': { ok: true } },
			steps: async (page, view) => {
				if (view.phone) await page.getByRole('button', { name: 'Show as posters' }).click();
				else await page.getByRole('radio', { name: 'Posters' }).click();
				await page.locator('[data-testid="poster-cell"]').first().waitFor({ state: 'visible', timeout: 15000 });
			}
		},
		// A tick on the Below Deck row: the row moves to the top, its next episode
		// advances and the toast offers Undo.
		'after-row': {
			path: '/watch',
			notices: true,
			answers: ticking(AFTER_BELOW),
			steps: tickRow('Below Deck', 'Below Deck S13 E10')
		},
		// A tick on a poster card on desktop. A phone card carries no tick, so
		// the phone picture ticks the same show on its row in the list view.
		'after-card': {
			path: '/watch',
			notices: true,
			answers: ticking(AFTER_PVALLEY, { 'PUT /api/v1/my/views': { ok: true } }),
			steps: async (page, view) => {
				if (view.phone) {
					await tickRow('P-Valley', 'P-Valley S3 E1')(page);
					return;
				}
				await page.getByRole('radio', { name: 'Posters' }).click();
				await page.locator('[data-testid="poster-cell"]').first().waitFor({ state: 'visible', timeout: 15000 });
				await page.locator('[data-testid="poster-cell"]', { hasText: 'P-Valley' }).getByTestId('play-tick').click();
				await page.locator('.toasts > *', { hasText: 'P-Valley S3 E1' }).waitFor({ state: 'visible', timeout: 20000 });
				// The click scrolled the card into view; put the group heading back on top.
				await page.evaluate(() => document.querySelector('[data-testid="watch-group-recent"]')?.scrollIntoView({ block: 'start' }));
				await page.mouse.move(1, 1);
			}
		},
		// A tick on the header show on desktop. A phone has no header, so the
		// phone picture ticks the same show on its row.
		'after-hero': {
			path: '/watch',
			notices: true,
			answers: ticking(AFTER_OMITB),
			steps: async (page, view) => {
				if (view.phone) {
					await tickRow('Only Murders', 'Only Murders in the Building S6 E4')(page);
					return;
				}
				await page.locator('[data-testid="watch-hero"]').getByTestId('play-tick').click();
				await page.locator('.toasts > *', { hasText: 'Only Murders in the Building S6 E4' }).waitFor({ state: 'visible', timeout: 20000 });
				await page.mouse.move(1, 1);
			}
		},
		// The tick on Andor asks about the skipped episodes 2 and 3 first.
		question: {
			path: '/watch',
			answers: { ...base, 'GET /api/v1/my/up-next': upNext(SHOWS) },
			steps: async (page) => {
				await page.locator('[data-testid="up-next-row"]', { hasText: 'Andor' }).getByTestId('play-tick').click();
				await page.locator('dialog[open]').waitFor({ state: 'visible', timeout: 20000 });
			}
		},
		// A rejected mark: the row goes back to its old place and counts.
		failed: {
			path: '/watch',
			notices: true,
			answers: {
				...base,
				'GET /api/v1/my/up-next': upNext(SHOWS),
				'POST /api/v1/my/plays': { status: 500, json: { error: 'no' } }
			},
			steps: tickRow('Squid Game', 'Could not mark Squid Game watched')
		},
		// The last aired episode ticked: no episode follows, so the row leaves.
		'last-episode': {
			path: '/watch',
			notices: true,
			answers: ticking(AFTER_HOMETOWN),
			steps: tickRow('Home Town', 'Home Town S11 E1')
		},
		// A Kid account: the same rows and ticks, no Download action. The Kid
		// filter runs on the server, so the rows stay the made-up ones.
		kid: {
			path: '/watch',
			answers: {
				...base,
				'GET /api/v1/my/up-next': upNext(SHOWS),
				'GET /api/v1/auth/me': async ({ real }) => ({
					...(await real()),
					name: 'demo.member',
					role: 'member',
					perms: ['ask'],
					max_rating: 'PG-13',
					rating_country: 'US'
				})
			}
		}
	};
};
