// The states of the five forms of the still to rate list: each form alone in
// its box on the variant-part page (part-*), and the real ratings page with
// that form in its place (page-*).
//
// Picture addresses: the demo server names its pictures on the fake server one
// port above the API port, so the answers below carry a protocol-relative
// address, which the browser resolves to the picture server over plain http.
const NOW = '2026-12-28T12:00:00Z';

export default (run) => {
	const api = new URL(run.url);
	const poster = (file) => `//${api.hostname}:${Number(api.port) + 1}/images/w500/${file}`;

	// One made-up watch history per picture set, newest watched first.
	const seen = (kind, tmdb_id, season, name, file, watched_at, again = false, on_server = true) => ({
		kind,
		tmdb_id,
		season,
		name,
		poster: poster(file),
		watched_at,
		again,
		on_server,
		imported: false,
		from_server: true
	});

	// The first list: the same six rows of thirty the present pictures drew.
	const list1 = [
		seen('movie', '900002', 0, 'Interstellar', 'm157336-p.jpg', '2026-12-20T12:00:00Z', true),
		seen('movie', '900021', 0, 'Toy Story', 'm862-p.jpg', '2026-12-18T12:00:00Z'),
		seen('show', '800003', 0, 'Chernobyl', 's87108-p.jpg', '2026-12-15T12:00:00Z'),
		seen('movie', '900003', 0, 'Pulp Fiction', 'm680-p.jpg', '2026-12-13T12:00:00Z', false, false),
		seen('show', '800002', 1, 'Wednesday', 's119051-p.jpg', '2026-12-10T12:00:00Z'),
		seen('movie', '900015', 0, 'Spirited Away', 'm129-p.jpg', '2026-12-08T12:00:00Z')
	];
	// The second list: three other titles, a season and a repeat watch among them.
	const list2 = [
		seen('movie', '900023', 0, 'Dune: Part Two', 'm693134-p.jpg', '2026-12-22T12:00:00Z'),
		seen('show', '800006', 2, 'Dark', 's70523-p.jpg', '2026-12-19T12:00:00Z'),
		seen('movie', '900005', 0, 'The Matrix', 'm603-p.jpg', '2026-12-16T12:00:00Z', true)
	];
	// The third list: four of nine, one with no watched date.
	const list3 = [
		seen('movie', '900004', 0, 'Arrival', 'm329865-p.jpg', ''),
		seen('show', '800007', 1, 'Andor', 's83867-p.jpg', '2026-12-12T12:00:00Z'),
		seen('movie', '900028', 0, 'Wonka', 'm787699-p.jpg', '2026-12-11T12:00:00Z'),
		seen('show', '800001', 2, 'Severance', 's95396-p.jpg', '2026-12-09T12:00:00Z')
	];
	// One title alone.
	const single = [seen('movie', '900011', 0, 'Blade Runner 2049', 'm335984-p.jpg', '2026-12-21T12:00:00Z')];
	// Two long names.
	const long = [
		seen('movie', '900007', 0, 'Everything Everywhere All at Once', 'm545611-p.jpg', '2026-12-17T12:00:00Z'),
		seen('show', '800004', 1, 'Only Murders in the Building', 's48830-p.jpg', '2026-12-14T12:00:00Z')
	];

	// One view model per example, the shape the variants draw.
	const makeView = (items, total, extra = {}) => ({
		state: 'ready',
		enabled: true,
		linked: true,
		complete: true,
		checkFailed: false,
		items,
		total,
		busy: '',
		moreBusy: false,
		...extra
	});

	const sets = {
		list1: makeView(list1, 30),
		list2: makeView(list2, 3),
		list3: makeView(list3, 9),
		single: makeView(single, 1),
		done: makeView([], 0),
		busy: makeView(list1, 30, { busy: 'movie:900002:0' }),
		failed: makeView([], 0, { state: 'failed' }),
		long: makeView(long, 2),
		offserver: makeView([list1[3]], 1),
		checking: makeView([list1[1], list1[5]], 5, { complete: false })
	};

	// The still answer the present component reads on ?v=now and the real page reads.
	const answer1 = { enabled: true, linked: true, items: list1, total: 30, complete: true };

	// The part states: one form alone on the variant-part page, cropped to the
	// data-part box. The scroll-through wakes every lazy poster, so no
	// placeholder is left below the fold. loading: true covers the first
	// paint, where offscreen posters still show their placeholder.
	const part = (v) => ({
		path: `/variant-part?v=${v}`,
		answers: v === 'now' ? { 'GET /api/v1/my/ratings/still': answer1 } : { 'GET /api/v1/my/ratings/still?set=all': { sets } },
		crop: '[data-part]',
		loading: true,
		steps: async (page) => {
			await page.evaluate(async () => {
				const h = document.body.scrollHeight;
				for (let y = 0; y < h; y += 300) {
					window.scrollTo(0, y);
					await new Promise((r) => setTimeout(r, 60));
				}
				window.scrollTo(0, 0);
			});
			await page.mouse.move(1, 1);
		}
	});

	// The page states: the real page with the variant in its place, scrolled so
	// the component is well in view. On a phone the score sheet is open, the way
	// a phone person meets the list; the sheet reads the first title, mocked here.
	const interstellarRead = { ratings: [], name: 'Interstellar', poster: poster('m157336-p.jpg') };
	const pageState = (v) => ({
		path: `/profile/ratings?variant=${v}`,
		answers: {
			'GET /api/v1/my/ratings/still': answer1,
			'GET /api/v1/my/ratings/movie/900002': interstellarRead
		},
		steps: async (page, view) => {
			await page.locator('[data-still-root]').first().waitFor({ state: 'visible', timeout: 15000 });
			await page.evaluate(() => document.querySelector('[data-still-root]')?.scrollIntoView({ block: 'center' }));
			if (view.phone) await page.getByRole('button', { name: 'Rate', exact: true }).first().click();
			await page.mouse.move(1, 1);
		}
	});

	return {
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
};
