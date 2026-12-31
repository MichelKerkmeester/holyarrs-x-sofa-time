// HolyArrs as it is today: there are no files on top of the app, so the tool shows the released pages.
// The demo server knows no logos, taglines, scores or media servers. A real Library has them, so the answers add them.
import { readFileSync } from 'node:fs';

const logo = `data:image/png;base64,${readFileSync(new URL('../../variant-up-next-hero/src/logo.png', import.meta.url)).toString('base64')}`;
const IN_LIBRARY = [10, 10, 10, 8, 9, 3];

export default () => ({
	home: { path: '/' },
	account: { path: '/account' },
	'shows-list': { path: '/library?kind=show&layout=rows' },
	'calendar-list': { path: '/calendar?view=list' },
	title: {
		path: '/library/12',
		answers: {
			'GET /api/v1/titles/12': async ({ real }) => {
				const r = await real();
				const seasons = r.show.seasons.map((s, i) => ({ ...s, keep_up_to_date: true, off: 0, in_library: IN_LIBRARY[i] ?? 0, kept: IN_LIBRARY[i] ?? 0 }));
				return { ...r, keep_up_to_date: true, show: { ...r.show, seasons, episodes: 55, not_out_yet: 0, missing: 5, in_library: 50 } };
			},
			'GET /api/v1/metadata/show/800004': async ({ real }) => ({ ...(await real()), logo, tagline: 'Finding a killer without a clue.', certification: 'TV-MA' }),
			'GET /api/v1/extras/show/800004': { backgrounds: [], scores: [{ source: 'imdb', value: 8.1, max: 10, votes: 1000 }] },
			'GET /api/v1/media-servers/watch-links': { links: [{ server: 'Home', kind: 'plex', url: 'https://app.plex.tv/' }] }
		}
	}
});
