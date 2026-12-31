// Pictures of the variant-recommend-sheet mockup. The part states show one
// form alone on the part page, cropped to its box. The page states open the
// form in its real place on the Dune title page, from the round Recommend
// button, with River and Ada picked. The clock of the pictures stands at
// Monday 28 December 2026, 12:00 UTC.
//
// Cast, the same as the present mockup: I am demo.owner. River, Ada and Milo
// follow me back, so the sheet offers those three. Night Owl asked to follow
// me and the request is still open, so Night Owl is not in the sheet. River
// has not watched Dune, Ada has it on the watchlist, Milo already watched it.
// The demo server has no profiles routes, so every state answers them here.
// The title facts come from the demo server itself, so no address of this
// machine is written down.

const MOVIE = '/title/movie/900016';

// The visibility answer the recommend button reads for its switch and
// show-people check. Only enabled and show_people are read.
const VIS = {
	level: 'server',
	handle: 'demo-owner',
	enabled: true,
	approve_followers: true,
	show_people: true,
	bio: '',
	can_publish: true,
	parts: { profile: 'everyone', watched: 'followers', ratings: 'only_me', favourites: 'followers', lists: 'followers', title_follows: 'only_me', totals: 'followers' },
	lists: []
};

const HIDDEN_EMPTY = { hidden: [] };

// People I follow who watched Dune. Night Owl watched it on 26 Dec and Milo
// on 20 Dec, both a finished movie.
const DUNE_PEOPLE = {
	people: [
		{ handle: 'nightowl', display_name: 'Night Owl', avatar_url: '', watched: true, finished: true, ahead: false, watched_day: '2026-12-26' },
		{ handle: 'milo', display_name: 'Milo', avatar_url: '', watched: true, finished: true, ahead: false, watched_day: '2026-12-20' }
	]
};

// The people who follow me back, with their status on Dune.
const RECO_PEOPLE = {
	people: [
		{ handle: 'river', display_name: 'River', avatar_url: '', status: 'not_started' },
		{ handle: 'ada', display_name: 'Ada', avatar_url: '', status: 'watchlist' },
		{ handle: 'milo', display_name: 'Milo', avatar_url: '', status: 'watching' }
	]
};

const PEOPLE_KEY = 'GET /api/v1/my/recommend-people?kind=movie&tmdb_id=900016';

// The answers every title page state needs for the earlier phases.
const titleAnswers = (extra = {}) => ({
	'GET /api/v1/my/profile-visibility/hidden-titles': HIDDEN_EMPTY,
	'GET /api/v1/my/profile-visibility': VIS,
	'GET /api/v1/title-people/movie/900016': DUNE_PEOPLE,
	...extra
});

// Opens the sheet from the round Recommend button in the title actions.
async function openSheet(page) {
	await page.getByRole('button', { name: 'Recommend', exact: true }).click();
}

// Picks River and Ada in the sheet, then moves the pointer away so no hover
// state sits in the picture.
async function pickTwo(page) {
	await page.getByRole('checkbox', { name: 'River Has not watched it' }).click();
	await page.getByRole('checkbox', { name: 'Ada On the watchlist' }).click();
	await page.mouse.move(5, 5);
}

const letters = ['A', 'B', 'C', 'D', 'E'];

// The part page draws a loading state among its states, so the loading marks
// in the picture are wanted, not a fault.
const partState = (v) => ({
	path: `/variant-part?v=${v}`,
	crop: '[data-part]',
	loading: true
});

const pageState = (v) => ({
	path: `${MOVIE}?variant=${v}`,
	answers: titleAnswers({ [PEOPLE_KEY]: RECO_PEOPLE }),
	steps: async (page) => {
		await openSheet(page);
		await pickTwo(page);
	}
});

export default () => ({
	'part-now': partState('now'),
	...Object.fromEntries(letters.map((v) => [`part-${v}`, partState(v)])),
	...Object.fromEntries(letters.map((v) => [`page-${v}`, pageState(v)]))
});
