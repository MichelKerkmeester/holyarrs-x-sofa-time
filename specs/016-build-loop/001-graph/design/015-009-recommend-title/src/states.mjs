// States of the recommend button, the recommend sheet and the received
// block (phase 015/009). The pages keep the hide button of phase 006 and
// the people row and following feed of phase 008. The demo server has no
// profiles routes, so every state answers them here.
//
// Cast, the same as the earlier phases: I am demo.owner. I follow Night
// Owl, River, Ada and Milo. River, Ada and Milo follow me back, so the
// sheet offers those three. Night Owl asked to follow me and the request
// is still open, so Night Owl is not in the sheet.

const IMG = 'http://127.0.0.1:23799/images';
const poster = (file) => `${IMG}/w500/${file}`;

const P = {
	dune: poster('m438631-p.jpg'),
	bladeRunner: poster('m335984-p.jpg'),
	arrival: poster('m329865-p.jpg'),
	severance: poster('s95396-p.jpg'),
	lastOfUs: poster('s100088-p.jpg')
};

const MOVIE = '/title/movie/900016';
const FOLLOWING = '/profiles/following';

// The visibility answer the recommend button reads for its switch and
// show-people check. Only enabled and show_people are read.
const VIS = {
	level: 'server',
	handle: 'demo-owner',
	enabled: true,
	approve_followers: true,
	show_people: true,
	bio: '',
	can_publish: true,
	parts: { profile: 'everyone', watched: 'followers', ratings: 'only_me', favourites: 'followers', lists: 'followers', title_follows: 'only_me', totals: 'followers' },
	lists: []
};

const HIDDEN_EMPTY = { hidden: [] };

// People I follow who watched Dune. Night Owl watched it on 26 Dec and Milo
// on 20 Dec, both a finished movie. River has not watched it and Ada has it
// on the watchlist, so they are not in this row.
const DUNE_PEOPLE = {
	people: [
		{ handle: 'nightowl', display_name: 'Night Owl', avatar_url: '', watched: true, finished: true, ahead: false, watched_day: '2026-12-26' },
		{ handle: 'milo', display_name: 'Milo', avatar_url: '', watched: true, finished: true, ahead: false, watched_day: '2026-12-20' }
	]
};

// The people who follow me back, with their status on Dune: River has not
// watched it, Ada has it on the watchlist, Milo already watched it.
const RECO_PEOPLE = {
	people: [
		{ handle: 'river', display_name: 'River', avatar_url: '', status: 'not_started' },
		{ handle: 'ada', display_name: 'Ada', avatar_url: '', status: 'watchlist' },
		{ handle: 'milo', display_name: 'Milo', avatar_url: '', status: 'watching' }
	]
};

const PEOPLE_KEY = 'GET /api/v1/my/recommend-people?kind=movie&tmdb_id=900016';

// The feed of phase 008, unchanged. My reach shows every episode.
const ep = (season, from, to) => Array.from({ length: to - from + 1 }, (_, i) => ({ season, episode: from + i }));
const NIGHTOWL = { handle: 'nightowl', display_name: 'Night Owl', avatar_url: '' };
const RIVER = { handle: 'river', display_name: 'River', avatar_url: '' };
const ADA = { handle: 'ada', display_name: 'Ada', avatar_url: '' };

const FEED = {
	items: [
		{ id: '12:show:800001:2:1', person: NIGHTOWL, kind: 'show', tmdb_id: '800001', name: 'Severance', poster_path: P.severance, watched_day: '2026-12-27', episodes: ep(2, 1, 3), episode_count: 3 },
		{ id: '14:show:800008:1:1', person: RIVER, kind: 'show', tmdb_id: '800008', name: 'The Last of Us', poster_path: P.lastOfUs, watched_day: '2026-12-27', episodes: ep(1, 1, 5), episode_count: 5 },
		{ id: '15:movie:900011:0:0', person: ADA, kind: 'movie', tmdb_id: '900011', name: 'Blade Runner 2049', poster_path: P.bladeRunner, watched_day: '2026-12-26', episodes: [], episode_count: 0 },
		{ id: '12:movie:900016:0:0', person: NIGHTOWL, kind: 'movie', tmdb_id: '900016', name: 'Dune', poster_path: P.dune, watched_day: '2026-12-26', episodes: [], episode_count: 0 },
		{ id: '12:movie:900004:0:0', person: NIGHTOWL, kind: 'movie', tmdb_id: '900004', name: 'Arrival', poster_path: P.arrival, watched_day: '2026-12-25', episodes: [], episode_count: 0 }
	],
	next_cursor: 'page-2',
	followed: 4
};

// Received recommendations, newest first. River recommends Severance, Ada
// recommends Blade Runner 2049 and Milo recommends Arrival. In `filled`
// every row is seen. In `unseen` the Severance row is not seen yet.
const recoRows = (severanceSeen) => ({
	recommendations: [
		{ id: 3, from: RIVER, kind: 'show', tmdb_id: '800001', ref: '', name: 'Severance', poster_path: P.severance, created_at: '2026-12-28T09:00:00Z', seen_at: severanceSeen ? '2026-12-28T10:00:00Z' : null },
		{ id: 2, from: ADA, kind: 'movie', tmdb_id: '900011', ref: '', name: 'Blade Runner 2049', poster_path: P.bladeRunner, created_at: '2026-12-27T18:00:00Z', seen_at: '2026-12-27T19:00:00Z' },
		{ id: 1, from: { handle: 'milo', display_name: 'Milo', avatar_url: '' }, kind: 'movie', tmdb_id: '900004', ref: '', name: 'Arrival', poster_path: P.arrival, created_at: '2026-12-27T10:00:00Z', seen_at: '2026-12-27T11:00:00Z' }
	],
	next_cursor: ''
});

