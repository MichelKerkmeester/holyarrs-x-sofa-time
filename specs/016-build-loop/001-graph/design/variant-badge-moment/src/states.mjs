// The states of the badge moment variants mockup.
// The part states show one form alone on the part page, cropped to its box.
// The page states open the form in its real place on the /profile page of the
// present mockup, with the one-badge message open over it. The clock of the
// pictures stands at 28 December 2026, 12:00 UTC.
// Posters and backdrops come from the demo server's own lookup answers,
// derived here at run time, so no address of this machine is written down.
// Accounts and facts are made up and stay the same in every picture: Maya
// (demo.owner), 186 films, 184 episodes, 448 hours, level 8 (Regular), 23 of
// 60 badges. The news of the page states is one new badge, Old favourite,
// reached Dec 20, 2026.

export default (run) => {
	// Sign-in stays in memory. The demo server is only read, never written.
	let cookieP = null;
	const cookie = () => {
		if (!cookieP) {
			cookieP = (async () => {
				const r = await fetch(`${run.url}/api/v1/auth/login`, {
					method: 'POST',
					headers: { 'content-type': 'application/json' },
					body: JSON.stringify({ name: run.user, password: run.password })
				});
				if (!r.ok) throw new Error(`demo sign-in failed: ${r.status}`);
				return (r.headers.get('set-cookie') ?? '').split(';')[0];
			})();
		}
		return cookieP;
	};
	const demoGet = async (path) => {
		const r = await fetch(`${run.url}${path}`, { headers: { cookie: await cookie() } });
		if (!r.ok) throw new Error(`demo GET ${path}: ${r.status}`);
		return r.json();
	};
	const lookCache = new Map();
	const lookup = (kind, term) => {
		const key = `${kind}:${term}`;
		if (!lookCache.has(key)) {
			lookCache.set(key, demoGet(`/api/v1/${kind === 'movie' ? 'titles' : 'shows'}/lookup?term=${encodeURIComponent(term)}`));
		}
		return lookCache.get(key);
	};
	const findMovie = async (name) => {
		const a = await lookup('movie', name);
		const m = (a.movies ?? []).find((x) => x.name === name);
		if (!m) throw new Error(`no demo movie called ${name}`);
		return m;
	};
	const findShow = async (name) => {
		const a = await lookup('show', name);
		const s = (a.shows ?? []).find((x) => x.name === name);
		if (!s) throw new Error(`no demo show called ${name}`);
		return s;
	};
	const find = (kind, name) => (kind === 'movie' ? findMovie(name) : findShow(name));

	// Two favourites the demo lookup never answers. Their poster files stand in
	// the demo title setup, and the image origin comes from a lookup that does
	// answer, so no address of this machine is written down here.
	const posterFile = { '970001': 'm238-p.jpg', '970002': 'm278-p.jpg' };
	let originP = null;
	const imageOrigin = () => {
		if (!originP) {
			originP = (async () => new URL((await findMovie('Interstellar')).poster).origin)();
		}
		return originP;
	};
	const posterOf = async (kind, name, tmdb_id) => {
		const t = await find(kind, name).catch(() => null);
		if (t?.poster) return t.poster;
		const file = posterFile[tmdb_id];
		if (!file) throw new Error(`no demo ${kind} called ${name}`);
		return `${await imageOrigin()}/images/w500/${file}`;
	};

	// The made-up numbers of the present mockup: 184 episodes over 8 shows, 186 films.
	const totals = { enabled: true, linked: true, movies: 186, shows: 8, episodes: 184, rewatches: 12, minutes: 26880 };
	const profileAnswer = { display_name: 'Maya', username: 'demo.owner', language: '', opens_on: 'home' };
	const stillAnswer = { enabled: true, linked: true, items: [], total: 31, complete: true };

	const downloadRow = {
		id: 1, state: 'downloading', label: 'Downloading', text: '40% done.', progress: 0.4, speed: 1048576,
		active: true, phase: 'downloading', name: 'Squid.Game.S01.1080p.WEB-DL.H264-LAB', title_id: 22,
		title: 'Squid Game', year: 2021, version: 'Main', downloader: 'Lab qBittorrent', size: 4000000000,
		started_at: '2026-12-28T10:00:00Z', updated_at: '2026-12-28T11:55:00Z', can_act: true, kind: 'show',
		episodes: [
			{ slot_id: 724, season: 1, episode: 1, label: 'S01E01', name: 'Red Light, Green Light', state: 'downloading' },
			{ slot_id: 725, season: 1, episode: 2, label: 'S01E02', name: 'Hell', state: 'downloading' }
		]
	};
	const downloadsAnswer = { downloads: [downloadRow] };

	// The favourites of the present mockup, newest first, with the posters the
	// demo server's own lookups answer.
	const favouriteRows = [
		['show', '800006', 'Dark', 2017, false, '2026-12-24T10:00:00Z', null],
		['show', '800001', 'Severance', 2022, true, '2026-12-20T10:00:00Z', 5],
		['show', '800002', 'Wednesday', 2022, true, '2026-12-18T10:00:00Z', 6],
		['show', '800041', 'Squid Game', 2021, true, '2026-12-15T10:00:00Z', 22],
		['show', '800003', 'Chernobyl', 2019, true, '2026-12-10T10:00:00Z', 11],
		['show', '800004', 'Only Murders in the Building', 2021, true, '2026-12-05T10:00:00Z', 12],
		['show', '800005', 'P-Valley', 2020, true, '2026-11-28T10:00:00Z', 13],
		['show', '800007', 'Andor', 2022, false, '2026-11-12T10:00:00Z', null],
		['show', '800008', 'The Last of Us', 2023, false, '2026-11-05T10:00:00Z', null],
		['movie', '900011', 'Blade Runner 2049', 2017, false, '2026-12-24T10:00:00Z', null],
		['movie', '900002', 'Interstellar', 2014, true, '2026-12-22T10:00:00Z', 1],
		['movie', '900016', 'Dune', 2021, true, '2026-12-19T10:00:00Z', 2],
		['movie', '970001', 'The Godfather', 1972, true, '2026-12-16T10:00:00Z', 15],
		['movie', '900012', 'Parasite', 2019, true, '2026-12-12T10:00:00Z', 9],
		['movie', '900015', 'Spirited Away', 2001, true, '2026-12-08T10:00:00Z', 10],
		['movie', '900005', 'The Matrix', 1999, true, '2026-12-03T10:00:00Z', 7],
		['movie', '900009', 'Inception', 2010, true, '2026-11-26T10:00:00Z', 8],
		['movie', '970002', 'The Shawshank Redemption', 1994, true, '2026-11-22T10:00:00Z', 16],
		['movie', '900021', 'Toy Story', 1995, true, '2026-11-18T10:00:00Z', 3],
		['movie', '900003', 'Pulp Fiction', 1994, false, '2026-11-10T10:00:00Z', null],
		['movie', '900006', 'Fight Club', 1999, false, '2026-11-06T10:00:00Z', null]
	];
	let favouritesP = null;
	const favouritesAnswer = () => {
		if (!favouritesP) {
			favouritesP = (async () => ({
				favourites: await Promise.all(
					favouriteRows.map(async ([kind, tmdb_id, name, year, on_server, created_at, title_id]) => {
						const poster = await posterOf(kind, name, tmdb_id);
						return { kind, tmdb_id, ref: `tmdb:${tmdb_id}`, title_id, name, year, poster, on_server, created_at };
					})
				)
			}))();
		}
		return favouritesP;
	};

	// The TV shows of the present mockup, with the posters of the same lookups.
	const showRows = [
		['800001', 'Severance', 2022, 5, 'in_progress', 11, 19, 8, 2, { season: 2, episode: 3, on_server: true, state: 'available' }, null, true, '2026-12-27T20:00:00Z'],
		['800006', 'Dark', 2017, null, 'in_progress', 10, 26, 16, 3, { season: 2, episode: 1, on_server: false, state: 'missing' }, null, false, '2026-12-22T20:00:00Z'],
		['800004', 'Only Murders in the Building', 2021, 12, 'waiting', 55, 55, 0, 6, null, { season: 6, episode: 6, air_day: '2026-12-29' }, true, '2026-12-20T20:00:00Z'],
		['800005', 'P-Valley', 2020, 13, 'waiting', 23, 23, 0, 3, null, { season: 3, episode: 6, air_day: '2027-01-01' }, true, '2026-12-18T20:00:00Z'],
		['800008', 'The Last of Us', 2023, null, 'waiting', 16, 16, 0, 2, null, null, false, '2026-12-16T20:00:00Z'],
		['800003', 'Chernobyl', 2019, 11, 'finished', 5, 5, 0, 1, null, null, true, '2026-12-14T20:00:00Z'],
		['800007', 'Andor', 2022, null, 'finished', 24, 24, 0, 2, null, null, false, '2026-12-10T20:00:00Z'],
		['870004', 'Home Town', 2017, null, 'dropped', 40, 145, 105, 11, null, null, false, '2026-11-20T20:00:00Z']
	];
	let showsP = null;
	const showsAnswer = () => {
		if (!showsP) {
			showsP = (async () => ({
				enabled: true,
				linked: true,
				shows: await Promise.all(
					showRows.map(async ([tmdb_id, name, year, title_id, group, watched, total, left, seasons, next, upcoming, on_server, last_watched_at]) => {
						const poster = await posterOf('show', name, tmdb_id);
						return {
							key: `show:${tmdb_id}`, tmdb_id, ref: `tmdb:${tmdb_id}`, title_id, name, year, poster,
							group, watched, total, left, seasons, next, upcoming, on_server, last_watched_at
						};
					})
				)
			}))();
		}
		return showsP;
	};

	// The profile settings of the present mockup: the cover is the backdrop of
	// Severance, and the cover choices are favourites with a backdrop.
	const coverRows = [
		['show', '800006', 'Dark'],
		['movie', '900011', 'Blade Runner 2049'],
		['movie', '900002', 'Interstellar'],
		['show', '800001', 'Severance'],
		['movie', '900016', 'Dune']
	];
	let settingsP = null;
	const settingsAnswer = () => {
		if (!settingsP) {
			settingsP = (async () => {
				const severance = await findShow('Severance');
				return {
					favourites: true,
					shared_lists: true,
					totals: false,
					activity: false,
					scores: false,
					cover: { kind: 'show', tmdb_id: '800001' },
					cover_url: severance.backdrop ?? '',
					cover_choices: await Promise.all(
						coverRows.map(async ([kind, tmdb_id, name]) => {
							const t = await find(kind, name);
							return { kind, tmdb_id, name, backdrop: t.backdrop ?? '' };
						})
					)
				};
			})();
		}
		return settingsP;
	};

	// The badge table of phase 013/010: family, then its goals in rising order.
	const badgeTable = [
		['episodes', [1, 25, 100, 250, 500, 1000, 2500, 5000, 10000, 20000]],
		['movies', [1, 10, 25, 50, 100, 250, 500, 1000, 2000]],
		['started', [1, 5, 25, 50, 100, 250]],
		['finished', [1, 5, 10, 25, 50, 100]],
		['again', [1, 10, 50, 100, 500]],
		['scores', [1, 10, 50, 100, 250, 1000]],
		['lists', [1, 3, 10, 25]],
		['favourites', [1, 10, 25]],
		['hours', [10, 100, 500, 1000, 2500, 5000]],
		['months', [1, 6, 12, 36, 60]]
	];

	// The answer badges: every goal of every family with its count, in table order.
	function badgesOf(counts) {
		const out = [];
		for (const [family, goals] of badgeTable) {
			const current = counts[family] ?? 0;
			for (const goal of goals) out.push({ id: `${family}.${goal}`, family, goal, current, earned: current >= goal });
		}
		return out;
	}

	const earnedOf = (badges) => badges.filter((b) => b.earned).length;

	// Maya's counts agree with her totals and her lists, as phase 010 draws them:
	// 184 episodes, 186 films, 8 shows started, 2 finished, 12 rewatches, 14 scores,
	// 1 own list without the Watchlist, 21 favourites, 448 hours and 14 months with a play.
	const mayaCounts = { episodes: 184, movies: 186, started: 8, finished: 2, again: 12, scores: 14, lists: 1, favourites: 21, hours: 448, months: 14 };

	// The day each earned badge was reached, from the record that reached its
	// goal. First shelf has no date: it was reached before dates were kept.
	const reachedOn = {
		'episodes.1': '2025-11-05T20:00:00Z',
		'episodes.25': '2026-02-10T20:00:00Z',
		'episodes.100': '2026-12-01T20:00:00Z',
		'movies.1': '2025-11-05T20:00:00Z',
		'movies.10': '2025-12-12T20:00:00Z',
		'movies.25': '2026-04-15T20:00:00Z',
		'movies.50': '2026-08-28T20:00:00Z',
		'movies.100': '2026-12-08T20:00:00Z',
		'started.1': '2025-11-05T20:00:00Z',
		'started.5': '2026-06-18T20:00:00Z',
		'finished.1': '2026-12-10T20:00:00Z',
		'again.1': '2026-03-15T20:00:00Z',
		'again.10': '2026-12-20T20:00:00Z',
		'scores.1': '2025-12-01T20:00:00Z',
		'scores.10': '2026-11-25T20:00:00Z',
		'lists.1': '',
		'favourites.1': '2025-11-08T20:00:00Z',
		'favourites.10': '2026-12-05T20:00:00Z',
		'hours.10': '2025-11-20T20:00:00Z',
		'hours.100': '2026-11-20T20:00:00Z',
		'months.1': '2025-11-05T20:00:00Z',
		'months.6': '2026-04-10T20:00:00Z',
		'months.12': '2026-10-10T20:00:00Z'
	};

	// The level of 013/010 over the same counts: 556 points, level 8 (Regular) at
	// 48 percent of the way to level 9, 23 badges of 60, reached Dec 22, 2026.
	const mayaBadges = badgesOf(mayaCounts).map((b) => (b.earned ? { ...b, reached_on: reachedOn[b.id] ?? '' } : b));
	const levelAnswer = { enabled: true, level: 8, next: 9, points: 556, percent: 48, rank: 'regular', earned: earnedOf(mayaBadges), total: 60, partial: false, reached_on: '2026-12-22T20:00:00Z', badges: mayaBadges };

	// The frame reads that light the dot: clean unless a state asks for a reason.
	const cleanFrame = {
		'GET /api/v1/messages': { messages: [], unread: 0 },
		'GET /api/v1/needs-decision': { items: [], count: 0 },
		'GET /api/v1/settings/status': { items: [], unset: {}, known: [] }
	};

	const base = {
		'GET /api/v1/my/profile': profileAnswer,
		'GET /api/v1/my/profile-totals': totals,
		'GET /api/v1/my/ratings/still?limit=1': stillAnswer,
		'GET /api/v1/downloads/view?limit=100&rest=0': downloadsAnswer,
		'GET /api/v1/my/favourites': async () => favouritesAnswer(),
		'GET /api/v1/my/shows': async () => showsAnswer(),
		'GET /api/v1/my/level': levelAnswer,
		'GET /api/v1/my/profile-settings': async () => settingsAnswer(),
		// The badge message mounts in the layout on every page, so every state answers the check.
		'POST /api/v1/my/level/check': { news: null },
		'GET /api/v1/my/level/settings': { enabled: true },
		...cleanFrame
	};

	// Waits for the badge message to open over the page.
	const waitDialog = async (page) => {
		await page.locator('dialog[open]').waitFor({ timeout: 8000 });
		await page.waitForTimeout(400);
	};

	// The news of the page states: one new badge over /profile, with its day.
	const oneBadge = { news: { summary: false, badges: [{ id: 'again.10', reached_on: '2026-12-20T20:00:00Z' }], level: null, count: 1 } };

	const letters = ['A', 'B', 'C', 'D', 'E'];

	const partState = (v) => ({
		path: `/variant-part?v=${v}`,
		answers: { 'POST /api/v1/my/level/check': { news: null }, ...cleanFrame },
		crop: '[data-part]'
	});

	const pageState = (v) => ({
		path: `/profile?variant=${v}`,
		answers: { ...base, 'POST /api/v1/my/level/check': oneBadge },
		steps: waitDialog
	});

	return {
		'part-now': partState('now'),
		...Object.fromEntries(letters.map((v) => [`part-${v}`, partState(v)])),
		...Object.fromEntries(letters.map((v) => [`page-${v}`, pageState(v)]))
	};
};
