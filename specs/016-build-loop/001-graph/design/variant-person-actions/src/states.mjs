// States of the person-actions variants mockup.
// The profile page calls GET /api/v1/profiles/{handle}. The demo server has no
// such route, so every page state answers it here with the same data the
// present follow requests mockup uses. The part page is static and needs no
// answers. Posters come from the demo server's image port, derived from
// run.url so no address is written down here.

export default (run) => {
	const api = new URL(run.url);
	const img = (w, f) => `//${api.hostname}:${Number(api.port) + 1}/images/${w}/${f}`;
	const poster = (f) => img('w500', f);
	const backdrop = (f) => img('w1280', f);

	const P = {
		dune: poster('m438631-p.jpg'),
		bladeRunner: poster('m335984-p.jpg'),
		arrival: poster('m329865-p.jpg'),
		severance: poster('s95396-p.jpg'),
		lastOfUs: poster('s100088-p.jpg'),
		andor: poster('s83867-p.jpg'),
		interstellar: poster('m157336-p.jpg')
	};

	// The profile of phase 004, with the follow fields of phase 007 added.
	// Night Owl is user 12 everywhere.
	function profile(followState) {
		return {
			user_id: 12,
			handle: 'nightowl',
			display_name: 'Night Owl',
			avatar_url: '',
			cover: { kind: 'movie', tmdb_id: 900016, backdrop: backdrop('m438631-b.jpg') },
			bio: 'Films and shows, mostly at night.',
			approve_followers: true,
			follow_state: followState,
			followers: 12,
			following: 4,
			visible_parts: ['profile', 'watched', 'favourites', 'lists', 'totals'],
			totals: { episodes: 142, movies: 37, hours: 212 },
			watched: {
				recent: [
					{ kind: 'movie', tmdb_id: 900016, title: 'Dune', day: '26 Dec', poster: P.dune, on_server: true },
					{ kind: 'movie', tmdb_id: 900004, title: 'Arrival', day: '25 Dec', poster: P.arrival, on_server: true },
					{ kind: 'show', tmdb_id: 800007, title: 'Andor', day: '24 Dec', poster: P.andor, on_server: true, season: 2, episode: 1 },
					{ kind: 'movie', tmdb_id: 900002, title: 'Interstellar', day: '22 Dec', poster: P.interstellar, on_server: false }
				],
				watching: [
					{ tmdb_id: 800001, title: 'Severance', poster: P.severance, season: 2, episode: 3, watched: 3, aired: 10 },
					{ tmdb_id: 800008, title: 'The Last of Us', poster: P.lastOfUs, season: 1, episode: 5, watched: 5, aired: 9 }
				]
			},
			favourites: [
				{ kind: 'movie', tmdb_id: 900011, name: 'Blade Runner 2049', year: 2017, poster: P.bladeRunner, on_server: true },
				{ kind: 'movie', tmdb_id: 900004, name: 'Arrival', year: 2016, poster: P.arrival, on_server: true },
				{ kind: 'show', tmdb_id: 800001, name: 'Severance', year: 2022, poster: P.severance, on_server: true },
				{ kind: 'movie', tmdb_id: 900016, name: 'Dune', year: 2021, poster: P.dune, on_server: true }
			],
			lists: [
				{ list_id: 2, name: 'Friday films', kind: 'custom', audience: 'everyone', count: 8, posters: [P.dune, P.arrival, P.bladeRunner] },
				{ list_id: 3, name: 'Slow burns', kind: 'custom', audience: 'everyone', count: 5, posters: [P.severance, P.andor, P.lastOfUs] }
			],
			in_common: {
				watched_both: 12,
				favourites_both: 3,
				titles: [
					{ kind: 'movie', tmdb_id: 900016, title: 'Dune', year: 2021, poster: P.dune },
					{ kind: 'movie', tmdb_id: 900004, title: 'Arrival', year: 2016, poster: P.arrival },
					{ kind: 'show', tmdb_id: 800001, title: 'Severance', year: 2022, poster: P.severance },
					{ kind: 'movie', tmdb_id: 900011, title: 'Blade Runner 2049', year: 2017, poster: P.bladeRunner },
					{ kind: 'show', tmdb_id: 800008, title: 'The Last of Us', year: 2023, poster: P.lastOfUs },
					{ kind: 'movie', tmdb_id: 900002, title: 'Interstellar', year: 2014, poster: P.interstellar }
				]
			}
		};
	}

	const profileAnswers = (state) => ({
		'GET /api/v1/profiles/nightowl': profile(state)
	});

	// The part states: one form alone on the variant-part page, cropped to the
	// data-part box. The page is static, so the steps only park the mouse so no
	// picture shows a hover ring a touch screen cannot produce.
	const part = (v) => ({
		path: `/variant-part?v=${v}`,
		crop: '[data-part]',
		loading: true,
		steps: async (page) => {
			await page.locator('[data-part]').first().waitFor({ state: 'visible', timeout: 15000 });
			await page.mouse.move(1, 1);
		}
	});

	// The page states: the real profile page with the variant in its place,
	// scrolled so the component is well in view, with a sheet open. The
	// scroll-through wakes every lazy poster first.
	const pageState = (v, followState, steps) => ({
		path: `/profiles/nightowl?variant=${v}`,
		answers: profileAnswers(followState),
		loading: true,
		steps: async (page, view) => {
			await page.locator('[data-testid="person-actions"]').first().waitFor({ state: 'visible', timeout: 15000 });
			await page.evaluate(async () => {
				const h = document.body.scrollHeight;
				for (let y = 0; y < h; y += 300) {
					window.scrollTo(0, y);
					await new Promise((r) => setTimeout(r, 60));
				}
			});
			await page.evaluate(() => document.querySelector('[data-testid="person-actions"]')?.scrollIntoView({ block: 'center' }));
			await steps(page, view);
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
		// A: the chevron opens the sheet that holds the person and every action.
		'page-A': pageState('A', 'none', async (page) => {
			await page.getByRole('button', { name: 'Options for Night Owl' }).click();
			await page.waitForTimeout(400);
		}),
		// B: the report word opens the report sheet, and the saved confirmation shows.
		'page-B': pageState('B', 'approved', async (page) => {
			await page.getByRole('button', { name: 'Report profile', exact: true }).click();
			await page.waitForTimeout(400);
			await page.getByRole('radio', { name: 'Spam or advertising' }).click();
			await page.waitForTimeout(200);
			await page.getByRole('button', { name: 'Send report' }).click();
			await page.waitForTimeout(400);
		}),
		// C: the chevron unfolds the strip inside the row, and its report half opens the sheet.
		'page-C': pageState('C', 'pending', async (page) => {
			await page.getByRole('button', { name: 'Options for Night Owl' }).click();
			await page.waitForTimeout(400);
			await page.getByRole('button', { name: /Report profile/ }).click();
			await page.waitForTimeout(400);
		}),
		// D: the Block segment of the pill opens the block confirm.
		'page-D': pageState('D', 'declined', async (page) => {
			await page.getByRole('button', { name: 'Block', exact: true }).click();
			await page.waitForTimeout(400);
		}),
		// E: the report button of the bar opens the report sheet with a reason picked.
		'page-E': pageState('E', 'none', async (page) => {
			await page.getByRole('button', { name: 'Report profile', exact: true }).click();
			await page.waitForTimeout(400);
			await page.getByRole('radio', { name: 'Harassment or abuse' }).click();
			await page.waitForTimeout(300);
		})
	};
};
