// The states of the rating-sheet variants. part-now and part-A to part-E crop
// the box of the variant page, which draws the sheet inline with the states
// that matter under it. page-A to page-E show the real title page with the
// variant in its place, scrolled so the score tile is well in view and the
// sheet open over it. One made-up set of scores stands behind every picture,
// so the facts agree everywhere.

const NOW = '2026-12-28T12:00:00Z';

// One saved row of the show, the way the API answers it.
const row = (season, score, note, updated_at) => ({
	kind: 'show',
	tmdb_id: '800002',
	season,
	score,
	note,
	created_at: NOW,
	updated_at
});

// The show has two season rows; the second is the newest, so the tile shows it
// and the sheet opens on it.
const showRows = {
	ratings: [row(1, 7, '', '2026-12-20T12:00:00Z'), row(2, 9, 'Worth the wait.', '2026-12-26T12:00:00Z')]
};

// The demo server names its pictures with absolute http addresses, which the
// Poster part refuses: it draws https or root-relative sources only. This answer
// keeps the real answer but drops the scheme, so the browser resolves the
// picture server over plain http. The release status field goes too, because
// the tool reads a top-level status as the answer's own HTTP status.
const schemeLess = (r) => {
	if (!r || typeof r !== 'object') return r;
	const { status, ...rest } = r;
	const out = { ...rest };
	for (const k of ['poster', 'backdrop']) {
		if (typeof out[k] === 'string') out[k] = out[k].replace(/^https?:/, '');
	}
	return out;
};

// The answers the variant page shares: a first score of a film, the saved rows
// of the show, the question film with no score yet, and a read that fails.
const partAnswers = {
	'GET /api/v1/my/ratings/movie/900021': { ratings: [] },
	'GET /api/v1/my/ratings/show/800002': showRows,
	'GET /api/v1/my/ratings/movie/900015': { ratings: [] },
	'GET /api/v1/my/ratings/movie/900002': { status: 500, json: { error: 'The server is busy.' } },
	'GET /api/v1/metadata/movie/900015': async ({ real }) => schemeLess(await real())
};

const part = (v) => ({
	path: `/variant-part?v=${v}`,
	crop: '[data-part]',
	answers: partAnswers
});

// The real page answers: the same saved rows, and no score question asked, so
// only the sheet the tile opens stands over the page.
const pageAnswers = {
	'GET /api/v1/my/ratings/show/800002': showRows,
	'GET /api/v1/my/ratings/still': { enabled: false, linked: true, items: [], total: 0, complete: true },
	'GET /api/v1/my/views': {}
};

// Scrolls the score tile near the top of the page, opens the sheet from it and
// waits until the rows have answered, which is when the note field stands.
async function openSheet(page) {
	const tile = page.getByTestId('your-score').first();
	await tile.evaluate((el) => {
		el.scrollIntoView({ block: 'start' });
		window.scrollBy(0, -96);
	});
	await tile.click();
	await page.getByRole('dialog').locator('textarea').waitFor({ state: 'visible', timeout: 10000 });
}

const pageState = (v) => ({
	path: `/title/show/800002?variant=${v}`,
	answers: pageAnswers,
	steps: openSheet
});

export default {
	'part-now': part('now'),
	'part-A': part('A'),
	'part-B': part('B'),
	'part-C': part('C'),
	'part-D': part('D'),
	'part-E': part('E'),
	'page-A': pageState('A'),
	'page-B': pageState('B'),
	'page-C': pageState('C'),
	'page-D': pageState('D'),
	'page-E': pageState('E')
};
