// States of the open favourites screen (phase 013/005).
// Builds on phase 013/003. The clock stands at 28 December 2026, 12:00 UTC.

const IMG = 'http://127.0.0.1:23799/images/w500';

// The totals count the same plays the shows answer of 013/006 lists.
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

// Favourites, newest first. Shows then movies. The newest of each kind is not on
// the server, so every picture shows both marks at once.
const favouritesAnswer = {
	favourites: [
		{ kind: 'show', tmdb_id: '800006', ref: 'tmdb:800006', name: 'Dark', year: 2017, poster: `${IMG}/s70523-p.jpg`, on_server: false, created_at: '2026-12-24T10:00:00Z' },
		{ kind: 'show', tmdb_id: '800001', ref: 'tmdb:800001', title_id: 5, name: 'Severance', year: 2022, poster: `${IMG}/s95396-p.jpg`, on_server: true, created_at: '2026-12-20T10:00:00Z' },
		{ kind: 'show', tmdb_id: '800002', ref: 'tmdb:800002', title_id: 6, name: 'Wednesday', year: 2022, poster: `${IMG}/s119051-p.jpg`, on_server: true, created_at: '2026-12-18T10:00:00Z' },
		{ kind: 'show', tmdb_id: '800041', ref: 'tmdb:800041', title_id: 22, name: 'Squid Game', year: 2021, poster: `${IMG}/s93405-p.jpg`, on_server: true, created_at: '2026-12-15T10:00:00Z' },
		{ kind: 'show', tmdb_id: '800003', ref: 'tmdb:800003', title_id: 11, name: 'Chernobyl', year: 2019, poster: `${IMG}/s87108-p.jpg`, on_server: true, created_at: '2026-12-10T10:00:00Z' },
		{ kind: 'show', tmdb_id: '800004', ref: 'tmdb:800004', title_id: 12, name: 'Only Murders in the Building', year: 2021, poster: `${IMG}/s48830-p.jpg`, on_server: true, created_at: '2026-12-05T10:00:00Z' },
		{ kind: 'show', tmdb_id: '800005', ref: 'tmdb:800005', title_id: 13, name: 'P-Valley', year: 2020, poster: `${IMG}/s19678-p.jpg`, on_server: true, created_at: '2026-11-28T10:00:00Z' },
		{ kind: 'show', tmdb_id: '800007', ref: 'tmdb:800007', name: 'Andor', year: 2022, poster: `${IMG}/s83867-p.jpg`, on_server: false, created_at: '2026-11-12T10:00:00Z' },
		{ kind: 'show', tmdb_id: '800008', ref: 'tmdb:800008', name: 'The Last of Us', year: 2023, poster: `${IMG}/s100088-p.jpg`, on_server: false, created_at: '2026-11-05T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900011', ref: 'tmdb:900011', name: 'Blade Runner 2049', year: 2017, poster: `${IMG}/m335984-p.jpg`, on_server: false, created_at: '2026-12-24T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900002', ref: 'tmdb:900002', title_id: 1, name: 'Interstellar', year: 2014, poster: `${IMG}/m157336-p.jpg`, on_server: true, created_at: '2026-12-22T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900016', ref: 'tmdb:900016', title_id: 2, name: 'Dune', year: 2021, poster: `${IMG}/m438631-p.jpg`, on_server: true, created_at: '2026-12-19T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '970001', ref: 'tmdb:970001', title_id: 15, name: 'The Godfather', year: 1972, poster: `${IMG}/m238-p.jpg`, on_server: true, created_at: '2026-12-16T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900012', ref: 'tmdb:900012', title_id: 9, name: 'Parasite', year: 2019, poster: `${IMG}/m496243-p.jpg`, on_server: true, created_at: '2026-12-12T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900015', ref: 'tmdb:900015', title_id: 10, name: 'Spirited Away', year: 2001, poster: `${IMG}/m129-p.jpg`, on_server: true, created_at: '2026-12-08T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900005', ref: 'tmdb:900005', title_id: 7, name: 'The Matrix', year: 1999, poster: `${IMG}/m603-p.jpg`, on_server: true, created_at: '2026-12-03T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900009', ref: 'tmdb:900009', title_id: 8, name: 'Inception', year: 2010, poster: `${IMG}/m27205-p.jpg`, on_server: true, created_at: '2026-11-26T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '970002', ref: 'tmdb:970002', title_id: 16, name: 'The Shawshank Redemption', year: 1994, poster: `${IMG}/m278-p.jpg`, on_server: true, created_at: '2026-11-22T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900021', ref: 'tmdb:900021', title_id: 3, name: 'Toy Story', year: 1995, poster: `${IMG}/m862-p.jpg`, on_server: true, created_at: '2026-11-18T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900003', ref: 'tmdb:900003', name: 'Pulp Fiction', year: 1994, poster: `${IMG}/m680-p.jpg`, on_server: false, created_at: '2026-11-10T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900006', ref: 'tmdb:900006', name: 'Fight Club', year: 1999, poster: `${IMG}/m550-p.jpg`, on_server: false, created_at: '2026-11-06T10:00:00Z' }
	]
};

