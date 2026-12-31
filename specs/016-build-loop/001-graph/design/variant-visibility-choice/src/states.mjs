// States of the visibility-choice variants. The variant-part page takes its
// data from local state, so the part states only open the page. The page
// states answer the routes of the settings screen, as in phase 015/015.

const SETTINGS = '/settings/profile-visibility';
const PART = '/variant-part';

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

const REQUESTS = {
	requests: [
		{ user_id: 12, display_name: 'Night Owl', handle: 'nightowl', avatar_url: null, created_at: '2026-12-27T09:00:00Z', followed_by: '', titles_in_common: 12 },
		{ user_id: 13, display_name: 'Puck', handle: 'puck', avatar_url: null, created_at: '2026-12-26T18:30:00Z', followed_by: 'River', titles_in_common: 0 }
	],
	followers: []
};

const SWITCHES = { follow_requests: true, follow_accepted: true, recommendations: true };

// Quiet the other feeds, so no pop-up or badge count covers the page.
const QUIET = {
	'GET /api/v1/messages': { messages: [], unread: 0, waiting: 1, reports_open: 0 },
	'GET /api/v1/needs-decision': { items: [], count: 0 },
	'GET /api/v1/app/update': { on: false, newer: false, latest: '' },
	'GET /api/v1/health/checks': { checks: [] },
	'GET /api/v1/settings/status': { items: [], unset: {}, known: [], metadata_up: true }
};

function pageAnswers() {
	return {
		'GET /api/v1/my/profile-visibility': SERVER,
		'GET /api/v1/settings/profile-visibility': { enabled: true },
		'GET /api/v1/my/profile-visibility/requests': REQUESTS,
		'GET /api/v1/my/profile-messages': { messages: [] },
		'GET /api/v1/my/profile-messages/settings': SWITCHES,
		...QUIET
	};
}

// Scrolls the level choice to the top of the screen.
async function scrollToLevel(page) {
	await page.evaluate(() => {
		const el = document.querySelector('[data-part], .vc-radio-list, .vc-pill-bar, .vc-tiles, .vc-track, .vc-now-cards');
		el?.scrollIntoView({ block: 'start' });
	});
	await page.waitForTimeout(600);
}

const partState = (v) => ({
	path: `${PART}?v=${v}`,
	crop: '[data-part]',
	answers: { ...QUIET }
});

const pageState = (v) => ({
	path: `${SETTINGS}?variant=${v}`,
	answers: pageAnswers(),
	steps: scrollToLevel
});

export default () => ({
	'part-now': partState('now'),
	'part-A': partState('A'),
	'part-B': partState('B'),
	'part-C': partState('C'),
	'part-D': partState('D'),
	'part-E': partState('E'),
	'page-A': pageState('A'),
	'page-B': pageState('B'),
	'page-C': pageState('C'),
	'page-D': pageState('D'),
	'page-E': pageState('E')
});
