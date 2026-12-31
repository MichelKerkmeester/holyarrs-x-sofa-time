// States of the same-server profile page (phase 015/004).
// The page calls GET /api/v1/profiles/{handle}. The demo server has no
// such route, so every state answers it here.

const IMG = 'http://127.0.0.1:23799/images';

const poster = (file) => `${IMG}/w500/${file}`;
const backdrop = (file) => `${IMG}/w1280/${file}`;

// Posters of the demo server titles used below.
const P = {
	dune: poster('m438631-p.jpg'),
	bladeRunner: poster('m335984-p.jpg'),
	arrival: poster('m329865-p.jpg'),
	severance: poster('s95396-p.jpg'),
	lastOfUs: poster('s100088-p.jpg'),
	andor: poster('s83867-p.jpg'),
	interstellar: poster('m157336-p.jpg'),
	oppenheimer: poster('m872585-p.jpg'),
	wednesday: poster('s119051-p.jpg'),
	duneTwo: poster('m693134-p.jpg')
};

const FULL = {
	handle: 'nightowl',
	display_name: 'Night Owl',
	avatar_url: '',
	cover: { kind: 'movie', tmdb_id: 900016, backdrop: backdrop('m438631-b.jpg') },
	bio: 'Films and shows, mostly at night.',
	approve_followers: true,
	visible_parts: ['profile', 'watched', 'favourites', 'lists', 'totals'],
	totals: { episodes: 142, movies: 37, hours: 212 },
	watched: {
		recent: [
			{ kind: 'movie', tmdb_id: 900016, title: 'Dune', day: '26 Dec', poster: P.dune, on_server: true },
			{ kind: 'movie', tmdb_id: 900004, title: 'Arrival', day: '25 Dec', poster: P.arrival, on_server: true },
			{ kind: 'show', tmdb_id: 800007, title: 'Andor', day: '24 Dec', poster: P.andor, on_server: true, season: 2, episode: 1 },
			{ kind: 'movie', tmdb_id: 900002, title: 'Interstellar', day: '22 Dec', poster: P.interstellar, on_server: false }
		],
		watching: [
			{ tmdb_id: 800001, title: 'Severance', poster: P.severance, season: 2, episode: 3, watched: 3, aired: 10 },
			{ tmdb_id: 800008, title: 'The Last of Us', poster: P.lastOfUs, season: 1, episode: 5, watched: 5, aired: 9 }
		]
	},
	favourites: [
		{ kind: 'movie', tmdb_id: 900011, name: 'Blade Runner 2049', year: 2017, poster: P.bladeRunner, on_server: true },
		{ kind: 'movie', tmdb_id: 900004, name: 'Arrival', year: 2016, poster: P.arrival, on_server: true },
		{ kind: 'show', tmdb_id: 800001, name: 'Severance', year: 2022, poster: P.severance, on_server: true },
		{ kind: 'movie', tmdb_id: 900016, name: 'Dune', year: 2021, poster: P.dune, on_server: true }
	],
	lists: [
		{ list_id: 2, name: 'Friday films', kind: 'custom', audience: 'everyone', count: 8, posters: [P.dune, P.arrival, P.bladeRunner] },
		{ list_id: 3, name: 'Slow burns', kind: 'custom', audience: 'everyone', count: 5, posters: [P.severance, P.andor, P.lastOfUs] }
	],
	in_common: {
		watched_both: 12,
		favourites_both: 3,
		titles: [
			{ kind: 'movie', tmdb_id: 900016, title: 'Dune', year: 2021, poster: P.dune },
			{ kind: 'movie', tmdb_id: 900004, title: 'Arrival', year: 2016, poster: P.arrival },
			{ kind: 'show', tmdb_id: 800001, title: 'Severance', year: 2022, poster: P.severance },
			{ kind: 'movie', tmdb_id: 900011, title: 'Blade Runner 2049', year: 2017, poster: P.bladeRunner },
			{ kind: 'show', tmdb_id: 800008, title: 'The Last of Us', year: 2023, poster: P.lastOfUs },
			{ kind: 'movie', tmdb_id: 900002, title: 'Interstellar', year: 2014, poster: P.interstellar }
		]
	}
};

// A profile with only the profile part open: header and in-common, nothing else.
const HEADER_ONLY = {
	handle: 'nightowl',
	display_name: 'Night Owl',
	avatar_url: '',
	bio: '',
	approve_followers: true,
	visible_parts: ['profile'],
	in_common: { watched_both: 0, favourites_both: 0, titles: [] }
};

export default () => ({
	found: {
		path: '/profiles/nightowl',
		answers: {
			'GET /api/v1/profiles/nightowl': FULL
		}
	},
	nothingopen: {
		path: '/profiles/nightowl',
		answers: {
			'GET /api/v1/profiles/nightowl': HEADER_ONLY
		}
	},
	notfound: {
		path: '/profiles/nightowl',
		answers: {
			'GET /api/v1/profiles/nightowl': { status: 404, json: { error: 'Profile not found', code: 'profile_not_found' } }
		}
	},
	error: {
		path: '/profiles/nightowl',
		answers: {
			'GET /api/v1/profiles/nightowl': { status: 500, json: { error: 'no' } }
		}
	},
	loading: {
		path: '/profiles/nightowl',
		loading: true,
		answers: {
			'GET /api/v1/profiles/nightowl': async () => {
				await new Promise((r) => setTimeout(r, 10000));
				return FULL;
			}
		}
	}
});
