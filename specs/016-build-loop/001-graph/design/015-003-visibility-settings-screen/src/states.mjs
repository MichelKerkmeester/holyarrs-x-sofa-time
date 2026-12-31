// States of the visibility settings screen (phase 015/003).
// The page calls GET /api/v1/my/profile-visibility and, for the owner,
// GET /api/v1/settings/profile-visibility. Writes are answered here too,
// so nothing reaches the shared demo server.

const ALL_ONLY_ME = {
	profile: 'only_me',
	watched: 'only_me',
	ratings: 'only_me',
	favourites: 'only_me',
	lists: 'only_me',
	title_follows: 'only_me',
	totals: 'only_me'
};

function visibility(over) {
	return {
		level: 'private',
		handle: '',
		enabled: false,
		approve_followers: true,
		show_people: true,
		bio: '',
		can_publish: true,
		parts: { ...ALL_ONLY_ME },
		lists: [],
		...over
	};
}

const PRIVATE = visibility({});

const SERVER = visibility({
	level: 'server',
	handle: 'nightowl',
	enabled: true,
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
});

const PUBLIC = visibility({
	level: 'public',
	handle: 'nightowl',
	enabled: true,
	bio: 'Films and shows, mostly at night.',
	parts: {
		profile: 'everyone',
		watched: 'followers',
		ratings: 'only_me',
		favourites: 'everyone',
		lists: 'everyone',
		title_follows: 'followers',
		totals: 'everyone'
	},
	lists: [
		{ list_id: 1, name: 'Watchlist', kind: 'watchlist', audience: 'only_me' },
		{ list_id: 2, name: 'Friday films', kind: 'custom', audience: 'everyone' },
		{ list_id: 3, name: 'Slow burns', kind: 'custom', audience: 'everyone' }
	]
});

const KID = visibility({ can_publish: false });

function answersFor(v, ownerEnabled = true) {
	return {
		'GET /api/v1/my/profile-visibility': v,
		'GET /api/v1/settings/profile-visibility': { enabled: ownerEnabled },
		'GET /api/v1/my/profile-visibility/handle/suggestion': { handle: 'nightowl' },
		'PUT /api/v1/my/profile-visibility/level': v,
		'PUT /api/v1/my/profile-visibility/options': v,
		'PUT /api/v1/my/profile-visibility/handle': v,
		'PUT /api/v1/my/profile-visibility/parts/favourites': v,
		'PUT /api/v1/my/profile-visibility/parts/totals': v,
		'PUT /api/v1/my/profile-visibility/parts/watched': v,
		'PUT /api/v1/my/profile-visibility/parts/ratings': v,
		'PUT /api/v1/my/profile-visibility/parts/title_follows': v,
		'PUT /api/v1/my/profile-visibility/parts/lists': v,
		'PUT /api/v1/my/profile-visibility/lists/1': v,
		'PUT /api/v1/my/profile-visibility/lists/2': v,
		'PUT /api/v1/my/profile-visibility/lists/3': v,
		'PUT /api/v1/settings/profile-visibility': { enabled: ownerEnabled },
		'DELETE /api/v1/my/profile-visibility': { status: 204, json: {} }
	};
}

export default () => ({
	private: {
		path: '/settings/profile-visibility',
		answers: answersFor(PRIVATE)
	},
	server: {
		path: '/settings/profile-visibility',
		answers: answersFor(SERVER)
	},
	public: {
		path: '/settings/profile-visibility',
		answers: answersFor(PUBLIC)
	},
	'public-parts': {
		path: '/settings/profile-visibility',
		answers: answersFor(PUBLIC),
		// The part rows with the four audience choices stand low on the page.
		// On the phone they would sit behind the tab bar, so scroll them into view.
		steps: async (page, view) => {
			if (!view.phone) return;
			await page.evaluate(() => {
				document.querySelector('.who-heading')?.scrollIntoView({ block: 'start' });
			});
			await page.waitForTimeout(400);
		}
	},
	handle: {
		path: '/settings/profile-visibility',
		answers: {
			...answersFor(PRIVATE),
			'GET /api/v1/my/profile-visibility/handle/check?handle=nightowl': { handle: 'nightowl', available: true, code: '' }
		},
		steps: async (page) => {
			await page.getByRole('radio', { name: /Public/ }).click();
			await page.waitForTimeout(500);
		}
	},
	goprivate: {
		path: '/settings/profile-visibility',
		answers: answersFor(PUBLIC),
		steps: async (page) => {
			await page.getByRole('radio', { name: /Private/ }).click();
			await page.waitForTimeout(500);
		}
	},
	loading: {
		path: '/settings/profile-visibility',
		loading: true,
		answers: {
			'GET /api/v1/my/profile-visibility': async () => {
				await new Promise((r) => setTimeout(r, 10000));
				return PRIVATE;
			}
		}
	},
	error: {
		path: '/settings/profile-visibility',
		answers: {
			'GET /api/v1/my/profile-visibility': { status: 500, json: { error: 'no' } }
		}
	},
	featureoff: {
		path: '/settings/profile-visibility',
		answers: {
			'GET /api/v1/my/profile-visibility': { status: 404, json: { error: 'Public profiles are switched off', code: 'feature_off' } },
			'GET /api/v1/settings/profile-visibility': { enabled: false },
			'PUT /api/v1/settings/profile-visibility': { enabled: false }
		}
	},
	kid: {
		path: '/settings/profile-visibility',
		answers: {
			...answersFor(KID),
			// A Kid account is a member with a max rating, as in phase 009.
			// The frame shows the member tabs and no Manage.
			'GET /api/v1/auth/me': async ({ real }) => {
				const me = await real();
				return { ...me, name: 'demo.member', role: 'member', perms: [], max_rating: '18' };
			}
		}
	}
});
