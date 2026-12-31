// The states of the Download, Ask and panel mockup: the actions on rows, cards
// and the hero, the bulk banner and the running downloads panel.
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
// server, so the data says so. The downloading state shows the moment after a
// press, where Only Murders is already fetching. Three shows were last watched
// in November, so the two groups have shows on both sides; the sort order is
// unchanged.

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

	// The row that a press of Download on Only Murders leaves on the server:
	// one episode, its next one, in the shape of the demo server's own rows.
	// The server holds no such row, so this state answers the downloads read
	// with the server's own rows plus this one.
	const omDownload = {
		id: 2,
		state: 'downloading',
		label: 'Downloading',
		text: '25% done.',
		progress: 0.25,
		phase: 'downloading',
		name: 'Only.Murders.in.the.Building.S06.1080p.WEB-DL.H264-LAB',
		title_id: 12,
		title: 'Only Murders in the Building',
		year: 2021,
		kind: 'show',
		slot_state: 'downloading',
		episodes: [{ slot_id: 102, season: 6, episode: 4, label: 'S06E04', name: 'Doubles', state: 'downloading' }]
	};

	const upNext = (shows, extra = {}) => ({ enabled: true, linked: true, days: 30, shows, ...extra });

	const listAnswers = { 'GET /api/v1/my/up-next': upNext(SHOWS) };

	return {
		// The Watch list as the owner: Download on every row and the running
		// downloads panel beside the list (below it on a phone, scrolled into
		// view). The downloads answer is the demo server's own: one moving row,
		// Squid Game season 1.
		'watch-list': {
			path: '/watch',
			answers: listAnswers,
			steps: async (page, view) => {
				if (view.phone) await page.locator('[data-testid="watch-downloads-panel"]').scrollIntoViewIfNeeded();
			}
		},
		// The Watch grid as the owner: Download on the hero and under every card.
		'watch-grid': {
			path: '/watch?view=grid',
			answers: listAnswers,
			steps: async (page, view) => {
				if (view.phone) await page.locator('[data-testid="watch-downloads-panel"]').scrollIntoViewIfNeeded();
			}
		},
		// The Up next page as the owner: the bulk banner for the seven missing
		// next episodes, Download under the desktop cards, words only on a phone.
		'up-next': { path: '/watch/up-next', answers: listAnswers },
		// The moment after the owner pressed Download on Only Murders: its next
		// episode is now fetching. The header carries the downloading line, the
		// row reads Downloading with no button, and the panel holds two rows.
		// The phone keeps the top of the list, where the row word changed.
		'downloading': {
			path: '/watch',
			answers: {
				'GET /api/v1/my/up-next': upNext(
					SHOWS.map((s) => (s.title_id === 12 ? { ...s, next: { ...s.next, state: 'downloading' } } : s))
				),
				'GET /api/v1/downloads/view': async ({ real }) => {
					const r = await real();
					return { ...r, downloads: [...(r?.downloads ?? []), omDownload] };
				}
			}
		},
		// A member with the ask permission: Ask on every row, no Download, and no
		// panel because the member's own downloads answer holds no moving row.
		'member-list': {
			path: '/watch',
			answers: {
				...listAnswers,
				'GET /api/v1/downloads/view': { downloads: [] },
				'GET /api/v1/auth/me': async ({ real }) => ({
					...(await real()),
					name: 'demo.member',
					role: 'member',
					perms: ['ask']
				})
			}
		},
		// The same member on the grid: Ask on the hero and under every card.
		'member-grid': {
			path: '/watch?view=grid',
			answers: {
				...listAnswers,
				'GET /api/v1/downloads/view': { downloads: [] },
				'GET /api/v1/auth/me': async ({ real }) => ({
					...(await real()),
					name: 'demo.member',
					role: 'member',
					perms: ['ask']
				})
			}
		},
		// The member presses Ask on the first row: the button reads Asked until
		// the page opens again. The title read is the demo server's own answer.
		'member-asked': {
			path: '/watch',
			answers: {
				...listAnswers,
				'GET /api/v1/downloads/view': { downloads: [] },
				'POST /api/v1/asks': { ask: {}, joined: false, already: false },
				'GET /api/v1/auth/me': async ({ real }) => ({
					...(await real()),
					name: 'demo.member',
					role: 'member',
					perms: ['ask']
				})
			},
			steps: async (page) => {
				await page.locator('[data-testid="up-next-row"]').first().getByRole('button', { name: /^Ask for Only Murders/ }).click();
				await page.waitForTimeout(600);
			}
		},
		// The member on the Up next page: Ask under the desktop cards, no bulk
		// banner because the banner is for managers only.
		'member-up-next': {
			path: '/watch/up-next',
			answers: {
				...listAnswers,
				'GET /api/v1/auth/me': async ({ real }) => ({
					...(await real()),
					name: 'demo.member',
					role: 'member',
					perms: ['ask']
				})
			}
		}
	};
};
