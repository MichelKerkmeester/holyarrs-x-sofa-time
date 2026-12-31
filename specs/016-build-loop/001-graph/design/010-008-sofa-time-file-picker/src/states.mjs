// The states of the third mockup: the Sofa Time card, the file sheet and the check step of a file.
// One made-up import stands behind every picture of this feature, so the numbers agree.
// Only the states that are new in this mockup stand below. The earlier pictures stay in their own folders.

const ACCOUNT = 'demo.member';

const N = {
	episodes: { total: 1204, matches: 809 },
	movies: { total: 186, matches: 184 },
	ratings: { total: 142, matches: 140 },
	lists: { total: 3, matches: 3, names: ['Weekend films', 'Documentaries', 'To watch with Sam'] },
	watchlist: { total: 20, shows: 12, movies: 8, missing: 7, matches: 13 }
};

const simklStatus = (over = {}) => ({ allowed: true, client_id: true, signed_in: true, waiting: false, on: true, ...over });
const traktStatus = (over = {}) => ({ allowed: true, client_id: true, client_secret: true, signed_in: false, waiting: false, on: false, ...over });

function preview(source, over = {}) {
	return {
		source,
		allowed: true,
		signed_in: true,
		account: ACCOUNT,
		watch_history_on: true,
		partial: false,
		counts: { watched_movies: N.movies.total, watched_episodes: N.episodes.total, plantowatch: N.watchlist.total, library_movies: N.movies.matches, library_shows: 61 },
		parts: {
			movies: { available: true, count: N.movies.total, library_matches: N.movies.matches },
			episodes: { available: true, count: N.episodes.total, library_matches: N.episodes.matches },
			ratings: { available: true, count: N.ratings.total, library_matches: N.ratings.matches },
			watchlist: { available: true, count: N.watchlist.total, library_matches: N.watchlist.matches, shows: N.watchlist.shows, movies: N.watchlist.movies, missing: N.watchlist.missing },
			lists: { available: true, count: N.lists.total, library_matches: N.lists.matches, names: N.lists.names },
			favourites: { available: false, count: 0, library_matches: 0 },
			dropped: { available: false, count: 0, library_matches: 0 }
		},
		...over
	};
}

// The account-only read carries the account name and the owner watch history switch.
const accountOnly = (source, over = {}) => preview(source, { counts: { watched_movies: 0, watched_episodes: 0, plantowatch: 0, library_movies: 0, library_shows: 0 }, ...over });

const base = (over = {}) => ({
	'GET /api/v1/my/simkl': simklStatus(over.simkl),
	'GET /api/v1/my/trakt': traktStatus(over.trakt),
	'GET /api/v1/my/simkl/preview?account_only=true': accountOnly('simkl', over.simklPreview),
	'GET /api/v1/my/trakt/preview?account_only=true': accountOnly('trakt', over.traktPreview)
});

// The one made-up Sofa Time file behind every file picture: its name, size, token and notes.
const FILE = {
	name: 'sofa-time-export.zip',
	bytes: 2431180,
	token: 'made-up',
	notes: {
		undated_movies: 4,
		undated_episodes: 11,
		extra_plays: 2,
		bad_scores: 3,
		unreadable_entries: 5,
		skipped_files: ['ratings-2019.csv', 'ratings-2020.csv', 'watchlist-2021.csv', 'comments.csv', 'tags.csv', 'old-plays.csv', 'profile.json', 'settings.xml'],
		unknown_fields: ['mood', 'priority', 'note_text', 'source_ref', 'imported_at', 'legacy_id', 'folder']
	}
};

// The upload answer: the shared preview fields of the file, all seven parts available, the token and the notes.
function sofaUpload(over = {}) {
	return {
		source: 'sofa_time',
		allowed: true,
		signed_in: true,
		account: ACCOUNT,
		watch_history_on: true,
		partial: false,
		counts: { watched_movies: 203, watched_episodes: 862, plantowatch: 14, library_movies: 190, library_shows: 58 },
		parts: {
			movies: { available: true, count: 203, library_matches: 190 },
			episodes: { available: true, count: 862, library_matches: 800 },
			ratings: { available: true, count: 96, library_matches: 96 },
			watchlist: { available: true, count: 14, library_matches: 11, shows: 9, movies: 5, missing: 6 },
			lists: { available: true, count: 2, library_matches: 2, names: ['Rainy day films', 'Kids movie night'] },
			favourites: { available: true, count: 12, library_matches: 12 },
			dropped: { available: true, count: 5, library_matches: 5 }
		},
		upload_token: FILE.token,
		upload_bytes: FILE.bytes,
		notes: FILE.notes,
		...over
	};
}

// Chooses the made-up file through the Choose file button, the way a person does.
async function chooseFile(page, buffer) {
	const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByTestId('hi-file-choose').click()]);
	await chooser.setFiles({ name: FILE.name, mimeType: 'application/zip', buffer });
}

