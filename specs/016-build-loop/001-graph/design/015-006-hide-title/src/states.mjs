// States of the hide-title button on the title page (phase 015/006).
// The page is the real title page. The demo server has no hidden-titles
// route, so every state answers it here. The button reads the list once
// and shows "Hide from others" or "Show to others".

const HIDDEN_EMPTY = { hidden: [] };
const HIDDEN_DUNE = { hidden: [{ kind: 'movie', tmdb_id: 900016, ref: '' }] };

const MOVIE = '/title/movie/900016';
const SHOW = '/title/show/800001';

export default () => ({
	title: {
		path: MOVIE,
		answers: {
			'GET /api/v1/my/profile-visibility/hidden-titles': HIDDEN_EMPTY
		}
	},
	'title-hidden': {
		path: MOVIE,
		answers: {
			'GET /api/v1/my/profile-visibility/hidden-titles': HIDDEN_DUNE
		}
	},
	show: {
		path: SHOW,
		answers: {
			'GET /api/v1/my/profile-visibility/hidden-titles': HIDDEN_EMPTY
		}
	},
	pressed: {
		path: MOVIE,
		notices: true,
		answers: {
			'GET /api/v1/my/profile-visibility/hidden-titles': HIDDEN_EMPTY,
			'PUT /api/v1/my/profile-visibility/hidden-titles': { ok: true }
		},
		steps: async (page) => {
			await page.getByRole('button', { name: 'Hide from others' }).click();
			await page.waitForTimeout(800);
		}
	},
	saving: {
		path: MOVIE,
		answers: {
			'GET /api/v1/my/profile-visibility/hidden-titles': HIDDEN_EMPTY,
			'PUT /api/v1/my/profile-visibility/hidden-titles': async () => {
				await new Promise((r) => setTimeout(r, 10000));
				return { ok: true };
			}
		},
		steps: async (page) => {
			await page.getByRole('button', { name: 'Hide from others' }).click();
			await page.waitForTimeout(400);
		}
	},
	fail: {
		path: MOVIE,
		notices: true,
		answers: {
			'GET /api/v1/my/profile-visibility/hidden-titles': HIDDEN_EMPTY,
			'PUT /api/v1/my/profile-visibility/hidden-titles': { status: 500, json: { error: 'no' } }
		},
		steps: async (page) => {
			await page.getByRole('button', { name: 'Hide from others' }).click();
			await page.waitForTimeout(800);
		}
	},
	kid: {
		path: MOVIE,
		answers: {
			// A Kid account has a max rating. The button sends no request.
			'GET /api/v1/auth/me': async ({ real }) => {
				const me = await real();
				return { ...me, max_rating: '18' };
			}
		}
	},
	featureoff: {
		path: MOVIE,
		answers: {
			'GET /api/v1/my/profile-visibility/hidden-titles': { status: 404, json: { error: 'Feature off', code: 'feature_off' } }
		}
	}
});
