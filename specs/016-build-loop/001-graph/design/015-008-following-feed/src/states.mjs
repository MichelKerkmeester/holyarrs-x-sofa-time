// States of the following feed, followed lists and title people (phase 015/008).
// The pages call GET /api/v1/profiles/following, .../following/lists and
// /api/v1/title-people/{kind}/{tmdb_id}. The demo server has no such routes,
// so every state answers them here. The title page also keeps the hide
// button of phase 006, so its hidden-titles answer is here too.

const IMG = 'http://127.0.0.1:23799/images';
const poster = (file) => `${IMG}/w500/${file}`;

const P = {
	dune: poster('m438631-p.jpg'),
	bladeRunner: poster('m335984-p.jpg'),
	arrival: poster('m329865-p.jpg'),
	severance: poster('s95396-p.jpg'),
	lastOfUs: poster('s100088-p.jpg'),
	andor: poster('s83867-p.jpg'),
	wednesday: poster('s119051-p.jpg')
};

const NIGHTOWL = { handle: 'nightowl', display_name: 'Night Owl', avatar_url: '' };
const RIVER = { handle: 'river', display_name: 'River', avatar_url: '' };
const ADA = { handle: 'ada', display_name: 'Ada', avatar_url: '' };

// The same plays in every feed state. What changes between `following` and
// `following-hidden` is only my own reach, which no picture shows: the
// episodes array holds the episodes up to my reach, the rest stay hidden.
// Night Owl watched Severance S2 E1-E3 and River watched The Last of Us
// S1 E1-E5 on 27 Dec. Movies keep no episodes.
function feed(sevEpisodes, tlouEpisodes) {
	return {
		items: [
			{
				id: '12:show:800001:2:1',
				person: NIGHTOWL,
				kind: 'show',
				tmdb_id: '800001',
				name: 'Severance',
				poster_path: P.severance,
				watched_day: '2026-12-27',
				episodes: sevEpisodes,
				episode_count: sevEpisodes.length
			},
			{
				id: '14:show:800008:1:1',
				person: RIVER,
				kind: 'show',
				tmdb_id: '800008',
				name: 'The Last of Us',
				poster_path: P.lastOfUs,
				watched_day: '2026-12-27',
				episodes: tlouEpisodes,
				episode_count: tlouEpisodes.length
			},
			{
				id: '15:movie:900011:0:0',
				person: ADA,
				kind: 'movie',
				tmdb_id: '900011',
				name: 'Blade Runner 2049',
				poster_path: P.bladeRunner,
				watched_day: '2026-12-26',
				episodes: [],
				episode_count: 0
			},
			{
				id: '12:movie:900016:0:0',
				person: NIGHTOWL,
				kind: 'movie',
				tmdb_id: '900016',
				name: 'Dune',
				poster_path: P.dune,
				watched_day: '2026-12-26',
				episodes: [],
				episode_count: 0
			},
			{
				id: '12:movie:900004:0:0',
				person: NIGHTOWL,
				kind: 'movie',
				tmdb_id: '900004',
				name: 'Arrival',
				poster_path: P.arrival,
				watched_day: '2026-12-25',
				episodes: [],
				episode_count: 0
			}
		],
		next_cursor: 'page-2',
		followed: 4
	};
}

const ep = (season, from, to) => Array.from({ length: to - from + 1 }, (_, i) => ({ season, episode: from + i }));

// My reach is Severance S2 E3 and The Last of Us S1 E5: every episode shows.
const FEED = feed(ep(2, 1, 3), ep(1, 1, 5));
// My reach is Severance S2 E1 and The Last of Us S1 E2: the later episodes stay hidden.
const FEED_HIDDEN = feed(ep(2, 1, 1), ep(1, 1, 2));

