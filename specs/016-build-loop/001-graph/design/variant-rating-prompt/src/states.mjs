// The states of the rating-prompt variants. part-now and part-A to part-E
// crop the box of the part page, which holds the form alone and the states
// that matter under it. page-A to page-E show the real title page with the
// form in its real place, the question open. One dataset feeds every picture,
// so the facts agree.
//
// Picture addresses: the demo server names its pictures on the fake server one
// port above the API port, and Poster.svelte draws only https or root-relative
// sources, so the answer below carries a protocol-relative address, which the
// browser resolves to the picture server over plain http.
export default (run) => {
	const api = new URL(run.url);
	const poster = (file) => `//${api.hostname}:${Number(api.port) + 1}/images/w500/${file}`;

	// The finished season the page states ask about, the same row the present mockup drew.
	const wednesday = {
		kind: 'show',
		tmdb_id: '800002',
		season: 1,
		name: 'Wednesday',
		poster: poster('s119051-p.jpg'),
		watched_at: '2026-12-10T12:00:00Z',
		again: false,
		on_server: true,
		imported: false,
		from_server: true
	};

	// The answers every page state shares: the still read of the one title, no
	// key asked yet, the key save, and no saved score of this title.
	const promptAnswers = {
		'GET /api/v1/my/ratings/still': { enabled: true, linked: true, items: [wednesday], total: 1, complete: true },
		'GET /api/v1/my/views': {},
		'PUT /api/v1/my/views': {},
		'GET /api/v1/my/ratings/show/800002': { ratings: [], name: wednesday.name, poster: wednesday.poster }
	};

	// The part page reads its names and posters once; the picture waits until
	// that read settled.
	async function postersSettled(page) {
		await page.waitForSelector('[data-posters-done="true"]');
	}

	// The part page draws a reading state on purpose, so its pictures carry
	// loading marks and the tool waits for them.
	const part = (v) => ({
		path: `/variant-part?v=${v}`,
		crop: '[data-part]',
		loading: true,
		steps: postersSettled
	});

	// The question opens on its own at the next visit. The steps wait for it;
	// the inline card (form C) scrolls into view, the sheets sit centered already.
	const pageState = (v) => ({
		path: `/title/show/800002?variant=${v}`,
		answers: promptAnswers,
		steps: async (page) => {
			await page.waitForSelector('[data-testid="rating-prompt"]', { state: 'attached' });
			if (v === 'C') await page.getByTestId('rating-prompt').evaluate((el) => el.scrollIntoView({ block: 'center' }));
		}
	});

	return {
		'part-now': part('now'),
		'part-A': part('A'),
		'part-B': part('B'),
		'part-C': part('C'),
		'part-D': part('D'),
		'part-E': part('E'),
		// The inline card mirrored right to left, to check the logical properties.
		'part-C-rtl': {
			path: '/variant-part?v=C',
			crop: '[data-part]',
			loading: true,
			steps: async (page) => {
				await page.evaluate(() => {
					document.documentElement.dir = 'rtl';
				});
				await postersSettled(page);
			}
		},
		'page-A': pageState('A'),
		'page-B': pageState('B'),
		'page-C': pageState('C'),
		'page-D': pageState('D'),
		'page-E': pageState('E')
	};
};
