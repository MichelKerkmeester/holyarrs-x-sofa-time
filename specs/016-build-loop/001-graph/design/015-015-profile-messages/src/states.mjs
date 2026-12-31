// States of the profile messages in the bell and the three switches
// (phase 015/015). The settings page keeps the followers row of phase 007.
// The demo server has no profiles routes, so every state answers them here.
//
// The three messages are this person's own story from the earlier phases:
// Night Owl asked to follow me (phase 007), Ada recommended Blade Runner
// 2049 (phase 009, same day and hour) and River accepted my request.
//
// The bell panel of the pictures has a solid background instead of the real
// app's blurred one. The picture browser drops the blur, and the page words
// would shine through the rows. The panel file under src/app/ carries the change.

const SETTINGS = '/settings/profile-visibility';

// My own visibility answer, from phase 003 and 007.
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

const NO_PEOPLE = { ...SERVER, show_people: false };
const KID = { ...SERVER, can_publish: false };

// Two people want to follow me, as in phase 007.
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

// The three kinds of message, newest first. All unread.
const MESSAGES = {
	messages: [
		{ id: 13, kind: 'follow_request', from: { handle: 'nightowl', display_name: 'Night Owl' }, title: null, created_at: '2026-12-28T09:30:00Z', read_at: null },
		{ id: 12, kind: 'recommended', from: { handle: 'ada', display_name: 'Ada' }, title: { kind: 'movie', tmdb_id: '900011', ref: '', name: 'Blade Runner 2049' }, created_at: '2026-12-27T18:00:00Z', read_at: null },
		{ id: 11, kind: 'follow_accepted', from: { handle: 'river', display_name: 'River' }, title: null, created_at: '2026-12-27T10:00:00Z', read_at: null }
	]
};

const SWITCHES_ON = { follow_requests: true, follow_accepted: true, recommendations: true };
const SWITCHES_OFF = { follow_requests: true, follow_accepted: true, recommendations: false };

// The states quiet the other feeds, so the panel shows only these rows and no
// other alert or dot shows. The demo server has its own alerts, which are not
// part of this story.
const QUIET = {
	'GET /api/v1/messages': { messages: [], unread: 0, waiting: 1, reports_open: 0 },
	'GET /api/v1/needs-decision': { items: [], count: 0 },
	'GET /api/v1/app/update': { on: false, newer: false, latest: '' },
	'GET /api/v1/health/checks': { checks: [] },
	'GET /api/v1/settings/status': { items: [], unset: {}, known: [], metadata_up: true }
};

// The answers every settings page state needs.
function pageAnswers(visibility, messages, switches) {
	return {
		'GET /api/v1/my/profile-visibility': visibility,
		'GET /api/v1/settings/profile-visibility': { enabled: true },
		'GET /api/v1/my/profile-visibility/requests': REQUESTS,
		'GET /api/v1/my/profile-messages': messages,
		'GET /api/v1/my/profile-messages/settings': switches
	};
}

// Opens the bell panel. On a phone the sidebar is hidden, so the click goes
// through the DOM; the panel itself is the real phone sheet.
async function openBell(page, view) {
	if (view.phone) await page.evaluate(() => document.querySelector('.alerts-bell')?.click());
	else await page.locator('.alerts-bell').click();
}

// Scrolls the switches card to the middle of the screen.
async function scrollToCard(page) {
	await page.evaluate(() => document.querySelector('[data-testid="message-switches"]')?.scrollIntoView({ block: 'center' }));
	// Let the scroll settle before the picture.
	await page.waitForTimeout(600);
}

