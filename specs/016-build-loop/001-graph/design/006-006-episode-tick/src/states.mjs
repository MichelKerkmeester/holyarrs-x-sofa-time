// The screens of phase 006, the episode tick on a Library show.
// Only Murders in the Building (tmdb 800004) is in the Library with season 6
// episode 1 and 2 watched. Andor (tmdb 800007) is not in the Library.
import { NOW, omitbState, outsideState } from './data.mjs';

// A fresh copy per answer, so a write in one picture never leaks into another.
const copy = (v) => JSON.parse(JSON.stringify(v));

// Scrolls the seasons into view so the ticks stand in the picture.
async function toSeasons(page) {
	await page.locator('[data-testid="season-row"]').evaluate((el) => el.scrollIntoView({ block: 'start' }));
	await page.mouse.wheel(0, -120);
}

export default {
	// The title page of a Library show with the ticks on the aired episodes.
	// On the phone the shelf also scrolls to episode 3, so a pressed and an
	// unpressed tick stand side by side in the picture.
	filled: {
		path: '/title/show/800004',
		answers: {
			'GET /api/v1/my/watched/show/800004': () => copy(omitbState())
		},
		steps: async (page, view) => {
			await toSeasons(page);
			if (view.phone) {
				await page.locator('[data-testid="play-tick"][data-season="6"][data-episode="3"]').evaluate((el) => el.scrollIntoView({ inline: 'nearest', block: 'nearest' }));
			}
		}
	},
	// One press on the tick of season 6 episode 3: the toast with Undo shows.
	ticked: {
		path: '/title/show/800004',
		answers: {
			'GET /api/v1/my/watched/show/800004': () => copy(omitbState()),
			'POST /api/v1/my/plays': { status: 201, json: { ids: [105], title_id: 12, watched_at: NOW } }
		},
		steps: async (page) => {
			await toSeasons(page);
			await page.locator('[data-testid="play-tick"][data-season="6"][data-episode="3"]').click();
		},
		notices: true
	},
	// A show outside the Library draws no tick, also not on aired episodes.
	outside: {
		path: '/title/show/800007',
		answers: {
			'GET /api/v1/my/watched/show/800007': () => copy(outsideState())
		},
		steps: toSeasons
	}
};
