// The states of the lists and list page mockup.
// One source for every picture of this feature: LISTS holds the rows of the
// Lists page, RAINY the shared list the list page opens with its items, and
// DOCUMENTARIES the empty list. The titles are the demo server's own, with the
// facts the earlier mockups of this feature already used (Only Murders 53 of
// 55, Chernobyl watched this morning), so the pictures tell one story.
// Posters and backdrops are the demo server's own pictures, addressed without
// a scheme so the Poster part draws them over plain http. The tool fixes the
// clock at noon UTC.

export default (run) => {
	const api = new URL(run.url);
	const pic = (f) => `//${api.hostname}:${Number(api.port) + 1}/images/w500/${f}`;
	const wide = (f) => `//${api.hostname}:${Number(api.port) + 1}/images/w1280/${f}`;

	// The rows of the Lists page. Rainy Sundays is the owner's own shared list,
	// Late shows belongs to demo.member and carries no owner menu.
	const WATCHLIST = { id: 1, name: 'Watchlist', kind: 'watchlist', shared: false, owner_id: 0, items_count: 6, history_off: false };
	const RAINY = {
		id: 2,
		name: 'Rainy Sundays',
		kind: 'personal',
		shared: true,
		owner_id: 0,
		watched: 4,
		total: 9,
		items_count: 9,
		history_off: false,
		by_name: 'demo.owner',
		shared_with_names: ['demo.member'],
		updated_at: '2026-12-28T09:30:00Z'
	};
	const DOCUMENTARIES = { id: 3, name: 'Documentaries', kind: 'personal', shared: false, owner_id: 0, watched: 0, total: 0, items_count: 0, history_off: false, by_name: 'demo.owner' };
	const FILM_NIGHT = { id: 4, name: 'Film night', kind: 'personal', shared: false, owner_id: 0, watched: 1, total: 4, items_count: 4, history_off: false, by_name: 'demo.owner' };
	const LATE_SHOWS = { id: 5, name: 'Late shows', kind: 'personal', shared: true, owner_id: 7, owner_display_name: 'demo.member', watched: 2, total: 5, items_count: 5, history_off: false, by_name: 'demo.member' };
	const LISTS = { lists: [WATCHLIST, RAINY, DOCUMENTARIES, FILM_NIGHT, LATE_SHOWS] };

	// The items of Rainy Sundays in list order. Watched items carry their newest
	// watched date; the counts agree with the list (4 of 9 watched).
	const item = (id, kind, tmdb, titleId, position, seen, aired, watched, last) => ({
		id,
		kind,
		tmdb_id: tmdb,
		ref: '',
		title_id: titleId,
		position,
		seen_episodes: seen,
		aired_episodes: aired,
		watched,
		...(last ? { last_watched_at: last } : {})
	});
	const RAINY_ITEMS = [
		item(201, 'show', '800004', 12, 1, 53, 55, false, '2026-12-27T20:30:00Z'),
		item(202, 'show', '800001', null, 2, 19, 19, true, '2026-12-21T20:00:00Z'),
		item(203, 'movie', '900002', null, 3, 0, 1, false),
		item(204, 'show', '800002', null, 4, 16, 16, true, '2026-12-10T20:00:00Z'),
		item(205, 'show', '800006', null, 5, 3, 26, false),
		item(206, 'movie', '900003', null, 6, 1, 1, true, '2026-12-13T20:00:00Z'),
		item(207, 'movie', '900021', null, 7, 0, 1, false),
		item(208, 'show', '800003', 11, 8, 5, 5, true, '2026-12-28T09:00:00Z'),
		item(209, 'movie', '900015', null, 9, 0, 1, false)
	];
	const RAINY_DETAIL = { list: RAINY, items: RAINY_ITEMS };
	const DOCUMENTARIES_DETAIL = { list: DOCUMENTARIES, items: [] };

	// The library titles answer names and posters by title id.
	const BRIEF = {
		titles: [
			{ id: 12, kind: 'show', name: 'Only Murders in the Building', artwork: [pic('s48830-p.jpg')] },
			{ id: 11, kind: 'show', name: 'Chernobyl', artwork: [pic('s87108-p.jpg')] }
		]
	};

	// The off-server titles answer their metadata, one read per title.
	const META = {
		'GET /api/v1/metadata/show/800001': { name: 'Severance', year: 2022, poster: pic('s95396-p.jpg') },
		'GET /api/v1/metadata/show/800002': { name: 'Wednesday', year: 2022, poster: pic('s119051-p.jpg') },
		'GET /api/v1/metadata/show/800006': { name: 'Dark', year: 2017, poster: pic('s70523-p.jpg') },
		'GET /api/v1/metadata/movie/900002': { name: 'Interstellar', year: 2014, poster: pic('m157336-p.jpg'), backdrop: wide('m157336-b.jpg') },
		'GET /api/v1/metadata/movie/900003': { name: 'Pulp Fiction', year: 1994, poster: pic('m680-p.jpg') },
		'GET /api/v1/metadata/movie/900021': { name: 'Toy Story', year: 1995, poster: pic('m862-p.jpg') },
		'GET /api/v1/metadata/movie/900015': { name: 'Spirited Away', year: 2001, poster: pic('m129-p.jpg') }
	};

	// The answers every state shares.
	const base = {
		'GET /api/v1/my/views': {},
		'GET /api/v1/titles': BRIEF,
		...META
	};

	// The list page answers: the detail, the brief and the metadata reads.
	const listAnswers = () => ({
		...base,
		'GET /api/v1/my/lists/2': RAINY_DETAIL,
		'GET /api/v1/my/lists/3': DOCUMENTARIES_DETAIL
	});

	// Open the dots menu of one row and wait for its Delete list item.
	const openRowMenu = (name) => async (page) => {
		await page.getByRole('button', { name: `Actions for ${name}` }).click();
		await page.getByRole('menuitem', { name: 'Delete list' }).waitFor({ state: 'visible', timeout: 15000 });
	};

	return {
		// The Lists page with its five rows: the Watchlist, three own lists with
		// their menus and one list of demo.member without one.
		lists: {
			path: '/lists',
			answers: { ...base, 'GET /api/v1/my/lists': LISTS },
			steps: async (page) => {
				await page.getByText('Rainy Sundays').waitFor({ state: 'visible', timeout: 15000 });
			}
		},
		// Only the Watchlist row stands, with the empty message and its New list action.
		'lists-empty': {
			path: '/lists',
			answers: { ...base, 'GET /api/v1/my/lists': { lists: [WATCHLIST] } },
			steps: async (page) => {
				await page.getByText('No lists yet').waitFor({ state: 'visible', timeout: 15000 });
			}
		},
		// The rows are still loading: the placeholders show, never the empty message.
		'lists-loading': {
			path: '/lists',
			loading: true,
			answers: {
				...base,
				'GET /api/v1/my/lists': async () => {
						await new Promise(() => {});
					}
			}
		},
		// A failed read shows LoadError with its retry.
		'lists-error': {
			path: '/lists',
			answers: { ...base, 'GET /api/v1/my/lists': { status: 500, json: { error: 'no' } } },
			steps: async (page) => {
				await page.getByText("Couldn't load your lists").waitFor({ state: 'visible', timeout: 15000 });
			}
		},
		// The list page top: the hero with its backdrop, badge, counts and bar,
		// then the Not watched rows with their progress bars.
		list: {
			path: '/lists/2',
			answers: listAnswers(),
			steps: async (page) => {
				await page.getByText('Only Murders in the Building').waitFor({ state: 'visible', timeout: 15000 });
				await page.getByText('Interstellar').waitFor({ state: 'visible', timeout: 15000 });
			}
		},
		// The Watched group below the fold, newest watched first.
		'list-watched': {
			path: '/lists/2',
			answers: listAnswers(),
			steps: async (page) => {
				await page.getByText('Chernobyl').waitFor({ state: 'visible', timeout: 15000 });
				await page.evaluate(() => document.querySelector('[data-testid="watched-heading"]')?.scrollIntoView({ block: 'start' }));
			}
		},
		// An empty list: the hero without a watched line, and the empty message.
		'list-empty': {
			path: '/lists/3',
			answers: listAnswers(),
			steps: async (page) => {
				await page.getByText('Nothing on this list yet').waitFor({ state: 'visible', timeout: 15000 });
			}
		},
		// The New list sheet over the Lists page, with a name typed so the
		// Create list button is on. The spec's browser spec makes a list
		// named Weekend.
		'new-list': {
			path: '/lists',
			answers: { ...base, 'GET /api/v1/my/lists': LISTS },
			steps: async (page) => {
				await page.getByRole('button', { name: 'New list' }).click();
				await page.locator('[data-testid="list-name-input"]').waitFor({ state: 'visible', timeout: 15000 });
				await page.locator('[data-testid="list-name-input"]').fill('Weekend');
			}
		},
		// The dots menu of the Rainy Sundays row, with Rename list and Delete list.
		menu: {
			path: '/lists',
			answers: { ...base, 'GET /api/v1/my/lists': LISTS },
			steps: openRowMenu('Rainy Sundays')
		},
		// The Delete list question over the Lists page, naming who loses the list.
		'delete-question': {
			path: '/lists',
			answers: { ...base, 'GET /api/v1/my/lists': LISTS },
			steps: async (page) => {
				await openRowMenu('Rainy Sundays')(page);
				await page.getByRole('menuitem', { name: 'Delete list' }).click();
				await page.getByText('Delete Rainy Sundays?').waitFor({ state: 'visible', timeout: 15000 });
			}
		}
	};
};
