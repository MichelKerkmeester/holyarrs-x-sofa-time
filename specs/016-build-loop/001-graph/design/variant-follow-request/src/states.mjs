// States of the follow request forms. The part states open the showcase page
// with one form; the page states open the real Followers page with the form in
// its place. The demo server has no profile routes, so the page states answer
// them here, with the same people the present mockup shows.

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

const requestAnswers = () => ({
	'GET /api/v1/my/profile-visibility/requests': REQUESTS,
	'GET /api/v1/my/profile-visibility/blocks': BLOCKS
});

// The waiting requests sit under the page header; scroll them to the middle so
// they are well in view next to the followers and blocked lists.
const showRequests = async (page) => {
	await page.evaluate(() => {
		document.querySelector('.rq-requests')?.scrollIntoView({ block: 'center' });
	});
	await page.waitForTimeout(400);
};

const part = (v) => ({ path: `/variant-part?v=${v}`, crop: '[data-part]' });
const realPage = (v) => ({
	path: `/settings/profile-visibility/requests?variant=${v}`,
	answers: requestAnswers(),
	steps: showRequests
});

export default () => ({
	'part-now': part('now'),
	'part-A': part('A'),
	'part-B': part('B'),
	'part-C': part('C'),
	'part-D': part('D'),
	'part-E': part('E'),
	'page-A': realPage('A'),
	'page-B': realPage('B'),
	'page-C': realPage('C'),
	'page-D': realPage('D'),
	'page-E': realPage('E')
});
