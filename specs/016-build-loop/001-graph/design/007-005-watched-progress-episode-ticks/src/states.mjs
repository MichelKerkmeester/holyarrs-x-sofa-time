// The states of the watched progress panel, the next episode words and the
// watched dates, on top of the season cards of phase 004. One made-up dataset
// (data.mjs) feeds every picture, so the same title, season, episode and
// number read the same everywhere.
import {
	showTitleAnswer,
	showMetadataAnswer,
	showExtrasAnswer,
	showReviewsAnswer,
	showEpisodesAnswer,
	showWatchedAnswer,
	showWatchedFullAnswer,
	showWatchedNoneAnswer,
	downloadsViewAnswer,
	andorMetadataAnswer,
	andorReviewsAnswer,
	andorWatchedAnswer,
	foldersAnswer
} from './data.mjs';

// The owned show, as the owner who manages the Library sees it. The episode
// read, the per-title watched read and the active downloads feed the panel,
// the cards and the rows.
const showAnswers = {
	'GET /api/v1/titles/12': showTitleAnswer,
	'GET /api/v1/metadata/show/800004': showMetadataAnswer,
	'GET /api/v1/extras/show/800004': showExtrasAnswer,
	'GET /api/v1/metadata/show/800004/reviews': showReviewsAnswer,
	'GET /api/v1/library-folders': foldersAnswer,
	'GET /api/v1/titles/12/episodes': showEpisodesAnswer,
	'GET /api/v1/my/watched/show/800004': showWatchedAnswer,
	'GET /api/v1/downloads/view': downloadsViewAnswer
};

// The unowned show, Andor, with nothing watched. The lookup and the extras
// pass through to the demo server, which holds the real title.
const andorAnswers = {
	'GET /api/v1/metadata/show/800007': andorMetadataAnswer,
	'GET /api/v1/metadata/show/800007/reviews': andorReviewsAnswer,
	'GET /api/v1/my/watched/show/800007': andorWatchedAnswer,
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

export default () => ({
	// The hero of the owned show: the progress card above the action row
	// reads Watched 13 of 55 with Next S2 E4, and On your server 22 of 55
	// with Season 3 62% and one segment per season.
	show: {
		path: '/title/show/800004',
		answers: showAnswers
	},
	// The season cards: the card of season 2 adds next up E4 to its date
	// line, and the phone heading reads Next up S2 E4.
	'show-seasons': {
		path: '/title/show/800004',
		answers: showAnswers,
		steps: frameSeasons
	},
	// Season 2 open: the watched rows read their watched day, the last one
	// Watched today, and the next episode row carries the Next up chip.
	'show-open-2': {
		path: '/title/show/800004',
		answers: showAnswers,
		steps: (page, view) => openSeason(page, view, 'Season 2')
	},
	// Every aired episode watched: the panel reads Watched 55 of 55 and no
	// next episode is left.
	'show-full': {
		path: '/title/show/800004',
		answers: { ...showAnswers, 'GET /api/v1/my/watched/show/800004': showWatchedFullAnswer }
	},
	// Nothing watched yet: the watched part stays away and the card keeps
	// the server part alone.
	'show-none': {
		path: '/title/show/800004',
		answers: { ...showAnswers, 'GET /api/v1/my/watched/show/800004': showWatchedNoneAnswer }
	},
	// The unowned show with nothing watched: no progress card at all.
	'show-unowned': {
		path: '/title/show/800007',
		answers: andorAnswers
	}
});
