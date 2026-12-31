// The states of the five forms of the phone action bar. One dataset feeds
// every picture, so the same title, word and state read the same on all five
// forms. part-now draws the present bar with the same data; part-A to part-E
// draw one form each, cropped to the box that holds them; page-A to page-E
// put the form in its real place on the title page, scrolled past the labelled
// action row with a sheet open. The demo server answers no /my/ read, so every
// lists, favourites and watched read here is answered by this file.
import {
	showTitleAnswer,
	showEpisodesAnswer,
	showWatchedAnswer,
	duneTitleAnswer,
	parasiteTitleAnswer,
	toy2TitleAnswer,
	releasedWatchedAnswer,
	duneWatchedAnswer,
	andorWatchedAnswer,
	forTitleAnswer,
	listDetailAnswer,
	favouritesAnswer,
	showMetadataAnswer,
	showExtrasAnswer,
	showReviewsAnswer,
	downloadsViewAnswer,
	foldersAnswer
} from './data.mjs';

// A watched read with no plays, for a title nobody has marked.
const noPlays = (kind, tmdb) => ({ kind, key: tmdb, in_library: false, title_id: 0, episodes: [] });

// A watched read with one own play of a movie, marked on a day.
const onePlay = (tmdb, day) => ({
	kind: 'movie',
	key: tmdb,
	in_library: false,
	title_id: 0,
	episodes: [{ season: 0, episode: 0, watched: true, hidden: false, last_watched_at: `${day}T12:00:00.000000000Z`, source: 'own', synced: false, play_id: 41 }]
});

// The lists read of every title of the part page. Andor's read fails, so its
// lists control hides, as the Kid rule says for a read that fails.
const forTitle = ({ url }) => {
	const kind = url.searchParams.get('kind');
	const tmdb = url.searchParams.get('tmdb_id');
	if (kind === 'show' && tmdb === '800007') return { status: 500, json: { message: 'The lists could not be read' } };
	return forTitleAnswer(kind, tmdb);
};

const partAnswers = {
	'GET /api/v1/titles/12': showTitleAnswer,
	'GET /api/v1/titles/2': duneTitleAnswer,
	'GET /api/v1/titles/9': parasiteTitleAnswer,
	'GET /api/v1/titles/4': toy2TitleAnswer,
	'GET /api/v1/titles/12/episodes': showEpisodesAnswer,
	'GET /api/v1/my/watched/show/800004': showWatchedAnswer,
	'GET /api/v1/my/watched/movie/900011': releasedWatchedAnswer,
	'GET /api/v1/my/watched/movie/900026': duneWatchedAnswer,
	'GET /api/v1/my/watched/movie/900016': onePlay('900016', '2026-12-22'),
	'GET /api/v1/my/watched/movie/900012': noPlays('movie', '900012'),
	'GET /api/v1/my/watched/movie/900022': noPlays('movie', '900022'),
	'GET /api/v1/my/watched/show/870003': noPlays('show', '870003'),
	'GET /api/v1/my/watched/show/800007': andorWatchedAnswer,
	'GET /api/v1/my/lists/for-title': forTitle,
	'GET /api/v1/my/favourites': favouritesAnswer,
	'GET /api/v1/my/dropped': () => ({ dropped: [] })
};

// The title page of Only Murders, as the present mockup draws it, plus the
// list reads the picker sheet makes when it opens.
const showAnswers = {
	'GET /api/v1/titles/12': showTitleAnswer,
	'GET /api/v1/metadata/show/800004': showMetadataAnswer,
	'GET /api/v1/extras/show/800004': showExtrasAnswer,
	'GET /api/v1/metadata/show/800004/reviews': showReviewsAnswer,
	'GET /api/v1/library-folders': foldersAnswer,
	'GET /api/v1/titles/12/episodes': showEpisodesAnswer,
	'GET /api/v1/downloads/view': downloadsViewAnswer,
	'GET /api/v1/my/watched/show/800004': showWatchedAnswer,
	'GET /api/v1/my/lists/for-title': forTitle,
	'GET /api/v1/my/favourites': favouritesAnswer,
	'GET /api/v1/my/dropped': () => ({ dropped: [] }),
	'GET /api/v1/my/lists/1': () => listDetailAnswer(1, 'show', '800004'),
	'GET /api/v1/my/lists/2': () => listDetailAnswer(2, 'show', '800004'),
	'GET /api/v1/my/lists/3': () => listDetailAnswer(3, 'show', '800004'),
	'GET /api/v1/my/lists/4': () => listDetailAnswer(4, 'show', '800004'),
	'GET /api/v1/my/lists/5': () => listDetailAnswer(5, 'show', '800004'),
	'GET /api/v1/my/lists/6': () => listDetailAnswer(6, 'show', '800004')
};

async function park(page) {
	await page.mouse.move(4, 4);
}

// Scroll until the labelled action row has left the screen above, so the bar
// brings its secondary controls in.
async function scrollPastActions(page) {
	await page.evaluate(() => {
		const el = document.querySelector('[data-title-actions]');
		if (!el) return;
		const r = el.getBoundingClientRect();
		window.scrollTo(0, window.scrollY + r.bottom + 12);
	});
}

// The phone picture: past the labelled row, then the sheet the bar's own
// lists control opens. D folds the controls behind its More button instead.
async function openFromBar(page, view, more) {
	if (!view.phone) {
		await page.evaluate(() => {
			const el = document.querySelector('[data-title-actions]');
			if (!el) return;
			const y = el.getBoundingClientRect().top + window.scrollY;
			window.scrollTo(0, Math.max(0, y - 96));
		});
		return;
	}
	await scrollPastActions(page);
	await page.waitForTimeout(400);
	await page.locator(more ? '[data-testid="phone-bar-more"]' : '[data-testid="hero-lists-phone"]').first().click();
	await park(page);
}

export default () => {
	const part = (v) => ({ path: `/variant-part?v=${v}`, answers: partAnswers, crop: '[data-part]' });
	const pageState = (k) => ({ path: `/title/show/800004?variant=${k}`, answers: showAnswers, steps: (page, view) => openFromBar(page, view, k === 'D') });

	return {
		'part-now': part('now'),
		'part-A': part('A'),
		'part-B': part('B'),
		'part-C': part('C'),
		'part-D': part('D'),
		'part-E': part('E'),
		'page-A': pageState('A'),
		'page-B': pageState('B'),
		'page-C': pageState('C'),
		'page-D': pageState('D'),
		'page-E': pageState('E')
	};
};
