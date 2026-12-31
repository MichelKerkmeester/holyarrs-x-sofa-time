// The lists pill, the favourite heart, the mark toast that takes a movie off
// the Watchlist, and the dropped line of a show. The earlier phases stand in
// the same pictures: the facts card, the season cards, the progress panel and
// the watched button with its date. One dataset feeds every picture.
import {
	showTitleAnswer,
	showMetadataAnswer,
	showExtrasAnswer,
	showReviewsAnswer,
	showEpisodesAnswer,
	showWatchedAnswer,
	downloadsViewAnswer,
	foldersAnswer,
	movieMetadataAnswer,
	movieLookupAnswer,
	movieExtrasAnswer,
	movieWatchedAnswer,
	releasedMetadataAnswer,
	releasedExtrasAnswer,
	releasedWatchedAnswer,
	postPlayAnswer,
	forTitleAnswer,
	listDetailAnswer,
	favouritesAnswer,
	droppedAnswer,
	DROPPED_SHOW,
	LISTS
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

const movieAnswers = {
	'GET /api/v1/metadata/movie/900026': movieMetadataAnswer,
	'GET /api/v1/titles/lookup': movieLookupAnswer,
	'GET /api/v1/extras/movie/900026': movieExtrasAnswer,
	'GET /api/v1/library-folders': foldersAnswer
};

const releasedAnswers = {
	'GET /api/v1/metadata/movie/900011': releasedMetadataAnswer,
	'GET /api/v1/titles/lookup': movieLookupAnswer,
	'GET /api/v1/extras/movie/900011': releasedExtrasAnswer,
	'GET /api/v1/library-folders': foldersAnswer
};

const movieWatched = {
	'GET /api/v1/my/watched/movie/900026': movieWatchedAnswer
};

const releasedWatched = {
	'GET /api/v1/my/watched/movie/900011': releasedWatchedAnswer
};

const showWatched = {
	'GET /api/v1/my/watched/show/800004': showWatchedAnswer
};

// The lists, favourites and dropped reads every title page of this phase makes.
const marksRead = {
	'GET /api/v1/my/lists/for-title': ({ url }) => forTitleAnswer(url.searchParams.get('kind'), url.searchParams.get('tmdb_id')),
	'GET /api/v1/my/favourites': favouritesAnswer,
	'GET /api/v1/my/dropped': () => droppedAnswer()
};

function pickerReads(kind, tmdb) {
	const out = {};
	for (const l of LISTS) out[`GET /api/v1/my/lists/${l.list_id}`] = () => listDetailAnswer(l.list_id, kind, tmdb);
	return out;
}

async function openPicker(page, view) {
	const trigger = page.locator('[data-testid="hero-lists"]:visible');
	if (view.phone) await trigger.click();
	else await trigger.locator('button').click();
	await page.locator('[data-testid="list-row-1"]:visible').waitFor();
}

async function park(page) {
	await page.mouse.move(4, 4);
}

export default () => ({
	// Blade Runner 2049 is on two lists. The pill, the Watchlist words, the
	// open heart and the facts card row all read the same memberships.
	movie: {
		path: '/title/movie/900011',
		answers: { ...releasedAnswers, ...releasedWatched, ...marksRead }
	},
	// The picker is a popover on desktop and a sheet with poster, X and Done
	// on the phone. Film club shows its owner, demo.member.
	picker: {
		path: '/title/movie/900011',
		answers: { ...releasedAnswers, ...releasedWatched, ...marksRead, ...pickerReads('movie', '900011') },
		steps: async (page, view) => {
			await openPicker(page, view);
			await park(page);
		}
	},
	// Weekend films is ticked. Its row turns green with 10, just added, the
	// pill reads 3 lists, and one toast offers Undo.
	'picker-tick': {
		path: '/title/movie/900011',
		answers: {
			...releasedAnswers,
			...releasedWatched,
			...marksRead,
			...pickerReads('movie', '900011'),
			'POST /api/v1/my/lists/3/items': { status: 201, json: { id: 503, item_id: 503 } }
		},
		notices: true,
		steps: async (page, view) => {
			await openPicker(page, view);
			await page.locator('[data-testid="list-row-3"]:visible').click();
			await park(page);
		}
	},
	// Dune has a play, so the Watchlist is not counted. Its row is unticked
	// and disabled with the note. Sci-fi night still counts, and the heart is
	// filled red because Dune is a favourite.
	watched: {
		path: '/title/movie/900026',
		answers: { ...movieAnswers, ...movieWatched, ...marksRead, ...pickerReads('movie', '900026') },
		steps: async (page, view) => {
			await page.getByRole('button', { name: 'Watched', exact: true }).first().waitFor();
			await openPicker(page, view);
			await park(page);
		}
	},
	// Mark watched on Blade Runner. The toast says it left the Watchlist and
	// offers Undo. The pill drops to one list and the Watchlist words go away.
	'mark-toast': {
		path: '/title/movie/900011',
		answers: {
			...releasedAnswers,
			...releasedWatched,
			...marksRead,
			'POST /api/v1/my/plays': postPlayAnswer
		},
		notices: true,
		steps: async (page) => {
			await page.getByRole('button', { name: 'Mark watched', exact: true }).first().click();
			await page.locator('[data-testid="when-now"]:visible').click();
			await park(page);
		}
	},
	// The heart pressed fills red and exposes aria-pressed. No toast shows.
	heart: {
		path: '/title/movie/900011',
		answers: {
			...releasedAnswers,
			...releasedWatched,
			...marksRead,
			'PUT /api/v1/my/favourites': {
				status: 200,
				json: { favourite: { kind: 'movie', tmdb_id: '900011', ref: '', title_id: 0, name: 'Blade Runner 2049', created_at: '2026-12-28T12:00:00Z' } }
			}
		},
		steps: async (page) => {
			await page.locator('[data-testid="hero-favourite"]:visible').click();
			await park(page);
		}
	},
	// The show has 13 of 55 watched and 22 of 55 on the server. Drop show is
	// the quiet last button after More. The show is on the Watchlist.
	show: {
		path: '/title/show/800004',
		answers: { ...showAnswers, ...showWatched, ...marksRead }
	},
	// The same show dropped on 20 Dec 2026. The Dropped line with Bring back
	// keeps its place above the main action. The progress panel keeps its width.
	'show-dropped': {
		path: '/title/show/800004',
		answers: { ...showAnswers, ...showWatched, ...marksRead, 'GET /api/v1/my/dropped': () => droppedAnswer([DROPPED_SHOW]) }
	}
});