const LISTS = {
	lists: [
		{
			person: NIGHTOWL,
			list_id: 2,
			kind: 'personal',
			name: 'Friday films',
			item_count: 8,
			sample_items: [
				{ kind: 'movie', tmdb_id: '900016', name: 'Dune', poster_path: P.dune },
				{ kind: 'movie', tmdb_id: '900004', name: 'Arrival', poster_path: P.arrival },
				{ kind: 'movie', tmdb_id: '900011', name: 'Blade Runner 2049', poster_path: P.bladeRunner },
				{ kind: 'show', tmdb_id: '800001', name: 'Severance', poster_path: P.severance }
			],
			on_server_count: 5
		},
		{
			person: NIGHTOWL,
			list_id: 3,
			kind: 'personal',
			name: 'Slow burns',
			item_count: 5,
			sample_items: [
				{ kind: 'show', tmdb_id: '800001', name: 'Severance', poster_path: P.severance },
				{ kind: 'show', tmdb_id: '800007', name: 'Andor', poster_path: P.andor },
				{ kind: 'show', tmdb_id: '800008', name: 'The Last of Us', poster_path: P.lastOfUs }
			],
			on_server_count: 3
		},
		{
			person: RIVER,
			list_id: 7,
			kind: 'personal',
			name: 'Sunday shows',
			item_count: 6,
			sample_items: [
				{ kind: 'show', tmdb_id: '800008', name: 'The Last of Us', poster_path: P.lastOfUs },
				{ kind: 'show', tmdb_id: '800001', name: 'Severance', poster_path: P.severance },
				{ kind: 'show', tmdb_id: '800002', name: 'Wednesday', poster_path: P.wednesday },
				{ kind: 'show', tmdb_id: '800007', name: 'Andor', poster_path: P.andor }
			],
			on_server_count: 4
		}
	],
	next_cursor: ''
};

// People I follow who watched Severance. Night Owl has no score because
// their ratings part is not open (phase 004). River is ahead of me.
const TITLE_PEOPLE = {
	people: [
		{ handle: 'nightowl', display_name: 'Night Owl', avatar_url: '', watched: true, finished: false, ahead: false, watched_day: '2026-12-27' },
		{ handle: 'river', display_name: 'River', avatar_url: '', watched: true, finished: false, ahead: true, score: 9, watched_day: '2026-12-20' },
		{ handle: 'ada', display_name: 'Ada', avatar_url: '', watched: true, finished: false, ahead: false, watched_day: '2026-12-22' }
	]
};

const feedAnswers = (answer) => ({
	'GET /api/v1/profiles/following': answer
});

export default () => ({
	following: {
		path: '/profiles/following',
		answers: feedAnswers(FEED)
	},
	'following-hidden': {
		path: '/profiles/following',
		answers: feedAnswers(FEED_HIDDEN)
	},
	'following-nobody': {
		path: '/profiles/following',
		answers: feedAnswers({ items: [], next_cursor: '', followed: 0 })
	},
	'following-nothing': {
		path: '/profiles/following',
		answers: feedAnswers({ items: [], next_cursor: '', followed: 4 })
	},
	'following-loading': {
		path: '/profiles/following',
		loading: true,
		answers: {
			'GET /api/v1/profiles/following': async () => {
				await new Promise((r) => setTimeout(r, 10000));
				return FEED;
			}
		}
	},
	'following-error': {
		path: '/profiles/following',
		answers: {
			'GET /api/v1/profiles/following': { status: 500, json: { error: 'no' } }
		}
	},
	lists: {
		path: '/profiles/following/lists',
		answers: {
			'GET /api/v1/profiles/following/lists': LISTS
		}
	},
	'lists-empty': {
		path: '/profiles/following/lists',
		answers: {
			'GET /api/v1/profiles/following/lists': { lists: [], next_cursor: '' }
		}
	},
	'title-people': {
		path: '/title/show/800001',
		answers: {
			'GET /api/v1/my/profile-visibility/hidden-titles': { hidden: [] },
			'GET /api/v1/title-people/show/800001': TITLE_PEOPLE
		},
		// The section stands below the hero. Scroll it into view so all
		// three people show in the picture.
		steps: async (page) => {
			await page.evaluate(() => {
				document.querySelector('[data-testid="title-people"]')?.scrollIntoView({ block: 'center' });
			});
			await page.waitForTimeout(400);
		}
	}
});
