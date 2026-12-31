// The states of the month screen. Each state answers the routes the page reads
// from the made-up dataset in data.mjs, so every picture tells one story.
import { monthAnswer, dayAnswer, profileAnswer, settingsAnswer } from './data.mjs';

const profile = async ({ real }) => ({ ...((await real()) ?? {}), ...profileAnswer() });

function answers(opts = {}, monthFn) {
	return {
		'GET /api/v1/my/profile': profile,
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

const openDay = (date) => async (page) => {
	await page.locator(`[data-date="${date}"]`).click();
};

export default {
	filled: { path: '/profile/viewing', answers: answers() },
	past: { path: '/profile/viewing?month=2026-11', answers: answers() },
	loading: {
		path: '/profile/viewing',
		loading: true,
		answers: answers({}, async () => {
			await new Promise((r) => setTimeout(r, 4000));
			return monthAnswer('2026-12');
		}),
	},
	error: { path: '/profile/viewing', answers: answers({}, () => ({ status: 500, json: { error: 'no' } })) },
	empty: { path: '/profile/viewing?month=2025-06', answers: answers() },
	'history-off': { path: '/profile/viewing', answers: answers({ historyOff: true }) },
	approx: { path: '/profile/viewing', answers: answers({ approx: true }) },
	day: { path: '/profile/viewing', answers: answers(), steps: openDay('2026-12-19') },
	'day-loading': {
		path: '/profile/viewing',
		loading: true,
		answers: {
			...answers(),
			// The day answer alone is slow; the month behind it is already there.
			'GET /api/v1/my/month/day': async () => {
				await new Promise((r) => setTimeout(r, 4000));
				return dayAnswer('2026-12-19');
			},
		},
		steps: openDay('2026-12-19'),
	},
	'day-error': {
		path: '/profile/viewing',
		answers: { ...answers(), 'GET /api/v1/my/month/day': { status: 500, json: { error: 'no' } } },
		steps: openDay('2026-12-19'),
	},
	'day-empty': { path: '/profile/viewing', answers: answers(), steps: openDay('2026-12-03') },
	'day-many': { path: '/profile/viewing?month=2026-10', answers: answers(), steps: openDay('2026-10-14') },
	menu: {
		path: '/profile/viewing',
		answers: answers(),
		steps: async (page) => {
			await page.getByRole('button', { name: /Visible to only you|^Only you$/ }).click();
		},
	},
	shared: { path: '/profile/viewing', answers: answers({ activity: true }) },
	unknown: { path: '/profile/viewing', answers: answers({ settings404: true }) },
	kid: { path: '/profile/viewing', answers: answers({ kid: true }) },
};