// A long page may be drawn taller, so no row hides behind the fixed button or the tab bar.
// The height is the content bottom plus the fixed bars at the bottom, so the button sits
// right below the last row instead of floating in empty space. Phone and desktop both.
async function tall(page, view) {
	const m = await page.evaluate(() => {
		const page = document.querySelector('.page');
		if (!page) return null;
		const pad = parseFloat(getComputedStyle(page).paddingBottom) || 0;
		const contentBottom = page.getBoundingClientRect().bottom + window.scrollY - pad;
		let stack = 0;
		for (const el of document.querySelectorAll('body *')) {
			if (getComputedStyle(el).position !== 'fixed') continue;
			const r = el.getBoundingClientRect();
			if (r.height > 0 && r.top > window.innerHeight / 2) stack = Math.max(stack, window.innerHeight - r.top);
		}
		return { contentBottom, stack };
	});
	if (!m) return;
	const base = view.phone ? 844 : 900;
	const h = Math.ceil(m.contentBottom + m.stack + 16);
	if (h > base && h < 2000) await page.setViewportSize({ width: view.phone ? 390 : 1440, height: h });
}

export default () => ({
	// Step 1: the Sofa Time card first, Simkl selected and signed in, Trakt ready.
	source: {
		path: '/settings/import-history',
		answers: base(),
		steps: tall
	},

	// Step 1 while the owner watch history switch is off: Simkl and Trakt disabled, the Sofa Time card still usable.
	off: {
		path: '/settings/import-history',
		answers: base({ simklPreview: { watch_history_on: false }, traktPreview: { watch_history_on: false } }),
		steps: tall
	},

	// The file sheet over step 1: the empty drop zone, Cancel and Choose file.
	file: {
		path: '/settings/import-history?step=file&source=sofa_time',
		answers: base()
	},

	// A file over the zone: the zone lights up.
	'file-over': {
		path: '/settings/import-history?step=file&source=sofa_time',
		answers: base(),
		steps: async (page) => {
			await page.getByTestId('hi-file-drop').waitFor();
			await page.dispatchEvent('[data-testid="hi-file-drop"]', 'dragover', { bubbles: true, cancelable: true });
		}
	},

	// The upload in flight: the sheet says it is reading the file and takes no second one.
	'file-busy': {
		path: '/settings/import-history?step=file&source=sofa_time',
		answers: {
			...base(),
			'POST /api/v1/my/import/sofa-time': async () => {
				await new Promise((r) => setTimeout(r, 20000));
				return sofaUpload();
			}
		},
		loading: true,
		steps: async (page) => {
			await chooseFile(page, Buffer.alloc(1024));
			await page.getByTestId('hi-file-reading').waitFor();
		}
	},

	// A file that is not a readable export: 400 and 415 show the same plain words.
	'file-badfile': {
		path: '/settings/import-history?step=file&source=sofa_time',
		answers: { ...base(), 'POST /api/v1/my/import/sofa-time': { status: 400, json: { error: 'not a sofa time export' } } },
		steps: async (page) => {
			await chooseFile(page, Buffer.alloc(1024));
			await page.getByTestId('hi-file-error').waitFor();
		}
	},

	// A file over 16 MB is refused in the browser. No upload answer stands here, so a request would fault the shoot.
	'file-toolarge': {
		path: '/settings/import-history?step=file&source=sofa_time',
		answers: base(),
		steps: async (page) => {
			await chooseFile(page, Buffer.alloc(17 * 1024 * 1024));
			await page.getByText('This file is larger than 16 MB.').waitFor();
		}
	},

	// The server refuses the content: a 413 has its own words, not the size words.
	'file-toomuch': {
		path: '/settings/import-history?step=file&source=sofa_time',
		answers: { ...base(), 'POST /api/v1/my/import/sofa-time': { status: 413, json: { error: 'too much content' } } },
		steps: async (page) => {
			await chooseFile(page, Buffer.alloc(1024));
			await page.getByText('This export holds more than HolyArrs can read.').waitFor();
		}
	},

	// The upload fails: a 500 answer shows the same words as a network failure, and the sheet says to try again.
	'file-offline': {
		path: '/settings/import-history?step=file&source=sofa_time',
		answers: { ...base(), 'POST /api/v1/my/import/sofa-time': { status: 500, json: { error: 'the network is down' } } },
		steps: async (page) => {
			await chooseFile(page, Buffer.alloc(1024));
			await page.getByText('The file did not reach the server. Try again.').waitFor();
		}
	},

	// The check step of the file: Found in your file, all seven parts, About your file under the switches.
	// The preview lives in page memory, so the state drives the upload first.
	'file-check': {
		path: '/settings/import-history?step=file&source=sofa_time',
		answers: { ...base(), 'POST /api/v1/my/import/sofa-time': sofaUpload() },
		steps: async (page, view) => {
			await chooseFile(page, Buffer.alloc(1024));
			await page.getByText('Found in your file').waitFor();
			await tall(page, view);
		}
	},

	// A reload on the check step of a file: no upload in memory, so step 1 asks for the file again.
	'file-choose-again': {
		path: '/settings/import-history?step=check&source=sofa_time',
		answers: base(),
		steps: async (page, view) => {
			await page.getByText('Choose your Sofa Time file again.').waitFor();
			await tall(page, view);
		}
	}
});
