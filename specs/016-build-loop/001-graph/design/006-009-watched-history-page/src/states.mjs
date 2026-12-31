// The screens of phase 009, the watched history page at /settings/watched-history.
// The clock of the pictures stands at Monday 28 December 2026, 12:00 UTC.
// December 2026 holds 13 plays: 9 episodes and 4 movies, one play without a
// date. The panel follows Severance, the show of the newest show entry.
import {
	decemberMonth,
	ownDecemberMonth,
	novemberMonth,
	undatedMonth,
	emptyMonth,
	kidMonth,
	watchedFlags,
	severanceState,
	downloadsView,
	briefArt,
	severanceMeta
} from './data.mjs';

// A fresh copy per answer, so a write in one picture never leaks into another.
const copy = (v) => JSON.parse(JSON.stringify(v));

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// The month answer by the month in the address: the dateless plays for none,
// the asked month for the empty and filter pictures, December otherwise.
const months =
	(december = decemberMonth) =>
	(month) => {
		if (month === 'none') return undatedMonth();
		if (month === '2026-10') return emptyMonth('2026-10');
		if (month === '2026-11') return novemberMonth();
		return december();
	};

// The month read answers by the month in the address. The zone is the viewer's.
const monthRead = (answer) => ({
	'GET /api/v1/my/plays': ({ url }) => copy(answer(url.searchParams.get('month') ?? ''))
});

// The flags of the watch history switch and the linked accounts.
const flags = (enabled, linked) => ({
	'GET /api/v1/my/watched': () => copy(watchedFlags(enabled, linked))
});

// The brief read of the Library answers no artwork on the demo server, so the
// mockup answers it with the posters of the demo titles.
const brief = {
	'GET /api/v1/titles': ({ real, url }) => {
		const ids = url.searchParams.get('ids');
		if (!ids) return real();
		return briefArt(ids.split(',').map(Number));
	}
};

// The panel of the newest show entry reads the plays of Severance and the
// downloads of its Library title. Its metadata and server answers are real.
const panel = {
	'GET /api/v1/my/watched/show/800001': () => copy(severanceState()),
	'GET /api/v1/downloads/view': () => copy(downloadsView())
};

// The answers every picture of the page shares.
const base = (answer, enabled = true, linked = true) => ({
	...monthRead(answer),
	...flags(enabled, linked),
	...brief,
	...panel
});

// Opens the dots menu of one row by the name of its title.
async function openMenu(page, name) {
	const dots = page.getByRole('button', { name: `Actions for ${name}` }).first();
	await dots.scrollIntoViewIfNeeded();
	await dots.click();
}

// Scrolls the wide screen down so the whole panel stands in the picture.
async function toPanel(page, view) {
	if (view.phone) return;
	await page.evaluate(() => window.scrollTo(0, 220));
}

// Opens the list of plays without a date from its button at the end.
async function openUndated(page) {
	const button = page.getByRole('button', { name: /Date unknown/ });
	await button.scrollIntoViewIfNeeded();
	await button.click();
	await page.locator('[data-testid="undated-list"]').evaluate((el) => el.scrollIntoView({ block: 'nearest' }));
	await page.mouse.move(5, 5);
}

