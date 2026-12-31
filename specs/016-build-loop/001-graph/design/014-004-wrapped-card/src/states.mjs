// The states of the Wrapped card. Each state answers the routes the page reads
// from the made-up dataset in data.mjs, so every picture tells one story.
import { monthAnswer, dayAnswer, profileAnswer, settingsAnswer } from './data.mjs';

const profile = async ({ real }) => ({ ...((await real()) ?? {}), ...profileAnswer() });

function answers(opts = {}, monthFn) {
	return {
		'GET /api/v1/my/profile': opts.plainProfile ? async ({ real }) => (await real()) ?? {} : profile,
		'GET /api/v1/my/profile-settings': opts.settings404 ? { status: 404, json: { error: 'not here' } } : settingsAnswer(opts.activity ?? false),
		'GET /api/v1/my/month': monthFn ?? (({ url }) => monthAnswer(url.searchParams.get('month') ?? '2026-12', opts)),
		'GET /api/v1/my/month/day': ({ url }) => dayAnswer(url.searchParams.get('date') ?? '', opts),
		// A Kid account is a different person: a made-up name, a member role and a rating cap.
		...(opts.kid
			? {
					'GET /api/v1/auth/me': async ({ real }) => ({ ...((await real()) ?? {}), max_rating: 'PG-13', role: 'member' }),
					'GET /api/v1/my/profile': async ({ real }) => ({ ...((await real()) ?? {}), display_name: 'Milo', username: 'demo.member' }),
				}
			: {}),
	};
}

// Park the mouse in a corner after a click, so no button tooltip shows in the picture.
const parkMouse = async (page) => {
	await page.mouse.move(4, 4);
	await page.waitForTimeout(300);
};

const openWrapped = async (page) => {
	await page.locator('[data-testid="wrapped-open"]').click();
	await parkMouse(page);
};

const nextPages = (n) => async (page) => {
	for (let i = 0; i < n; i++) await page.getByRole('button', { name: 'Next page' }).click();
	await parkMouse(page);
};

const openAndNext = (n) => async (page) => {
	await openWrapped(page);
	await nextPages(n)(page);
};

export default {
	'open-button': { path: '/profile/viewing?month=2026-11', answers: answers() },
	'running-line': { path: '/profile/viewing', answers: answers() },
	'wrapped-overview': { path: '/profile/viewing?month=2026-11', answers: answers(), steps: openWrapped },
	'wrapped-most-watched': { path: '/profile/viewing?month=2026-11', answers: answers(), steps: openAndNext(1) },
	'wrapped-busiest-day': { path: '/profile/viewing?month=2026-11', answers: answers(), steps: openAndNext(2) },
	'wrapped-top-genre': { path: '/profile/viewing?month=2026-11', answers: answers(), steps: openAndNext(3) },
	'wrapped-watch-time': { path: '/profile/viewing?month=2026-11', answers: answers(), steps: openAndNext(4) },
	'wrapped-missing-fact': { path: '/profile/viewing?month=2026-11', answers: answers({ noGenre: true }), steps: openWrapped },
	'wrapped-not-on-server': { path: '/profile/viewing?month=2026-11', answers: answers({ topNotOnServer: true }), steps: openWrapped },
	'wrapped-no-name': { path: '/profile/viewing?month=2026-11', answers: answers({ plainProfile: true }), steps: openWrapped },
	'kid-wrapped': { path: '/profile/viewing?month=2026-11', answers: answers({ kid: true }), steps: openWrapped },
};
