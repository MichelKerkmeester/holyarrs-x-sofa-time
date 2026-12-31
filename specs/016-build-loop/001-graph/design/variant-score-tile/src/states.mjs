// The states of the score tile variants: the tile alone in its box (part-*), and the real title
// page with that form of the tile in the facts score row (page-*).
//
// Picture addresses: the demo server names its pictures on the fake server one port above the API
// port, so the answers below carry a protocol-relative address, which the browser resolves to the
// picture server over plain http (the same form the present rating mockup uses).
const NOW = '2026-12-28T12:00:00Z';

export default (run) => {
	const api = new URL(run.url);
	const poster = (file) => `//${api.hostname}:${Number(api.port) + 1}/images/w500/${file}`;

	// One made-up set of own scores, the same rows the part page draws: Toy Story scored 9,
	// Interstellar with none, Wednesday with a season 1 row of 8. Blade Runner 2049 is the waiting
	// row: its read never answers, so the tile stays pending in every picture.
	const row = (kind, tmdb_id, season, score, note) => ({ kind, tmdb_id, season, score, note, created_at: NOW, updated_at: NOW });
	const answers = {
		'GET /api/v1/my/ratings/movie/900021': { ratings: [row('movie', '900021', 0, 9, '')], name: 'Toy Story', poster: poster('m862-p.jpg') },
		'GET /api/v1/my/ratings/movie/900002': { ratings: [], name: 'Interstellar', poster: poster('m157336-p.jpg') },
		'GET /api/v1/my/ratings/show/800002': { ratings: [row('show', '800002', 1, 8, 'Worth the wait.')], name: 'Wednesday', poster: poster('s119051-p.jpg') },
		'GET /api/v1/my/ratings/movie/900011': () => new Promise(() => {})
	};

	const states = {};
	// The part box draws the waiting row among its rows, so the still check skips the loading marks.
	for (const v of ['now', 'A', 'B', 'C', 'D', 'E']) {
		states[`part-${v}`] = { path: `/variant-part?v=${v}`, crop: '[data-part]', loading: true, answers };
	}
	// The real page with the variant tile in the score row, scrolled so the row is well in view.
	// No sheet opens here: a sheet would cover the tile the picture is meant to show.
	for (const v of ['A', 'B', 'C', 'D', 'E']) {
		states[`page-${v}`] = {
			path: `/title/movie/900021?variant=${v}`,
			answers,
			steps: async (page) => {
				await page.getByTestId('score-row').first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
			}
		};
	}
	return states;
};
