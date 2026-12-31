// States of the favourites variants mockup.
// One source for every picture: the favourites answer holds the same made-up
// titles the present mockups use, so every count, name and year agrees across
// the pictures. Posters are the demo server's own pictures, addressed without
// a scheme so the parts draw them over plain http. The tool fixes the clock at
// noon UTC.

export default (run) => {
	const api = new URL(run.url);
	const pic = (f) => `//${api.hostname}:${Number(api.port) + 1}/images/w500/${f}`;

	const profileAnswer = { display_name: 'Maya', username: 'demo.owner', language: '', opens_on: 'home' };
	const totals = { enabled: true, linked: true, movies: 186, shows: 8, episodes: 184, rewatches: 12, minutes: 26880 };
	const stillAnswer = { enabled: true, linked: true, items: [], total: 31, complete: true };
	const downloadsAnswer = { downloads: [] };

	// Favourites, newest first. Shows then movies. The newest of each kind is
	// not on the server, so every picture shows both marks at once.
	const favouritesAnswer = {
		favourites: [
			{ kind: 'show', tmdb_id: '800006', ref: 'tmdb:800006', name: 'Dark', year: 2017, poster: pic('s70523-p.jpg'), on_server: false, created_at: '2026-12-24T10:00:00Z' },
			{ kind: 'show', tmdb_id: '800001', ref: 'tmdb:800001', title_id: 5, name: 'Severance', year: 2022, poster: pic('s95396-p.jpg'), on_server: true, created_at: '2026-12-20T10:00:00Z' },
			{ kind: 'show', tmdb_id: '800002', ref: 'tmdb:800002', title_id: 6, name: 'Wednesday', year: 2022, poster: pic('s119051-p.jpg'), on_server: true, created_at: '2026-12-18T10:00:00Z' },
			{ kind: 'show', tmdb_id: '800041', ref: 'tmdb:800041', title_id: 22, name: 'Squid Game', year: 2021, poster: pic('s93405-p.jpg'), on_server: true, created_at: '2026-12-15T10:00:00Z' },
			{ kind: 'show', tmdb_id: '800003', ref: 'tmdb:800003', title_id: 11, name: 'Chernobyl', year: 2019, poster: pic('s87108-p.jpg'), on_server: true, created_at: '2026-12-10T10:00:00Z' },
			{ kind: 'show', tmdb_id: '800004', ref: 'tmdb:800004', title_id: 12, name: 'Only Murders in the Building', year: 2021, poster: pic('s48830-p.jpg'), on_server: true, created_at: '2026-12-05T10:00:00Z' },
			{ kind: 'show', tmdb_id: '800005', ref: 'tmdb:800005', title_id: 13, name: 'P-Valley', year: 2020, poster: pic('s19678-p.jpg'), on_server: true, created_at: '2026-11-28T10:00:00Z' },
			{ kind: 'show', tmdb_id: '800007', ref: 'tmdb:800007', name: 'Andor', year: 2022, poster: pic('s83867-p.jpg'), on_server: false, created_at: '2026-11-12T10:00:00Z' },
			{ kind: 'show', tmdb_id: '800008', ref: 'tmdb:800008', name: 'The Last of Us', year: 2023, poster: pic('s100088-p.jpg'), on_server: false, created_at: '2026-11-05T10:00:00Z' },
			{ kind: 'movie', tmdb_id: '900011', ref: 'tmdb:900011', name: 'Blade Runner 2049', year: 2017, poster: pic('m335984-p.jpg'), on_server: false, created_at: '2026-12-24T10:00:00Z' },
			{ kind: 'movie', tmdb_id: '900002', ref: 'tmdb:900002', title_id: 1, name: 'Interstellar', year: 2014, poster: pic('m157336-p.jpg'), on_server: true, created_at: '2026-12-22T10:00:00Z' },
			{ kind: 'movie', tmdb_id: '900016', ref: 'tmdb:900016', title_id: 2, name: 'Dune', year: 2021, poster: pic('m438631-p.jpg'), on_server: true, created_at: '2026-12-19T10:00:00Z' },
			{ kind: 'movie', tmdb_id: '970001', ref: 'tmdb:970001', title_id: 15, name: 'The Godfather', year: 1972, poster: pic('m238-p.jpg'), on_server: true, created_at: '2026-12-16T10:00:00Z' },
			{ kind: 'movie', tmdb_id: '900012', ref: 'tmdb:900012', title_id: 9, name: 'Parasite', year: 2019, poster: pic('m496243-p.jpg'), on_server: true, created_at: '2026-12-12T10:00:00Z' },
			{ kind: 'movie', tmdb_id: '900015', ref: 'tmdb:900015', title_id: 10, name: 'Spirited Away', year: 2001, poster: pic('m129-p.jpg'), on_server: true, created_at: '2026-12-08T10:00:00Z' },
			{ kind: 'movie', tmdb_id: '900005', ref: 'tmdb:900005', title_id: 7, name: 'The Matrix', year: 1999, poster: pic('m603-p.jpg'), on_server: true, created_at: '2026-12-03T10:00:00Z' },
			{ kind: 'movie', tmdb_id: '900009', ref: 'tmdb:900009', title_id: 8, name: 'Inception', year: 2010, poster: pic('m27205-p.jpg'), on_server: true, created_at: '2026-11-26T10:00:00Z' },
			{ kind: 'movie', tmdb_id: '970002', ref: 'tmdb:970002', title_id: 16, name: 'The Shawshank Redemption', year: 1994, poster: pic('m278-p.jpg'), on_server: true, created_at: '2026-11-22T10:00:00Z' },
			{ kind: 'movie', tmdb_id: '900021', ref: 'tmdb:900021', title_id: 3, name: 'Toy Story', year: 1995, poster: pic('m862-p.jpg'), on_server: true, created_at: '2026-11-18T10:00:00Z' },
			{ kind: 'movie', tmdb_id: '900003', ref: 'tmdb:900003', name: 'Pulp Fiction', year: 1994, poster: pic('m680-p.jpg'), on_server: false, created_at: '2026-11-10T10:00:00Z' },
			{ kind: 'movie', tmdb_id: '900006', ref: 'tmdb:900006', name: 'Fight Club', year: 1999, poster: pic('m550-p.jpg'), on_server: false, created_at: '2026-11-06T10:00:00Z' }
		]
	};

	// The frame reads that light the dot: clean unless a state asks for a reason.
	const cleanFrame = {
		'GET /api/v1/messages': { messages: [], unread: 0 },
		'GET /api/v1/needs-decision': { items: [], count: 0 },
		'GET /api/v1/settings/status': { items: [], unset: {}, known: [] }
	};

	// The answers every state shares. GET requests without an answer pass
	// through to the demo server, which holds the session, theme and frame data.
	const base = {
		'GET /api/v1/my/profile': profileAnswer,
		'GET /api/v1/my/profile-totals': totals,
		'GET /api/v1/my/ratings/still?limit=1': stillAnswer,
		'GET /api/v1/downloads/view?limit=100&rest=0': downloadsAnswer,
		'GET /api/v1/my/favourites': favouritesAnswer,
		// The badge message mounts in the layout on every page, so every state answers the check.
		'POST /api/v1/my/level/check': { news: null },
		'GET /api/v1/my/level/settings': { enabled: true },
		...cleanFrame
	};

	// A member who may ask: Download opens the ask sheet.
	const member = {
		'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), role: 'member', perms: ['ask'] })
	};

	// Scrolls the whole page through, so every lazy poster loads before the
	// picture, then parks the pointer where no hover ring shows. Horizontal
	// scrollers are scrolled through too: a lazy poster outside a scroll row's
	// edge never loads on its own, and the crop check waits for every picture.
	const wakePosters = async (page) => {
		await page.evaluate(async () => {
			const h = document.body.scrollHeight;
			for (let y = 0; y < h; y += 300) {
				window.scrollTo(0, y);
				await new Promise((r) => setTimeout(r, 60));
			}
			window.scrollTo(0, 0);
			const rows = [...document.querySelectorAll('*')].filter((el) => el.scrollWidth > el.clientWidth + 4 && el.clientWidth > 0);
			for (const el of rows) {
				for (let x = 0; x < el.scrollWidth; x += 200) {
					el.scrollLeft = x;
					await new Promise((r) => setTimeout(r, 40));
				}
				el.scrollLeft = 0;
			}
		});
		await page.mouse.move(1, 1);
	};

	// The part states: one variant alone on the variant-part page, cropped to
	// the data-part box. loading: true covers the first paint and the loading
	// state section, which keeps its skeletons on purpose.
	const part = (v) => ({
		path: `/variant-part?v=${v}`,
		answers: base,
		crop: '[data-part]',
		loading: true,
		steps: async (page) => {
			await page.locator('[data-part] [aria-pressed="true"]').first().waitFor({ state: 'visible', timeout: 15000 });
			await wakePosters(page);
		}
	});

	// The page states: the real favourites page with the variant in place,
	// scrolled so the component is well in view, with the ask sheet open from
	// a Download on the newest movie, which is not on the server.
	const pageState = (v) => ({
		path: `/profile/favourites?variant=${v}&kind=movie`,
		answers: { ...base, ...member },
		loading: true,
		steps: async (page) => {
			await page.locator('[data-testid="favourites-page"]').first().waitFor({ state: 'visible', timeout: 15000 });
			await wakePosters(page);
			await page.evaluate(() => document.querySelector('[data-testid="favourites-page"]')?.scrollIntoView({ block: 'start' }));
			await page.getByRole('button', { name: 'Download Blade Runner 2049' }).first().click();
			await page.waitForTimeout(800);
			await page.mouse.move(4, 4);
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
