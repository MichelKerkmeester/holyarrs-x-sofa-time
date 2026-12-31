// States of the feed-entry variants. The variant-part page holds its data in
// local state, so the part states only open the page. The page states answer
// the routes of the following screen, as in phase 015/009.

const FOLLOWING = '/profiles/following';
const PART = '/variant-part';

const IMG = 'http://127.0.0.1:23799/images/w500';
const poster = (file) => `${IMG}/${file}`;

const NIGHTOWL = { handle: 'nightowl', display_name: 'Night Owl', avatar_url: '' };
const RIVER = { handle: 'river', display_name: 'River', avatar_url: '' };
const ADA = { handle: 'ada', display_name: 'Ada', avatar_url: '' };

const ep = (season, from, to) => Array.from({ length: to - from + 1 }, (_, i) => ({ season, episode: from + i }));

// The feed of phase 008, unchanged.
const FEED = {
	items: [
		{ id: '12:show:800001:2:1', person: NIGHTOWL, kind: 'show', tmdb_id: '800001', name: 'Severance', poster_path: poster('s95396-p.jpg'), watched_day: '2026-12-27', episodes: ep(2, 1, 3), episode_count: 3 },
		{ id: '14:show:800008:1:1', person: RIVER, kind: 'show', tmdb_id: '800008', name: 'The Last of Us', poster_path: poster('s100088-p.jpg'), watched_day: '2026-12-27', episodes: ep(1, 1, 5), episode_count: 5 },
		{ id: '15:movie:900011:0:0', person: ADA, kind: 'movie', tmdb_id: '900011', name: 'Blade Runner 2049', poster_path: poster('m335984-p.jpg'), watched_day: '2026-12-26', episodes: [], episode_count: 0 },
		{ id: '12:movie:900016:0:0', person: NIGHTOWL, kind: 'movie', tmdb_id: '900016', name: 'Dune', poster_path: poster('m438631-p.jpg'), watched_day: '2026-12-26', episodes: [], episode_count: 0 },
		{ id: '12:movie:900004:0:0', person: NIGHTOWL, kind: 'movie', tmdb_id: '900004', name: 'Arrival', poster_path: poster('m329865-p.jpg'), watched_day: '2026-12-25', episodes: [], episode_count: 0 }
	],
	next_cursor: '',
	followed: 4
};

// No received recommendations, so the Recommended block stays out of the way.
const NO_RECO = { recommendations: [], next_cursor: '' };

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
		'GET /api/v1/profiles/following': FEED,
		'GET /api/v1/my/recommendations': NO_RECO,
		...QUIET
	};
}

// Scrolls the first feed entry to the top of the screen.
async function scrollToFeed(page) {
	await page.evaluate(() => {
		const el = document.querySelector('.fd-day');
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
	path: `${FOLLOWING}?variant=${v}`,
	answers: pageAnswers(),
	steps: scrollToFeed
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
