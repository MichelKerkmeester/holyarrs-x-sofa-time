// States of the maker page (phase 015/005).
// The page calls GET /api/v1/makers/{login}. The demo server has no
// such route, so every state answers it here.

const FOUND = {
	login: 'pixelpaint',
	avatar_url: null,
	plugins: [
		{ id: 'pixelpaint-poster', name: 'Pixelpaint Posters', about: 'Picks a poster for every title from a set of styles.', version: '1.4.0', updated: '2026-12-20', icon: null },
		{ id: 'pixelpaint-subs', name: 'Pixelpaint Subtitles', about: 'Downloads subtitles in the language you pick.', version: '0.9.2', updated: '2026-11-02', icon: null }
	],
	themes: [
		{ id: 'pixelpaint-noir', name: 'Noir', about: 'Dark pages with a single warm accent.', version: '2.1.0', updated: '2026-12-01' },
		{ id: 'pixelpaint-paper', name: 'Paper', about: 'Light pages that read like a printed list.', version: '1.0.3', updated: '2026-10-15' },
		{ id: 'pixelpaint-terminal', name: 'Terminal', about: 'Green text on black, even-width digits.', version: '0.4.0', updated: '2026-09-28' }
	]
};

const EMPTY = {
	login: 'pixelpaint',
	avatar_url: null,
	plugins: [],
	themes: []
};

export default () => ({
	found: {
		path: '/add-ons/makers/pixelpaint',
		answers: {
			'GET /api/v1/makers/pixelpaint': FOUND
		}
	},
	empty: {
		path: '/add-ons/makers/pixelpaint',
		answers: {
			'GET /api/v1/makers/pixelpaint': EMPTY
		}
	},
	notfound: {
		path: '/add-ons/makers/pixelpaint',
		answers: {
			'GET /api/v1/makers/pixelpaint': { status: 404, json: { error: 'Maker not found', code: 'maker_not_found' } }
		}
	},
	error: {
		path: '/add-ons/makers/pixelpaint',
		answers: {
			'GET /api/v1/makers/pixelpaint': { status: 500, json: { error: 'no' } }
		}
	},
	loading: {
		path: '/add-ons/makers/pixelpaint',
		loading: true,
		answers: {
			'GET /api/v1/makers/pixelpaint': async () => {
				await new Promise((r) => setTimeout(r, 10000));
				return FOUND;
			}
		}
	}
});
