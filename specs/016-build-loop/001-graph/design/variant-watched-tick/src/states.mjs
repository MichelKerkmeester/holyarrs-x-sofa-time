// Show the controls in the open season before any tick is pressed.
import {
	decemberMonth,
	watchedFlags,
	severanceState,
	downloadsView,
	briefArt,
	severanceMeta
} from './data.mjs';

const copy = (v) => JSON.parse(JSON.stringify(v));

// The month answer of GET /api/v1/my/plays.
const monthRead = {
	'GET /api/v1/my/plays': ({ url }) => copy(decemberMonth())
};

// The flags of the watch history switch and the linked accounts.
const flags = {
	'GET /api/v1/my/watched': () => copy(watchedFlags(true, true))
};

// The brief read of the Library answers the posters of the demo titles.
const brief = {
	'GET /api/v1/titles': ({ real, url }) => {
		const ids = url.searchParams.get('ids');
		if (!ids) return real();
		return briefArt(ids.split(',').map(Number));
	}
};

// The panel of the newest show entry reads the plays of Severance, its
// metadata, its seasons, its server episodes and the downloads.
const panel = {
	'GET /api/v1/my/watched/show/800001': () => copy(severanceState()),
	'GET /api/v1/metadata/show/800001': () => copy(severanceMeta()),
	'GET /api/v1/metadata/show/800001/seasons/1': () => ({
		episodes: Array.from({ length: 9 }, (_, i) => {
			const day = new Date(Date.UTC(2022, 1, 18 + i * 7));
			return { number: i + 1, name: `Episode ${i + 1}`, air_day: day.toISOString().slice(0, 10) };
		})
	}),
	'GET /api/v1/metadata/show/800001/seasons/2': () => ({
		episodes: Array.from({ length: 10 }, (_, i) => {
			const day = new Date(Date.UTC(2025, 0, 17 + i * 7));
			return { number: i + 1, name: `Episode ${i + 1}`, air_day: day.toISOString().slice(0, 10) };
		})
	}),
	'GET /api/v1/titles/5/episodes': () => ({ episodes: [] }),
	'GET /api/v1/downloads/view': () => copy(downloadsView())
};

const base = {
	...monthRead,
	...flags,
	...brief,
	...panel
};

async function toPanel(page, view) {
	const panel = page.locator('[data-testid="history-panel"]');
	const season = panel.locator('[data-season="1"][data-episode="0"][aria-pressed="true"]');
	await season.waitFor({ state: 'visible' });
	await panel.locator('[data-season="2"][data-episode="0"][aria-pressed="mixed"]').waitFor({ state: 'visible' });
	await panel.locator('[data-season="2"][data-episode="8"][aria-pressed="false"]').waitFor({ state: 'visible' });
	// Leave room for the show summary above the seasons on a narrow screen.
	const anchor = view.phone ? season : panel;
	await anchor.evaluate((el, phone) => {
		if (phone) el.style.scrollMarginBlockStart = '14vh';
		el.scrollIntoView({ block: 'start', behavior: 'instant' });
	}, view.phone);
	await page.mouse.move(5, 5);
}

const partState = (v) => ({
	path: `/variant-part?v=${v}`,
	crop: '[data-part]'
});

const pageState = (v) => ({
	path: `/settings/watched-history?variant=${v}`,
	answers: base,
	steps: toPanel
});

const states = {
	'part-now': partState('now'),
	'part-A': partState('A'),
	'part-B': partState('B'),
	'part-C': partState('C'),
	'part-D': partState('D'),
	'part-E': partState('E'),
	'page-A': pageState('A'),
	'page-B': pageState('B'),
	'page-C': pageState('C'),
	'page-D': pageState('D'),
	'page-E': pageState('E')
};

// SHOOT_STATES lists the states one run of shoot.mjs takes, so the demo
// sign-in is not asked for every state at once. Empty takes them all.
const wanted = (typeof process !== 'undefined' ? process.env.SHOOT_STATES ?? '' : '').split(',').filter(Boolean);
export default wanted.length ? Object.fromEntries(wanted.map((k) => [k, states[k]])) : states;
