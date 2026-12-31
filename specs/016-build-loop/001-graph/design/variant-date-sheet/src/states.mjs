// Pictures of the variant-date-sheet mockup. The part states show one variant
// alone on the part page, cropped to its box. The page states open the variant
// in its real place on the Watched history page, from the row menu of the
// Severance play. The clock of the pictures stands at Monday 28 December 2026.
import { decemberMonth, undatedMonth, watchedFlags, severanceState, downloadsView } from './data.mjs';

const copy = (v) => JSON.parse(JSON.stringify(v));

const months = (month) => {
	if (month === 'none') return undatedMonth();
	return decemberMonth();
};

const monthRead = (answer) => ({
	'GET /api/v1/my/plays': ({ url }) => copy(answer(url.searchParams.get('month') ?? ''))
});

const flags = (enabled, linked) => ({
	'GET /api/v1/my/watched': () => copy(watchedFlags(enabled, linked))
});

const panel = {
	'GET /api/v1/my/watched/show/800001': () => copy(severanceState()),
	'GET /api/v1/downloads/view': () => copy(downloadsView())
};

const base = (answer, enabled = true, linked = true) => ({
	...monthRead(answer),
	...flags(enabled, linked),
	...panel
});

// Open the date sheet of the Severance play from its row menu, then move the
// pointer away so no hover state sits in the picture.
async function openDateSheet(page) {
	const dots = page.getByRole('button', { name: 'Actions for Severance' }).first();
	await dots.scrollIntoViewIfNeeded();
	await dots.click();
	await page.locator('[data-testid="menu-change-date"]').click();
	await page.mouse.move(5, 5);
}

const letters = ['A', 'B', 'C', 'D', 'E'];

const states = {
	'part-now': { path: '/variant-part?v=now', crop: '[data-part]' },
	...Object.fromEntries(letters.map((v) => [`part-${v}`, { path: `/variant-part?v=${v}`, crop: '[data-part]' }])),
	...Object.fromEntries(
		letters.map((v) => [
			`page-${v}`,
			{
				path: `/settings/watched-history?variant=${v}`,
				answers: base(months),
				steps: openDateSheet
			}
		])
	)
};

const wanted = (typeof process !== 'undefined' ? process.env.SHOOT_STATES ?? '' : '').split(',').filter(Boolean);
export default wanted.length ? Object.fromEntries(wanted.map((k) => [k, states[k]])) : states;