// The Kid answer of phase 004: rows above the limit or with an unknown rating are left out.
const kidFavourites = {
	favourites: [
		{ kind: 'show', tmdb_id: '800002', ref: 'tmdb:800002', title_id: 6, name: 'Wednesday', year: 2022, poster: `${IMG}/s119051-p.jpg`, on_server: true, created_at: '2026-12-18T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900015', ref: 'tmdb:900015', title_id: 10, name: 'Spirited Away', year: 2001, poster: `${IMG}/m129-p.jpg`, on_server: true, created_at: '2026-12-08T10:00:00Z' },
		{ kind: 'movie', tmdb_id: '900021', ref: 'tmdb:900021', title_id: 3, name: 'Toy Story', year: 1995, poster: `${IMG}/m862-p.jpg`, on_server: true, created_at: '2026-11-18T10:00:00Z' }
	]
};

const base = {
	'GET /api/v1/my/profile': profileAnswer,
	'GET /api/v1/my/profile-totals': totals,
	'GET /api/v1/my/ratings/still?limit=1': stillAnswer,
	'GET /api/v1/downloads/view?limit=100&rest=0': downloadsAnswer,
	'GET /api/v1/my/favourites': favouritesAnswer
};

// Holds an answer back so the loading marks stay in the picture.
const slow = (answer, ms = 8000) => async () => {
	await new Promise((r) => setTimeout(r, ms));
	return answer;
};

// Writes the mockup answers: a heart removal and its Undo.
const writeAnswers = {
	'DELETE /api/v1/my/favourites/show/800001': { status: 204, json: {} },
	'PUT /api/v1/my/favourites/show/800001': { status: 200, json: {} }
};

// Brings the favourite shelves into view. They stand below the cards.
const toShelves = async (page) => {
	await page.getByRole('heading', { name: 'Favourite TV shows' }).evaluate((el) => el.scrollIntoView({ block: 'start' }));
	await page.waitForTimeout(600);
};

export default () => ({
	filled: {
		path: '/profile',
		answers: base,
		steps: toShelves
	},
	favourites: {
		path: '/profile/favourites',
		answers: base
	},
	'favourites-movies': {
		path: '/profile/favourites?kind=movie',
		answers: base
	},
	'favourites-empty': {
		path: '/profile/favourites',
		answers: { ...base, 'GET /api/v1/my/favourites': { favourites: [] } }
	},
	'favourites-empty-kind': {
		path: '/profile/favourites?kind=movie',
		answers: { ...base, 'GET /api/v1/my/favourites': { favourites: favouritesAnswer.favourites.filter((f) => f.kind === 'show') } }
	},
	loading: {
		path: '/profile/favourites',
		loading: true,
		answers: { ...base, 'GET /api/v1/my/favourites': slow(favouritesAnswer) }
	},
	error: {
		path: '/profile/favourites',
		answers: { ...base, 'GET /api/v1/my/favourites': { status: 500, json: { error: 'no' } } }
	},
	undo: {
		path: '/profile/favourites',
		notices: true,
		answers: { ...base, ...writeAnswers },
		steps: async (page) => {
			await page.getByRole('button', { name: /Take Severance off/ }).first().click();
			// Move the pointer off the grid, or the next heart shows its hover tooltip.
			await page.mouse.move(4, 4);
			await page.waitForTimeout(500);
		}
	},
	kid: {
		path: '/profile/favourites?kind=movie',
		answers: {
			...base,
			'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), max_rating: 'TV-14', role: 'member', perms: ['ask'] }),
			'GET /api/v1/my/favourites': kidFavourites
		}
	},
	ask: {
		path: '/profile/favourites?kind=movie',
		answers: {
			...base,
			'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), role: 'member', perms: ['ask'] })
		},
		steps: async (page) => {
			await page.getByRole('button', { name: 'Download Blade Runner 2049' }).first().click();
			await page.waitForTimeout(800);
		}
	}
});
