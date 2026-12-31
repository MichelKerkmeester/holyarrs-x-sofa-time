// States of the follow requests and privacy screens (phase 015/007).
// The profile page calls GET /api/v1/profiles/{handle}. The requests page
// calls GET /api/v1/my/profile-visibility/requests and .../blocks. The demo
// server has no such routes, so every state answers them here.

const IMG = 'http://127.0.0.1:23799/images';

const poster = (file) => `${IMG}/w500/${file}`;
const backdrop = (file) => `${IMG}/w1280/${file}`;

const P = {
	dune: poster('m438631-p.jpg'),
	bladeRunner: poster('m335984-p.jpg'),
	arrival: poster('m329865-p.jpg'),
	severance: poster('s95396-p.jpg'),
	lastOfUs: poster('s100088-p.jpg'),
	andor: poster('s83867-p.jpg'),
	interstellar: poster('m157336-p.jpg')
};

// The profile of phase 004, with the follow fields of this phase added.
// Night Owl is user 12 everywhere.
function profile(followState) {
	return {
		user_id: 12,
		handle: 'nightowl',
		display_name: 'Night Owl',
		avatar_url: '',
		cover: { kind: 'movie', tmdb_id: 900016, backdrop: backdrop('m438631-b.jpg') },
		bio: 'Films and shows, mostly at night.',
		approve_followers: true,
		follow_state: followState,
		followers: 12,
		following: 4,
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
}

// Two people want to follow me. Night Owl watched 12 titles I also watched.
// Puck is followed by River, who I follow.
const REQUESTS = {
	requests: [
		{ user_id: 12, display_name: 'Night Owl', handle: 'nightowl', avatar_url: null, created_at: '2026-12-27T09:00:00Z', followed_by: '', titles_in_common: 12 },
		{ user_id: 13, display_name: 'Puck', handle: 'puck', avatar_url: null, created_at: '2026-12-26T18:30:00Z', followed_by: 'River', titles_in_common: 0 }
	],
	followers: [
		{ user_id: 14, display_name: 'River', handle: 'river', avatar_url: null, created_at: '2026-12-20T10:00:00Z' },
		{ user_id: 15, display_name: 'Ada', handle: 'ada', avatar_url: null, created_at: '2026-12-18T10:00:00Z' },
		{ user_id: 16, display_name: 'Milo', handle: 'milo', avatar_url: null, created_at: '2026-12-15T10:00:00Z' }
	]
};

const BLOCKS = {
	blocks: [{ user_id: 17, display_name: 'Gus', handle: 'gus', avatar_url: null, created_at: '2026-12-10T10:00:00Z' }]
};

const EMPTY_REQUESTS = { requests: [], followers: [] };
const EMPTY_BLOCKS = { blocks: [] };

// My own visibility answer for the settings state, from phase 003.
const SERVER = {
	level: 'server',
	handle: 'demo-owner',
	enabled: true,
	approve_followers: true,
	show_people: true,
	bio: '',
	can_publish: true,
	parts: {
		profile: 'this_server',
		watched: 'only_me',
		ratings: 'only_me',
		favourites: 'this_server',
		lists: 'only_me',
		title_follows: 'only_me',
		totals: 'this_server'
	},
	lists: [
		{ list_id: 1, name: 'Watchlist', kind: 'watchlist', audience: 'only_me' },
		{ list_id: 2, name: 'Friday films', kind: 'custom', audience: 'this_server' }
	]
};

const profileAnswers = (state) => ({
	'GET /api/v1/profiles/nightowl': profile(state)
});

const requestAnswers = (req = REQUESTS, blocks = BLOCKS) => ({
	'GET /api/v1/my/profile-visibility/requests': req,
	'GET /api/v1/my/profile-visibility/blocks': blocks
});

export default () => ({
	profile: {
		path: '/profiles/nightowl',
		answers: profileAnswers('none')
	},
	'profile-requested': {
		path: '/profiles/nightowl',
		answers: profileAnswers('pending')
	},
	'profile-following': {
		path: '/profiles/nightowl',
		answers: profileAnswers('approved')
	},
	'profile-menu': {
		path: '/profiles/nightowl',
		answers: profileAnswers('none'),
		steps: async (page) => {
			await page.getByRole('button', { name: 'Options for Night Owl' }).click();
			await page.waitForTimeout(400);
		}
	},
	requests: {
		path: '/settings/profile-visibility/requests',
		answers: requestAnswers()
	},
	'requests-empty': {
		path: '/settings/profile-visibility/requests',
		answers: requestAnswers(EMPTY_REQUESTS, EMPTY_BLOCKS)
	},
	'requests-loading': {
		path: '/settings/profile-visibility/requests',
		loading: true,
		answers: {
			'GET /api/v1/my/profile-visibility/requests': async () => {
				await new Promise((r) => setTimeout(r, 10000));
				return REQUESTS;
			}
		}
	},
	'requests-error': {
		path: '/settings/profile-visibility/requests',
		answers: {
			'GET /api/v1/my/profile-visibility/requests': { status: 500, json: { error: 'no' } }
		}
	},
	'requests-menu': {
		path: '/settings/profile-visibility/requests',
		answers: requestAnswers(),
		steps: async (page) => {
			await page.getByRole('button', { name: 'Options for River' }).click();
			await page.waitForTimeout(400);
		}
	},
	'requests-block': {
		path: '/settings/profile-visibility/requests',
		answers: requestAnswers(),
		steps: async (page, view) => {
			await page.getByRole('button', { name: 'Options for River' }).click();
			await page.waitForTimeout(400);
			if (view.phone) {
				await page.getByRole('button', { name: /^Block/ }).click();
			} else {
				await page.getByRole('menuitem', { name: /^Block/ }).click();
			}
			await page.waitForTimeout(500);
		}
	},
	'requests-report': {
		path: '/settings/profile-visibility/requests',
		answers: requestAnswers(),
		steps: async (page, view) => {
			await page.getByRole('button', { name: 'Options for River' }).click();
			await page.waitForTimeout(400);
			if (view.phone) {
				await page.getByRole('button', { name: /^Report profile/ }).click();
			} else {
				await page.getByRole('menuitem', { name: /^Report profile/ }).click();
			}
			await page.waitForTimeout(500);
			await page.getByRole('radio', { name: 'Spam or advertising' }).click();
			await page.waitForTimeout(300);
		}
	},
	settings: {
		path: '/settings/profile-visibility',
		answers: {
			'GET /api/v1/my/profile-visibility': SERVER,
			'GET /api/v1/settings/profile-visibility': { enabled: true },
			'GET /api/v1/my/profile-visibility/requests': REQUESTS
		},
		// The Followers row stands low on the page. On the phone it would sit
		// behind the tab bar, so scroll it to the middle of the screen.
		steps: async (page, view) => {
			if (!view.phone) return;
			await page.evaluate(() => {
				document.querySelector('.followers-row')?.scrollIntoView({ block: 'center' });
			});
			await page.waitForTimeout(400);
		}
	}
});
