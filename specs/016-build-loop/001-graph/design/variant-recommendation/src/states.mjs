// The states of the recommendation variants. part-now and part-A to part-E
// crop the box of the part page, which holds one form alone and the states
// that matter under it. page-A to page-E show the real Following page with
// one form in the place of the present block, scrolled so the block is well
// in view and its full list open (the sheet for the forms that use one, the
// opened list in the page flow for the form that opens in place). One dataset
// feeds every picture, so the same title, count and sender read the same
// everywhere. The clock of the tool stands at 28 December 2026, 12:00 UTC.

const IMG = 'http://127.0.0.1:23799/images/w500';
const poster = (file) => `${IMG}/${file}`;

const P = {
	severance: poster('s95396-p.jpg'),
	bladeRunner: poster('m335984-p.jpg'),
	arrival: poster('m329865-p.jpg'),
	dune: poster('m438631-p.jpg'),
	lastOfUs: poster('s100088-p.jpg')
};

// The cast, made up. I am demo.owner. River, Ada, Milo and Night Owl follow
// me back.
const RIVER = { handle: 'river', display_name: 'River', avatar_url: '' };
const ADA = { handle: 'ada', display_name: 'Ada', avatar_url: '' };
const MILO = { handle: 'milo', display_name: 'Milo', avatar_url: '' };
const NIGHTOWL = { handle: 'nightowl', display_name: 'Night Owl', avatar_url: '' };

// The feed of the Following page, unchanged from the present mockup.
const ep = (season, from, to) => Array.from({ length: to - from + 1 }, (_, i) => ({ season, episode: from + i }));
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

// Received recommendations, newest first. Four titles are loaded and more
// pages exist, so the count reads 4+. Severance is not seen yet. Blade Runner
// 2049 came from Milo and Ada, so it is one recommendation with two senders.
const RECO = {
	recommendations: [
		{ id: 5, from: RIVER, kind: 'show', tmdb_id: '800001', ref: '', name: 'Severance', poster_path: P.severance, created_at: '2026-12-28T09:00:00Z', seen_at: null },
		{ id: 4, from: MILO, kind: 'movie', tmdb_id: '900011', ref: '', name: 'Blade Runner 2049', poster_path: P.bladeRunner, created_at: '2026-12-27T19:00:00Z', seen_at: '2026-12-27T20:00:00Z' },
		{ id: 3, from: ADA, kind: 'movie', tmdb_id: '900011', ref: '', name: 'Blade Runner 2049', poster_path: P.bladeRunner, created_at: '2026-12-27T18:00:00Z', seen_at: '2026-12-27T19:00:00Z' },
		{ id: 2, from: NIGHTOWL, kind: 'movie', tmdb_id: '900004', ref: '', name: 'Arrival', poster_path: P.arrival, created_at: '2026-12-27T10:00:00Z', seen_at: '2026-12-27T11:00:00Z' },
		{ id: 1, from: RIVER, kind: 'movie', tmdb_id: '900016', ref: '', name: 'Dune', poster_path: P.dune, created_at: '2026-12-26T09:00:00Z', seen_at: '2026-12-26T10:00:00Z' }
	],
	next_cursor: 'page-2'
};

const answers = {
	'GET /api/v1/profiles/following': FEED,
	'GET /api/v1/my/recommendations': RECO
};

// One form alone on the part page, cropped to its box.
const part = (v) => ({
	path: `/variant-part?v=${v}`,
	answers,
	crop: '[data-part]'
});

// The real Following page with one form in its place: scrolled so the block
// is well in view, then the count pressed so the full list is open.
const pageState = (v) => ({
	path: `/profiles/following?variant=${v}`,
	answers,
	steps: async (page) => {
		await page.evaluate(() => {
			const el = document.querySelector('[data-testid="recommended"]');
			if (!el) return;
			const y = el.getBoundingClientRect().top + window.scrollY;
			window.scrollTo(0, Math.max(0, y - 120));
		});
		await page.locator('.rd-count').first().click();
		await page.waitForTimeout(500);
	}
});

const letters = ['A', 'B', 'C', 'D', 'E'];

export default {
	'part-now': part('now'),
	...Object.fromEntries(letters.map((v) => [`part-${v}`, part(v)])),
	...Object.fromEntries(letters.map((v) => [`page-${v}`, pageState(v)]))
};
