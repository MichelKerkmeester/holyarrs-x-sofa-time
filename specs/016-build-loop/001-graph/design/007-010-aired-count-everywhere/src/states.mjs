// The states of the aired-count mockup. The demo server holds no files for its shows,
// so each state lays the made-up file counts of this feature over the real answer.
// One source for every picture: FILES says how many episodes of a season are on the server,
// WATCHED says how many the person saw.
//
// Picture addresses: the demo server names its pictures on the fake server one port above
// the API port. The real answer carries no artwork, so each title gets its real poster
// from the demo picture set as a protocol-relative address, which the browser resolves
// to the picture server over plain http and Poster.svelte draws (it takes root-relative
// sources). The poster files are the demo server's own, one per show.

// title id -> season number -> episodes with a file. Only aired episodes get files here.
const FILES = {
	5: { 1: 9, 2: 8 }, // Severance: 17 of 19 aired on the server
	6: { 1: 8, 2: 8 }, // Wednesday: all 16 aired on the server
	11: { 1: 5 }, // Chernobyl: all 5 on the server
	12: { 1: 10, 2: 10, 3: 10, 4: 10, 5: 10, 6: 0 } // Only Murders: 50 of the aired on the server, season 6 still airing
};

// title id -> season number -> episodes the person watched.
const WATCHED = {
	5: { 1: 9, 2: 10 }, // Severance: every aired episode seen, some elsewhere
	6: { 1: 8, 2: 8 }, // Wednesday: all seen
	11: { 1: 5 }, // Chernobyl: all seen
	12: { 1: 10, 2: 10, 3: 10, 4: 10, 5: 10, 6: 3 } // Only Murders: 53 of the aired seen
};

// tmdb id -> poster file of the demo picture set.
const POSTERS = {
	800001: 's95396-p.jpg', // Severance
	800002: 's119051-p.jpg', // Wednesday
	800003: 's87108-p.jpg', // Chernobyl
	800004: 's48830-p.jpg', // Only Murders in the Building
	800005: 's19678-p.jpg', // P-Valley
	800041: 's93405-p.jpg', // Squid Game
	870001: 's80035-p.jpg', // It's Florida, Man
	870002: 's2900-p.jpg', // Below Deck
	870003: 's612-p.jpg', // Expedition Unknown
	870004: 's12135-p.jpg' // Home Town
};

// Lays the file counts over a real /titles answer: per season and per show,
// the aired fields the phase reads next to the fields the server already sends.
// Every show also gets its real poster, which the demo answer does not carry.
function withAired(answer, poster) {
	for (const t of answer?.titles ?? []) {
		const file = POSTERS[t.ids?.tmdb];
		if (file) t.artwork = [poster(file)];
		const files = FILES[t.id];
		if (!files || !t.show) continue;
		let inLibrary = 0;
		let aired = 0;
		let airedInLibrary = 0;
		for (const s of t.show.seasons ?? []) {
			const have = files[s.number] ?? 0;
			s.in_library = have;
			s.aired_in_library = Math.min(have, s.aired ?? 0);
			if (s.number > 0 || s.keep_up_to_date) {
				inLibrary += have;
				aired += s.aired ?? 0;
				airedInLibrary += s.aired_in_library;
			}
		}
		t.show.in_library = inLibrary;
		t.show.aired = aired;
		t.show.aired_in_library = airedInLibrary;
		t.show.gaps = Math.max(0, aired - airedInLibrary);
	}
	return answer;
}

const watchedAnswer = {
	enabled: true,
	linked: true,
	movies: [],
	shows: Object.fromEntries(Object.entries(WATCHED).map(([id, seasons]) => [id, Object.fromEntries(Object.entries(seasons).map(([n, c]) => [String(n), c]))]))
};

export default (run) => {
	const api = new URL(run.url);
	const poster = (file) => `//${api.hostname}:${Number(api.port) + 1}/images/w500/${file}`;
	const answers = {
		'GET /api/v1/titles': async ({ real }) => withAired(await real(), poster),
		'GET /api/v1/my/watched': watchedAnswer
	};

	return {
		note: { path: '/library?kind=show', answers },
		closed: {
			path: '/library?kind=show',
			answers,
			steps: async (page) => {
				await page.getByTestId('aired-count-note-ok').click();
			}
		},
		posters: {
			path: '/library?kind=show&layout=posters',
			answers,
			steps: async (page, view) => {
				// The shows with files and marks stand lower on a phone; scroll them into view.
				if (view.phone) await page.mouse.wheel(0, 1250);
			}
		}
	};
};
