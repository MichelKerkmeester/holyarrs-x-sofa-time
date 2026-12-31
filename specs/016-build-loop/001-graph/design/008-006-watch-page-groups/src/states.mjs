// The states of the Watch page groups mockup: the hero, the two groups, the
// Up next page and the owner's split days control.
// One source for every picture of this feature: SHOWS holds the made-up watch
// history behind the Up next list, copied unchanged from the list mockup so
// every number agrees across the pictures. The episode facts (item ids, names,
// air days, slot states, keep flags) come from the demo server's own season
// answers. The clock stands at 28 December 2026, 12:00 UTC.
//
// Picture addresses: the demo server names its pictures on the fake server one
// port above the API port. Poster.svelte draws only https or root-relative
// sources, so every show carries its real poster as a protocol-relative
// address, which the browser resolves to the picture server over plain http.
//
// Every next episode is really wanted and not kept up to date on the demo
// server, so the data says so. Three shows were last watched in November, so
// the two groups have shows on both sides; the sort order is unchanged.

export default (run) => {
	const api = new URL(run.url);
	const pic = (size, file) => `//${api.hostname}:${Number(api.port) + 1}/images/${size}/${file}`;
	const poster = (file) => pic('w500', file);
	const backdrop = (file) => pic('w1280', file);

	const SHOWS = [
		{
			title_id: 12,
			tmdb_id: '800004',
			name: 'Only Murders in the Building',
			year: 2021,
			poster: poster('s48830-p.jpg'),
			backdrop: backdrop('s48830-b0.jpg'),
			logo: null,
			genres: ['Comedy', 'Crime', 'Mystery'],
			single_season: false,
			next: { item_id: 102, season: 6, episode: 4, tmdb_season: 6, tmdb_episode: 4, name: 'Doubles', air_date: '2026-12-15T01:00:00Z', state: 'wanted', keep_up_to_date: false },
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
			poster: poster('s93405-p.jpg'),
			backdrop: backdrop('s93405-b.jpg'),
			logo: null,
			genres: ['Action & Adventure', 'Mystery', 'Drama'],
			single_season: false,
			next: { item_id: 742, season: 3, episode: 3, tmdb_season: 3, tmdb_episode: 3, name: "It's Not Your Fault", air_date: '2025-06-27T01:00:00Z', state: 'wanted', keep_up_to_date: false },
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
			poster: poster('s2900-p.jpg'),
			backdrop: backdrop('s2900-b0.jpg'),
			logo: null,
			genres: ['Drama', 'Travel'],
			single_season: false,
			next: { item_id: 401, season: 13, episode: 10, tmdb_season: 13, tmdb_episode: 10, name: 'Nauti Boys', air_date: '2026-12-14T01:00:00Z', state: 'wanted', keep_up_to_date: false },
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
			poster: poster('s80035-p.jpg'),
			backdrop: backdrop('s80035-b0.jpg'),
			logo: null,
			genres: ['Comedy'],
			single_season: false,
			next: { item_id: 175, season: 3, episode: 3, tmdb_season: 3, tmdb_episode: 3, name: 'Cobra', air_date: '2026-12-18T01:00:00Z', state: 'wanted', keep_up_to_date: false },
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
			poster: poster('s12135-p.jpg'),
			backdrop: backdrop('s12135-b0.jpg'),
			logo: null,
			genres: ['DIY'],
			single_season: false,
			next: { item_id: 719, season: 11, episode: 1, tmdb_season: 11, tmdb_episode: 1, name: 'House Full of Memories', air_date: '2026-12-27T01:00:00Z', state: 'wanted', keep_up_to_date: false },
			left: 1,
			watched: 144,
			total: 145,
			last_watched_at: '2026-11-20T20:00:00Z'
		},
		{
			title_id: 20,
			tmdb_id: '870003',
			name: 'Expedition Unknown',
			year: 2015,
			poster: poster('s612-p.jpg'),
			backdrop: backdrop('s612-b0.jpg'),
			logo: null,
			genres: ['Adventure', 'Mystery', 'History'],
			single_season: false,
			next: { item_id: 568, season: 17, episode: 7, tmdb_season: 17, tmdb_episode: 7, name: 'Chasing Civil War Gold', air_date: '2026-08-12T01:00:00Z', state: 'wanted', keep_up_to_date: false },
			left: 1,
			watched: 160,
			total: 161,
			last_watched_at: '2026-11-12T20:00:00Z'
		},
		{
			title_id: 13,
			tmdb_id: '800005',
			name: 'P-Valley',
			year: 2020,
			poster: poster('s19678-p.jpg'),
			backdrop: backdrop('s19678-b0.jpg'),
			logo: null,
			genres: ['Drama', 'Crime'],
			single_season: false,
			next: { item_id: 127, season: 3, episode: 1, tmdb_season: 3, tmdb_episode: 1, name: 'Stack City', air_date: '2026-12-04T01:00:00Z', state: 'wanted', keep_up_to_date: false },
			left: 5,
			watched: 18,
			total: 23,
			last_watched_at: '2026-11-02T20:00:00Z'
		}
	];

	const upNext = (shows, extra = {}) => ({ enabled: true, linked: true, days: 30, shows, ...extra });

	const listAnswers = { 'GET /api/v1/my/up-next': upNext(SHOWS) };

	return {
		// The Watch page grid: the hero and the two groups with counts on desktop,
		// the flat grid with View all on a phone.
		'watch-grid': { path: '/watch?view=grid', answers: listAnswers },
		// The Watch page list: the hero on desktop, the flat list on both views.
		'watch-list': { path: '/watch', answers: listAnswers },
		// The Up next page: crumbs, heading, search, sort and filter on desktop;
		// the phone header, folded groups, four columns and the search at the bottom.
		'up-next': { path: '/watch/up-next', answers: listAnswers },
		// The filter open: the popover with the split days control on desktop,
		// the sheet with the server state and genre on a phone.
		'filter-open': {
			path: '/watch/up-next',
			answers: listAnswers,
			steps: async (page, view) => {
				if (view.phone) await page.locator('.phone-head').getByRole('button', { name: 'Filter' }).click();
				else await page.locator('.head.wide-only').getByRole('button', { name: 'Filter' }).click();
			}
		},
		// The owner saves 7 days: the groups regroup at once. The control stands in
		// the Filter popover on desktop and in the "…" sheet on a phone.
		'days-saved': {
			path: '/watch/up-next',
			answers: {
				...listAnswers,
				'PUT /api/v1/settings/up-next': ({ body }) => {
					const b = typeof body === 'function' ? body() : body;
					return { days: b?.days ?? 7 };
				}
			},
			steps: async (page, view) => {
				if (view.phone) {
					await page.locator('.phone-head').getByRole('button', { name: 'More options' }).click();
					await page.locator('dialog[open]').getByTestId('watch-split-days').fill('7');
					await page.locator('dialog[open]').getByTestId('watch-split-save').click();
				} else {
					await page.locator('.head.wide-only').getByRole('button', { name: 'Filter' }).click();
					await page.locator('.ui-pop').getByTestId('watch-split-days').fill('7');
					await page.locator('.ui-pop').getByTestId('watch-split-save').click();
				}
				await page.waitForTimeout(500);
			}
		},
		// A member reads the split days but cannot change them: the read-only line
		// stands where the owner's input stands.
		'member-days': {
			path: '/watch/up-next',
			answers: {
				...listAnswers,
				'GET /api/v1/auth/me': async ({ real }) => ({
					...(await real()),
					name: 'demo.member',
					role: 'member',
					perms: ['ask']
				})
			},
			steps: async (page, view) => {
				if (view.phone) await page.locator('.phone-head').getByRole('button', { name: 'More options' }).click();
				else await page.locator('.head.wide-only').getByRole('button', { name: 'Filter' }).click();
			}
		},
		// A search that matches nothing: the no-match line with Clear filters.
		'search-none': {
			path: '/watch/up-next',
			answers: listAnswers,
			steps: async (page, view) => {
				if (view.phone) await page.locator('.phone-search input').fill('zzz');
				else await page.locator('.head .search input').fill('zzz');
				await page.waitForTimeout(300);
			}
		}
	};
};
