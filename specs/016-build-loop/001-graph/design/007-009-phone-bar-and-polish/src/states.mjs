// The phone bar, side panel, download fill and finished word. Earlier phases
// stand in the same pictures: season cards, progress, watched, lists, favourite
// and the quiet Drop show action. One dataset feeds every picture.
import {
	showTitleAnswer,
	showMetadataAnswer,
	showExtrasAnswer,
	showReviewsAnswer,
	showEpisodesAnswer,
	showWatchedAnswer,
	downloadsViewAnswer,
	foldersAnswer,
	releasedMetadataAnswer,
	releasedExtrasAnswer,
	releasedWatchedAnswer,
	movieLookupAnswer,
	postPlayAnswer,
	forTitleAnswer,
	favouritesAnswer,
	droppedAnswer,
	severanceTitleAnswer,
	severanceMetadataAnswer,
	severanceEpisodesAnswer,
	severanceWatchedAnswer,
	severanceDownloadsAnswer,
	noPermsMeAnswer
} from './data.mjs';

const showAnswers = {
	'GET /api/v1/titles/12': showTitleAnswer,
	'GET /api/v1/metadata/show/800004': showMetadataAnswer,
	'GET /api/v1/extras/show/800004': showExtrasAnswer,
	'GET /api/v1/metadata/show/800004/reviews': showReviewsAnswer,
	'GET /api/v1/library-folders': foldersAnswer,
	'GET /api/v1/titles/12/episodes': showEpisodesAnswer,
	'GET /api/v1/downloads/view': downloadsViewAnswer
};

const showWatched = {
	'GET /api/v1/my/watched/show/800004': showWatchedAnswer
};

const releasedAnswers = {
	'GET /api/v1/metadata/movie/900011': releasedMetadataAnswer,
	'GET /api/v1/titles/lookup': movieLookupAnswer,
	'GET /api/v1/extras/movie/900011': releasedExtrasAnswer,
	'GET /api/v1/library-folders': foldersAnswer
};

const releasedWatched = {
	'GET /api/v1/my/watched/movie/900011': releasedWatchedAnswer
};

// The lists, favourites and dropped reads every title page of this phase makes.
const marksRead = {
	'GET /api/v1/my/lists/for-title': ({ url }) => forTitleAnswer(url.searchParams.get('kind'), url.searchParams.get('tmdb_id')),
	'GET /api/v1/my/favourites': favouritesAnswer,
	'GET /api/v1/my/dropped': () => droppedAnswer()
};

// Severance has season 2 downloading at 40 percent, or every episode on the server.
function severanceAnswers(mode) {
	return {
		'GET /api/v1/titles/5': severanceTitleAnswer(mode),
		'GET /api/v1/metadata/show/800001': severanceMetadataAnswer,
		'GET /api/v1/titles/5/episodes': () => severanceEpisodesAnswer(mode),
		'GET /api/v1/my/watched/show/800001': () => severanceWatchedAnswer(mode),
		'GET /api/v1/downloads/view': (args) => severanceDownloadsAnswer(mode, args),
		'GET /api/v1/library-folders': foldersAnswer
	};
}

async function park(page) {
	await page.mouse.move(4, 4);
}

// Scroll until the labelled action row has left the screen above.
async function scrollPastActions(page) {
	await page.evaluate(() => {
		const el = document.querySelector('[data-title-actions]');
		if (!el) return;
		const r = el.getBoundingClientRect();
		window.scrollTo(0, window.scrollY + r.bottom + 12);
	});
}

// A section stands in the desktop column and the phone flow. Skip the copy
// without a layout box and clear the sticky page tabs on a phone.
async function scrollToSection(page, testid, offset = 96) {
	await page.evaluate(
		({ testid, offset }) => {
			const els = [...document.querySelectorAll(`[data-testid="${testid}"]`)].filter((e) => e.getClientRects().length > 0);
			const el = els[0];
			if (!el) return;
			const y = el.getBoundingClientRect().top + window.scrollY;
			window.scrollTo(0, Math.max(0, y - offset));
		},
		{ testid, offset }
	);
}

async function scrollToId(page, id, offset) {
	await page.evaluate(
		({ id, offset }) => {
			const el = document.getElementById(id);
			if (!el) return;
			const y = el.getBoundingClientRect().top + window.scrollY;
			window.scrollTo(0, Math.max(0, y - offset));
		},
		{ id, offset }
	);
}

export default () => ({
	// Only Murders keeps 13 of 55 watched and 22 of 55 on the server. On the
	// phone the bar carries Download seasons 4 to 6 and the tab bar is gone.
	'phone-top': {
		path: '/title/show/800004',
		answers: { ...showAnswers, ...showWatched, ...marksRead }
	},
	// Past the labelled row, the bar adds watched, lists and favourite icons.
	'phone-past': {
		path: '/title/show/800004',
		answers: { ...showAnswers, ...showWatched, ...marksRead },
		steps: (page, view) => (view.phone ? scrollPastActions(page) : undefined)
	},
	// Blade Runner keeps the Only Murders counts fixed in the other states.
	// Its mark toast stands above the phone bar and offers Undo.
	'phone-toast': {
		path: '/title/movie/900011',
		answers: { ...releasedAnswers, ...releasedWatched, ...marksRead, 'POST /api/v1/my/plays': postPlayAnswer },
		notices: true,
		steps: async (page) => {
			await page.getByRole('button', { name: 'Mark watched', exact: true }).first().click();
			await page.locator('[data-testid="when-now"]:visible').click();
			await park(page);
		}
	},
	// Season 1 is on the server and watched. Season 2 downloads at 40 percent.
	downloading: {
		path: '/title/show/800001',
		answers: { ...severanceAnswers('downloading'), ...marksRead }
	},
	// Every episode is on the server and watched. The phone scroll shows the
	// On server action beside the three icons, with a green watched check.
	'on-server': {
		path: '/title/show/800001',
		answers: { ...severanceAnswers('on-server'), ...marksRead },
		steps: (page, view) => (view.phone ? scrollPastActions(page) : undefined)
	},
	// The desktop column holds Where to watch, real cast and Related links.
	'desktop-side': {
		path: '/title/show/800001',
		answers: { ...severanceAnswers('on-server'), ...marksRead },
		steps: (page, view) => (view.phone ? undefined : scrollToSection(page, 'title-where'))
	},
	// The phone flow shows Where to watch and the real cast above the shelves.
	'phone-side': {
		path: '/title/show/800001',
		answers: { ...severanceAnswers('on-server'), ...marksRead },
		steps: (page, view) => (view.phone ? scrollToSection(page, 'title-where', 120) : undefined)
	},
	// Related titles come before Videos. Related links follow on the phone.
	rows: {
		path: '/title/show/800001',
		answers: { ...severanceAnswers('on-server'), ...marksRead },
		steps: (page, view) => scrollToId(page, 'title-similar', view.phone ? 120 : 96)
	},
	// This member has neither manage nor ask. No first action means no phone
	// bar, so the usual tab bar stays at the bottom.
	'no-action': {
		path: '/title/movie/900011',
		answers: { ...releasedAnswers, ...releasedWatched, ...marksRead, 'GET /api/v1/auth/me': noPermsMeAnswer }
	},
	// The finished show mirrors in right to left, including the phone bar.
	rtl: {
		path: '/title/show/800001',
		answers: { ...severanceAnswers('on-server'), ...marksRead },
		steps: async (page, view) => {
			await page.evaluate(() => {
				document.documentElement.dir = 'rtl';
			});
			if (view.phone) await scrollToId(page, 'title-similar', 120);
		}
	}
});
