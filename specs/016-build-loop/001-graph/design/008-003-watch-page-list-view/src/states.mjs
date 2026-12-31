// The states of the Watch page list mockup.
// One source for every picture of this feature: SHOWS holds the made-up watch
// history behind the Up next list. The episode facts (item ids, names, air days,
// slot states, keep flags) come from the demo server's own season answers; the
// watched counts extend the four shows the aired-count mockup drew, so every
// number agrees across the pictures. The clock stands at 28 December 2026, 12:00 UTC.
//
// Picture addresses: the demo server names its pictures on the fake server one port
// above the API port. Poster.svelte draws only https or root-relative sources, so
// every show carries its real poster and backdrop as protocol-relative addresses,
// which the browser resolves to the picture server over plain http.
//
// Every next episode is really wanted and not kept up to date on the demo server,
// so every row offers Download (owner) or Ask (member) and no row shows a busy
// word. Three shows were last watched in November, so the groups of phase 006
// have shows on both sides; the sort order is unchanged.

// title id -> poster file of the demo picture set, for every title the home answer
// names. The menu picture shows the Home page behind the sheet, and its tiles read
// the poster field, which the server leaves empty.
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

// Gives every card of the home answer its real poster, as phase 011 does.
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

	// The home answer of the aired-count mockup (phase 011), so the menu picture
	// tells the same story as its pictures: 660 episodes aired at the viewer's
	// clock, 88 of them on the server.
	function withHomeAired(answer, aired, airedOnDisk) {
		const s = answer?.library?.show;
		if (s) {
			s.aired = aired;
			s.aired_on_disk = airedOnDisk;
			s.on_disk = airedOnDisk;
		}
		return answer;
	}

	const listAnswers = { 'GET /api/v1/my/up-next': upNext(SHOWS) };

	return {
		// The Watch list: seven shows in progress, newest last watched first.
		list: { path: '/watch', answers: listAnswers },
		// The sort pill open: Last watched is the current pick.
		'sort-menu': {
			path: '/watch',
			answers: listAnswers,
			steps: async (page) => {
				await page.getByRole('button', { name: 'Sort: Last watched' }).click();
			}
		},
		// Name picked: the list reads A to Z and the pick saves to the account.
		'sort-name': {
			path: '/watch',
			answers: { ...listAnswers, 'PUT /api/v1/my/views': { ok: true } },
			steps: async (page) => {
				await page.getByRole('button', { name: 'Sort: Last watched' }).click();
				await page.getByRole('menuitemradio', { name: 'Name' }).click();
			}
		},
		// The first read still runs: four placeholder rows.
		loading: {
			path: '/watch',
			answers: { 'GET /api/v1/my/up-next': async () => new Promise(() => {}) },
			loading: true
		},
		// The read failed: the error block with its retry button.
		error: {
			path: '/watch',
			answers: { 'GET /api/v1/my/up-next': { status: 500, json: { error: 'no' } } }
		},
		// Watch history off over a list that still has rows: the note above the list.
		'history-off': {
			path: '/watch',
			answers: { 'GET /api/v1/my/up-next': upNext(SHOWS, { enabled: false }) }
		},
		// No shows, history on and a linked account: what appears here later.
		empty: {
			path: '/watch',
			answers: { 'GET /api/v1/my/up-next': upNext([]) }
		},
		// No shows and no linked account, Trakt or Simkl.
		'not-linked': {
			path: '/watch',
			answers: { 'GET /api/v1/my/up-next': upNext([], { linked: false }) }
		},
		// No shows and watch history off: the owner turned it off.
		'empty-history-off': {
			path: '/watch',
			answers: { 'GET /api/v1/my/up-next': upNext([], { enabled: false, linked: false }) }
		},
		// A Kid account: the same rows, no Download button. The Kid filter runs on
		// the server, so this picture shows the no-Download rule only. The account
		// is the made-up member with an age limit and no manage rights.
		kid: {
			path: '/watch',
			answers: {
				...listAnswers,
				'GET /api/v1/auth/me': async ({ real }) => ({
					...(await real()),
					name: 'demo.member',
					role: 'member',
					perms: ['ask'],
					max_rating: 'PG-13',
					rating_country: 'US'
				})
			}
		},
		// The Watch entry in the menu: the phone Manage sheet, the desktop side bar.
		menu: {
			path: '/',
			answers: {
				'GET /api/v1/home': async ({ real }) =>
					withHomePosters(withHomeAired(await real(), 660, 88), poster)
			},
			steps: async (page, view) => {
				// The phone tab bar's last tab opens the sheet with every place.
				if (view.phone) await page.locator('.ui-tabbar button.tab').last().click();
			}
		}
	};
};
