// The states of the poster-cell variants mockup.
// One source for every picture: SHOWS holds the eight shows in progress, the
// same data the watch tab mockup uses, so every count, name and date agrees
// across the pictures. Posters are the demo server's own pictures, addressed
// without a scheme so the Poster part draws them over plain http. The tool
// fixes the clock at noon UTC.

export default (run) => {
	const api = new URL(run.url);
	const pic = (f) => `//${api.hostname}:${Number(api.port) + 1}/images/w500/${f}`;
	const wide = (f) => `//${api.hostname}:${Number(api.port) + 1}/images/w1280/${f}`;

	// The eight shows in progress, newest last watched first.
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

	const upNext = (shows, extra = {}) => ({ enabled: true, linked: true, days: 7, dropped: 0, shows, ...extra });

	// The answers every state shares. GET requests without an answer pass
	// through to the demo server, which holds the session, theme and frame data.
	const base = {
		'GET /api/v1/my/views': {},
		'GET /api/v1/my/up-next': upNext(SHOWS),
		'GET /api/v1/downloads/view': { downloads: [] },
		'GET /api/v1/my/lists': { lists: [] },
		'GET /api/v1/my/dropped': { titles: [] },
		'GET /api/v1/my/favourites': { favourites: [] }
	};

	// Scroll one part into the middle of the picture and park the mouse, so no
	// picture shows a hover ring a touch screen cannot produce.
	const showPart = (sel) => async (page) => {
		await page.locator(sel).first().waitFor({ state: 'visible', timeout: 15000 });
		await page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel);
		await page.mouse.move(1, 1);
	};

	// The part states: one variant alone on the variant-part page, cropped to
	// the data-part box. The scroll-through wakes every lazy poster, so the
	// still check sees no loading placeholder left below the fold. loading:
	// true covers the first paint, where offscreen posters still show their
	// placeholder; the scroll-through and the crop load every picture.
	const part = (v) => ({
		path: `/variant-part?v=${v}`,
		answers: base,
		crop: '[data-part]',
		loading: true,
		steps: async (page) => {
			await page.locator('[data-part] [data-testid="poster-cell"]').first().waitFor({ state: 'visible', timeout: 15000 });
			await page.evaluate(async () => {
				const h = document.body.scrollHeight;
				for (let y = 0; y < h; y += 300) {
					window.scrollTo(0, y);
					await new Promise((r) => setTimeout(r, 60));
				}
				window.scrollTo(0, 0);
			});
			await page.mouse.move(1, 1);
		}
	});

	// The page states: the real Watch page with the variant in the grid,
	// scrolled so the cells are well in view. The scroll-through wakes every
	// lazy poster first.
	const pageState = (v) => ({
		path: `/watch?variant=${v}&view=grid`,
		answers: base,
		loading: true,
		steps: async (page, view) => {
			await page.locator('[data-testid="poster-cell"]').first().waitFor({ state: 'visible', timeout: 15000 });
			await page.evaluate(async () => {
				const h = document.body.scrollHeight;
				for (let y = 0; y < h; y += 300) {
					window.scrollTo(0, y);
					await new Promise((r) => setTimeout(r, 60));
				}
			});
			await page.evaluate(() => document.querySelector('[data-testid="poster-cell"]')?.scrollIntoView({ block: 'center' }));
			await page.mouse.move(1, 1);
		}
	});

	return {
		'part-now': part('now'),
		'part-A': part('A'),
		'part-B': part('B'),
		'part-C': part('C'),
		'part-D': part('D'),
		'part-E': part('E'),
		'page-A': pageState('A'),
		'page-B': pageState('B'),
		'page-C': pageState('C'),
		'page-D': pageState('D'),
		'page-E': pageState('E')
	};
};