// The answers every title page state needs for the earlier phases.
const titleAnswers = (extra = {}) => ({
	'GET /api/v1/my/profile-visibility/hidden-titles': HIDDEN_EMPTY,
	'GET /api/v1/my/profile-visibility': VIS,
	'GET /api/v1/title-people/movie/900016': DUNE_PEOPLE,
	...extra
});

// Opens the sheet from the round Recommend button in the title actions.
async function openSheet(page) {
	await page.getByRole('button', { name: 'Recommend', exact: true }).click();
}

// Picks River and Ada in the sheet.
async function pickTwo(page) {
	await page.getByRole('checkbox', { name: 'River Has not watched it' }).click();
	await page.getByRole('checkbox', { name: 'Ada On the watchlist' }).click();
}

export default () => ({
	title: {
		path: MOVIE,
		answers: titleAnswers()
	},
	'sheet-loading': {
		path: MOVIE,
		loading: true,
		answers: titleAnswers({
			[PEOPLE_KEY]: async () => {
				await new Promise((r) => setTimeout(r, 10000));
				return RECO_PEOPLE;
			}
		}),
		steps: openSheet
	},
	'sheet-nobody': {
		path: MOVIE,
		answers: titleAnswers({ [PEOPLE_KEY]: { people: [] } }),
		steps: openSheet
	},
	'sheet-error': {
		path: MOVIE,
		answers: titleAnswers({ [PEOPLE_KEY]: { status: 500, json: { error: 'no' } } }),
		steps: openSheet
	},
	'sheet-picked': {
		path: MOVIE,
		answers: titleAnswers({ [PEOPLE_KEY]: RECO_PEOPLE }),
		steps: async (page) => {
			await openSheet(page);
			await pickTwo(page);
		}
	},
	'sheet-sending': {
		path: MOVIE,
		loading: true,
		answers: titleAnswers({
			[PEOPLE_KEY]: RECO_PEOPLE,
			'POST /api/v1/profiles/recommend': async () => {
				await new Promise((r) => setTimeout(r, 10000));
				return { sent: 2, skipped: 0 };
			}
		}),
		steps: async (page) => {
			await openSheet(page);
			await pickTwo(page);
			await page.getByRole('button', { name: 'Recommend to 2 people' }).click();
			await page.waitForTimeout(400);
		}
	},
	'sheet-sent': {
		path: MOVIE,
		notices: true,
		answers: titleAnswers({
			[PEOPLE_KEY]: RECO_PEOPLE,
			'POST /api/v1/profiles/recommend': { sent: 2, skipped: 0 }
		}),
		steps: async (page) => {
			await openSheet(page);
			await pickTwo(page);
			await page.getByRole('button', { name: 'Recommend to 2 people' }).click();
			await page.waitForTimeout(800);
		}
	},
	'sheet-fail': {
		path: MOVIE,
		// Milo stops following back while the sheet is open. The send fails and
		// the list comes back without him, so the warning matches the picture.
		answers: (() => {
			let posted = false;
			return titleAnswers({
				[PEOPLE_KEY]: async () => (posted ? { people: RECO_PEOPLE.people.filter((p) => p.handle !== 'milo') } : RECO_PEOPLE),
				'POST /api/v1/profiles/recommend': async () => {
					posted = true;
					return { status: 404, json: { error: 'Profile not found', code: 'profile_not_found' } };
				}
			});
		})(),
		steps: async (page) => {
			await openSheet(page);
			await pickTwo(page);
			await page.getByRole('button', { name: 'Recommend to 2 people' }).click();
			await page.waitForTimeout(800);
		}
	},
	'reco-empty': {
		path: FOLLOWING,
		answers: {
			'GET /api/v1/profiles/following': FEED,
			'GET /api/v1/my/recommendations': { recommendations: [], next_cursor: '' }
		}
	},
	'reco-filled': {
		path: FOLLOWING,
		answers: {
			'GET /api/v1/profiles/following': FEED,
			'GET /api/v1/my/recommendations': recoRows(true)
		}
	},
	'reco-unseen': {
		path: FOLLOWING,
		answers: {
			'GET /api/v1/profiles/following': FEED,
			'GET /api/v1/my/recommendations': recoRows(false)
		}
	},
	kid: {
		path: MOVIE,
		answers: {
			// A Kid account has a max rating and the member role. No button
			// sends a request. The people route answers 404 for a Kid, so the
			// section stays out.
			'GET /api/v1/auth/me': async ({ real }) => {
				const me = await real();
				return { ...me, name: 'demo.member', role: 'member', perms: [], max_rating: '18' };
			},
			'GET /api/v1/my/profile-visibility/hidden-titles': HIDDEN_EMPTY,
			'GET /api/v1/my/profile-visibility': { ...VIS, enabled: false, can_publish: false },
			'GET /api/v1/title-people/movie/900016': { status: 404, json: { error: 'Not found' } }
		}
	}
});