export default () => ({
	'bell-empty': {
		path: SETTINGS,
		answers: {
			...pageAnswers(SERVER, { messages: [] }, SWITCHES_ON),
			...QUIET,
			'POST /api/v1/my/profile-messages/read': {}
		},
		steps: openBell
	},
	'bell-unread': {
		path: SETTINGS,
		answers: {
			...pageAnswers(SERVER, async () => {
				// Late enough that the panel is open when the rows arrive.
				await new Promise((r) => setTimeout(r, 4000));
				return MESSAGES;
			}, SWITCHES_ON),
			...QUIET,
			'POST /api/v1/my/profile-messages/read': {}
		},
		steps: async (page, view) => {
			await openBell(page, view);
			// Wait for the rows, so the picture shows them with their new ring
			// and not the empty panel from before they arrive.
			await page.getByText('Night Owl wants to follow you').first().waitFor({ timeout: 20000 });
		}
	},
	'bell-read': {
		path: SETTINGS,
		answers: {
			...pageAnswers(SERVER, MESSAGES, SWITCHES_ON),
			...QUIET,
			'POST /api/v1/my/profile-messages/read': {}
		},
		steps: async (page, view) => {
			await openBell(page, view);
			await page.waitForTimeout(600);
		}
	},
	// The settings states answer no messages and quiet the other feeds, so the
	// pictures show the card and not pop-ups or badge counts from other feeds.
	'settings-on': {
		path: SETTINGS,
		answers: { ...pageAnswers(SERVER, { messages: [] }, SWITCHES_ON), ...QUIET },
		steps: scrollToCard
	},
	'settings-off': {
		path: SETTINGS,
		answers: { ...pageAnswers(SERVER, { messages: [] }, SWITCHES_OFF), ...QUIET },
		steps: scrollToCard
	},
	'settings-saving': {
		path: SETTINGS,
		answers: {
			...pageAnswers(SERVER, { messages: [] }, SWITCHES_OFF),
			...QUIET,
			'PUT /api/v1/my/profile-messages/settings': async () => {
				await new Promise((r) => setTimeout(r, 10000));
				return SWITCHES_ON;
			}
		},
		steps: async (page) => {
			await scrollToCard(page);
			await page.getByRole('checkbox', { name: 'Recommendations' }).click();
			await page.waitForTimeout(400);
		}
	},
	'settings-failed': {
		path: SETTINGS,
		notices: true,
		answers: {
			...pageAnswers(SERVER, { messages: [] }, SWITCHES_OFF),
			...QUIET,
			'PUT /api/v1/my/profile-messages/settings': { status: 500, json: { error: 'no' } }
		},
		steps: async (page) => {
			await scrollToCard(page);
			await page.getByRole('checkbox', { name: 'Recommendations' }).click();
			await page.waitForTimeout(800);
		}
	},
	// The card while its switches are still loading, and when the read fails.
	'settings-loading': {
		path: SETTINGS,
		loading: true,
		answers: {
			...pageAnswers(SERVER, { messages: [] }, SWITCHES_ON),
			...QUIET,
			'GET /api/v1/my/profile-messages/settings': async () => {
				await new Promise((r) => setTimeout(r, 10000));
				return SWITCHES_ON;
			}
		},
		steps: scrollToCard
	},
	'settings-error': {
		path: SETTINGS,
		answers: {
			...pageAnswers(SERVER, { messages: [] }, SWITCHES_ON),
			...QUIET,
			'GET /api/v1/my/profile-messages/settings': { status: 500, json: { error: 'no' } }
		},
		steps: scrollToCard
	},
	'settings-kid': {
		path: SETTINGS,
		answers: {
			...pageAnswers(KID, { messages: [] }, SWITCHES_ON),
			...QUIET,
			// A Kid account is a member with a max rating, as in phase 009.
			// The frame shows the member tabs and no Manage. The feed and the card stay out.
			'GET /api/v1/auth/me': async ({ real }) => {
				const me = await real();
				return { ...me, name: 'demo.member', role: 'member', perms: [], max_rating: '18' };
			}
		}
	},
	'settings-nopeople': {
		path: SETTINGS,
		// With show people off the message answer is empty and the card is out.
		answers: { ...pageAnswers(NO_PEOPLE, { messages: [] }, SWITCHES_ON), ...QUIET },
		steps: async (page) => {
			await page.evaluate(() => {
				// The card title, now that the switch keeps only its hint line.
				const els = [...document.querySelectorAll('h2')];
				els.find((el) => el.textContent === 'Show other people in HolyArrs')?.scrollIntoView({ block: 'center' });
			});
			await page.waitForTimeout(600);
		}
	}
});
