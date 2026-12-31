// The states of the season cards and the episode rows, on top of the states
// of phases 002 and 003. One made-up dataset (data.mjs) feeds every picture,
// so the same title, season, episode and number read the same everywhere.
import {
	showTitleAnswer,
	showMetadataAnswer,
	showExtrasAnswer,
	showReviewsAnswer,
	showEpisodesAnswer,
	showPlaysAnswer,
	downloadsViewAnswer,
	andorMetadataAnswer,
	andorReviewsAnswer,
	andorSeasonFailAnswer,
	memberMeAnswer,
	kidMeAnswer,
	foldersAnswer
} from './data.mjs';

// The owned show, as the owner who manages the Library sees it. The episode
// read, the plays read and the active downloads feed the cards and the rows.
const showAnswers = {
	'GET /api/v1/titles/12': showTitleAnswer,
	'GET /api/v1/metadata/show/800004': showMetadataAnswer,
	'GET /api/v1/extras/show/800004': showExtrasAnswer,
	'GET /api/v1/metadata/show/800004/reviews': showReviewsAnswer,
	'GET /api/v1/library-folders': foldersAnswer,
	'GET /api/v1/titles/12/episodes': showEpisodesAnswer,
	'GET /api/v1/titles/12/plays': showPlaysAnswer,
	'GET /api/v1/downloads/view': downloadsViewAnswer
};

// The unowned show, Andor. The lookup and the extras pass through to the demo
// server, which holds the real title. The reviews answer stays empty, so no
// failure line shows.
const andorAnswers = {
	'GET /api/v1/metadata/show/800007': andorMetadataAnswer,
	'GET /api/v1/metadata/show/800007/reviews': andorReviewsAnswer,
	'GET /api/v1/library-folders': foldersAnswer
};

// Scroll so the seasons section sits under the top of the frame.
async function frameSeasons(page, view) {
	await page.evaluate((offset) => {
		const el = document.querySelector('[data-testid="season-row"]');
		if (!el) return;
		const y = el.getBoundingClientRect().top + window.scrollY;
		window.scrollTo(0, Math.max(0, y - offset));
	}, view.phone ? 130 : 120);
}

// Scroll one season card under the top of the frame.
async function scrollCard(page, name, offset) {
	await page.evaluate(
		({ name, offset }) => {
			const el = [...document.querySelectorAll('[data-testid="season-card"]')].find((c) => c.textContent.includes(name));
			if (!el) return;
			const y = el.getBoundingClientRect().top + window.scrollY;
			window.scrollTo(0, Math.max(0, y - offset));
		},
		{ name, offset }
	);
}

// Open one season card and frame it with its episode rows.
async function openSeason(page, view, name) {
	await page.locator('[data-testid="season-card"]', { hasText: name }).locator('button.head').click();
	await page.locator('[data-testid="episode"]').first().waitFor({ state: 'visible' });
	await scrollCard(page, name, view.phone ? 125 : 90);
}

// Open the dots menu of one season card, with room below for the menu.
async function openDots(page, view, name) {
	await scrollCard(page, name, view.phone ? 210 : 200);
	await page.getByRole('button', { name: `Actions for ${name}` }).click();
	await page.getByRole('menu').waitFor({ state: 'visible' });
}

// Open the dots menu of season 6 and choose Save to device, so the sheet
// stands on the page it was opened from.
async function openSaveSheet(page, view) {
	await openDots(page, view, 'Season 6');
	await page.getByRole('menuitem', { name: 'Save to device' }).click();
	await page.locator('dialog.ui-sheet:visible').waitFor({ state: 'visible' });
}

// Click the Download button of the first season card of the unowned show,
// so the add dialog opens over the page.
async function openAddDialog(page, view) {
	await scrollCard(page, 'Season 1', view.phone ? 130 : 140);
	await page.getByRole('button', { name: 'Download season 1' }).click();
	await page.locator('dialog.ui-sheet:visible').waitFor({ state: 'visible' });
}

// Open season 1 of the unowned show while the season read fails, so the
// error with its retry shows in the opened card.
async function openSeasonError(page, view) {
	await page.locator('[data-testid="season-card"]', { hasText: 'Season 1' }).locator('button.head').click();
	await page.locator('.ui-loaderr').waitFor({ state: 'visible' });
	await scrollCard(page, 'Season 1', view.phone ? 125 : 90);
}

export default () => ({
	// Every season card closed: the state line, the watched circle and the
	// dots of a manager on each card, specials last.
	show: {
		path: '/title/show/800004',
		answers: showAnswers,
		steps: frameSeasons
	},
	// Season 6 open: two episodes on the server with Save, three to download,
	// five not out yet, and the season actions above the rows.
	'show-open-6': {
		path: '/title/show/800004',
		answers: showAnswers,
		steps: (page, view) => openSeason(page, view, 'Season 6')
	},
	// Season 4 open: two rows failed, the rest to download.
	'show-open-4': {
		path: '/title/show/800004',
		answers: showAnswers,
		steps: (page, view) => openSeason(page, view, 'Season 4')
	},
	// Season 3 open: every row downloading, the card bar at 62 percent.
	'show-open-3': {
		path: '/title/show/800004',
		answers: showAnswers,
		steps: (page, view) => openSeason(page, view, 'Season 3')
	},
	// The dots menu of season 1: Download season 1, Check releases and Save
	// to device, the first in the accent colour.
	'show-dots': {
		path: '/title/show/800004',
		answers: showAnswers,
		steps: (page, view) => openDots(page, view, 'Season 1')
	},
	// Save to device chosen on season 6: the sheet lists the two files on the
	// server, over the page it was opened from.
	'show-save': {
		path: '/title/show/800004',
		answers: showAnswers,
		steps: openSaveSheet
	},
	// A member on the owned show, season 5 open: no dots, no Download, a
	// Request button on every row.
	'show-member': {
		path: '/title/show/800004',
		answers: { 'GET /api/v1/auth/me': memberMeAnswer, ...showAnswers },
		steps: (page, view) => openSeason(page, view, 'Season 5')
	},
	// The made-up Kid on the same page. The show carries no age rating, so
	// this reads the same as the member.
	'show-kid': {
		path: '/title/show/800004',
		answers: { 'GET /api/v1/auth/me': kidMeAnswer, ...showAnswers },
		steps: (page, view) => openSeason(page, view, 'Season 5')
	},
	// A member on the unowned show, season 1 open: metadata cards with the
	// year and the episode count, Request on every row.
	'show-unowned': {
		path: '/title/show/800007',
		answers: { 'GET /api/v1/auth/me': memberMeAnswer, ...andorAnswers },
		steps: (page, view) => openSeason(page, view, 'Season 1')
	},
	// The owner on the unowned show: Download on every card, and the add
	// dialog over the page when one is clicked.
	'show-unowned-add': {
		path: '/title/show/800007',
		answers: andorAnswers,
		steps: openAddDialog
	},
	// The owner on the unowned show, season 1 open while the season read
	// fails: the error block with its retry inside the opened card.
	'show-unowned-failed': {
		path: '/title/show/800007',
		answers: { ...andorAnswers, 'GET /api/v1/metadata/show/800007/seasons/1': andorSeasonFailAnswer },
		steps: openSeasonError
	}
});