const states = {
	// The page with the month of days: the head with the counts and the month
	// switch, the days from today back, and on wide screens the panel beside
	// the list. Show earlier and Date unknown wait at the end of the list.
	filled: {
		path: '/settings/watched-history',
		answers: base(months())
	},
	// The dots menu of a synced row: Change date, Watched again and Remove
	// from my history, with the line that the play stays in Plex.
	menu: {
		path: '/settings/watched-history',
		answers: base(months()),
		steps: async (page, view) => {
			// On a phone the row stands higher, so the menu has room below it
			// and its last item does not end at the screen edge.
			if (view.phone) {
				await page.getByRole('button', { name: 'Actions for Interstellar' }).first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
			}
			await openMenu(page, 'Interstellar');
		}
	},
	// Change date on an own row opens the date sheet with the saved day.
	date: {
		path: '/settings/watched-history',
		answers: base(months()),
		steps: async (page) => {
			await openMenu(page, 'Severance');
			await page.locator('[data-testid="menu-change-date"]').click();
			// Park the pointer off the grid, so no day shows a hover ring.
			await page.mouse.move(5, 5);
		}
	},
	// Remove takes the row out and offers one Undo in a message.
	removed: {
		path: '/settings/watched-history',
		answers: {
			...base(months()),
			'DELETE /api/v1/my/plays/301': { status: 200, json: {} }
		},
		steps: async (page) => {
			await openMenu(page, 'Dune');
			// The panel keeps a mark sheet mounted with the same test id, so the
			// menu item is picked by its role, not by the test id.
			await page.getByRole('menuitem', { name: 'Remove from my history' }).click();
			await page.mouse.move(5, 5);
		},
		notices: true
	},
	// The show panel of Severance on a wide screen, scrolled whole into view.
	panel: {
		path: '/settings/watched-history',
		answers: base(months()),
		steps: (page, view) => toPanel(page, view)
	},
	// The panel while its reads are on the way: skeleton rows only. The answer
	// waits and then stands on its own, because a pass-through would reach the
	// demo after the picture is taken and the browser is closed.
	'panel-loading': {
		path: '/settings/watched-history',
		answers: {
			...base(months()),
			'GET /api/v1/metadata/show/800001': async () => {
				await sleep(10000);
				return copy(severanceMeta());
			}
		},
		steps: (page, view) => toPanel(page, view),
		loading: true
	},
	// The button Date unknown folds the plays without a date open.
	undated: {
		path: '/settings/watched-history',
		answers: base(months()),
		steps: (page) => openUndated(page)
	},
	// Change date on a play without a date: no day is picked, the release row
	// is off and Save waits for a day.
	nodate: {
		path: '/settings/watched-history',
		answers: base(months()),
		steps: async (page) => {
			await openUndated(page);
			// Two rows name Chernobyl, so the dots of the play without a date are
			// picked inside the undated list, not by the first match of the page.
			await page.locator('[data-testid="undated-list"]').getByRole('button', { name: 'Actions for Chernobyl' }).click();
			await page.locator('[data-testid="menu-change-date"]').click();
			await page.mouse.move(5, 5);
		}
	},
	// A past month with no plays: the empty month and the Date unknown button.
	empty: {
		path: '/settings/watched-history?month=2026-10',
		answers: base(months())
	},
	// A month with only movies, filtered to Shows: the counts stay, the list
	// says no shows in this month.
	filter: {
		path: '/settings/watched-history?month=2026-11&kind=show',
		answers: base(months())
	},
	// Watch history is off: the note says hand marks still show, and the own
	// plays of the month stand under it.
	off: {
		path: '/settings/watched-history',
		answers: base(months(ownDecemberMonth), false, true)
	},
	// No linked account: the note asks for a link, the own plays stand under it.
	unlinked: {
		path: '/settings/watched-history',
		answers: base(months(ownDecemberMonth), true, false)
	},
	// The month read on the way: the head without counts and row skeletons.
	loading: {
		path: '/settings/watched-history',
		answers: {
			...base(months()),
			'GET /api/v1/my/plays': async () => {
				await sleep(10000);
				return copy(decemberMonth());
			}
		},
		loading: true
	},
	// The month read failed: the error with Try again, the month switch works.
	error: {
		path: '/settings/watched-history',
		answers: {
			...base(months()),
			'GET /api/v1/my/plays': { status: 500, json: { error: 'no month' } }
		}
	},
	// The poster read of a title outside the Library failed: the row keeps its
	// name and shows the generated placeholder, and its menu works.
	poster: {
		path: '/settings/watched-history',
		answers: {
			...base(months()),
			'GET /api/v1/metadata/show/800006': { status: 500, json: { error: 'no art' } }
		},
		steps: async (page) => {
			await page.locator('[data-testid="history-entry"]', { hasText: 'Dark' }).first().scrollIntoViewIfNeeded();
		}
	},
	// A Kid sees the month through the made-up age limit: the two PG-13 movies
	// stay, the R movies and every show drop, and no show panel stands.
	kid: {
		path: '/settings/watched-history',
		answers: {
			...base(months(kidMonth)),
			'GET /api/v1/auth/me': async ({ real }) => ({
				...(await real()),
				name: 'demo.member',
				role: 'member',
				max_rating: 'PG-13',
				rating_country: 'US',
				perms: []
			})
		}
	}
};

// SHOOT_STATES lists the states one run of shoot.mjs takes, so the demo
// sign-in is not asked for every state at once. Empty takes them all.
const wanted = (typeof process !== 'undefined' ? process.env.SHOOT_STATES ?? '' : '').split(',').filter(Boolean);
export default wanted.length ? Object.fromEntries(wanted.map((k) => [k, states[k]])) : states;
