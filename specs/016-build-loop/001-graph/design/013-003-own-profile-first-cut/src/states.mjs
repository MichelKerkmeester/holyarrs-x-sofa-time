// States of the own profile first cut (phase 013/003).
// The clock stands at 28 December 2026, 12:00 UTC.

const IMG = 'http://127.0.0.1:23799/images';

// The totals count the same plays the shows answer of 013/006 lists: 184 episodes
// over 8 shows, plus 186 films. One answer set feeds every state.
const totals = { enabled: true, linked: true, movies: 186, shows: 8, episodes: 184, rewatches: 12, minutes: 26880 };

const downloadRow = {
	id: 1,
	state: 'downloading',
	label: 'Downloading',
	text: '40% done.',
	progress: 0.4,
	speed: 1048576,
	active: true,
	phase: 'downloading',
	name: 'Squid.Game.S01.1080p.WEB-DL.H264-LAB',
	title_id: 22,
	title: 'Squid Game',
	year: 2021,
	version: 'Main',
	downloader: 'Lab qBittorrent',
	size: 4000000000,
	started_at: '2026-12-28T10:00:00Z',
	updated_at: '2026-12-28T11:55:00Z',
	can_act: true,
	kind: 'show',
	episodes: [
		{ slot_id: 724, season: 1, episode: 1, label: 'S01E01', name: 'Red Light, Green Light', state: 'downloading' },
		{ slot_id: 725, season: 1, episode: 2, label: 'S01E02', name: 'Hell', state: 'downloading' }
	]
};

const profileAnswer = { display_name: 'Maya', username: 'demo.owner', language: '', opens_on: 'home' };

const downloadsAnswer = { downloads: [downloadRow] };

const stillAnswer = { enabled: true, linked: true, items: [], total: 31, complete: true };

// Holds an answer back so the loading marks stay in the picture.
const slow = (answer, ms = 8000) => async () => {
	await new Promise((r) => setTimeout(r, ms));
	return answer;
};

export default () => ({
	filled: {
		path: '/profile',
		answers: {
			'GET /api/v1/my/profile': profileAnswer,
			'GET /api/v1/my/profile-totals': totals,
			'GET /api/v1/my/ratings/still?limit=1': stillAnswer,
			'GET /api/v1/downloads/view?limit=100&rest=0': downloadsAnswer
		}
	},
	loading: {
		path: '/profile',
		loading: true,
		answers: {
			'GET /api/v1/my/profile': profileAnswer,
			'GET /api/v1/my/profile-totals': slow(totals),
			'GET /api/v1/my/ratings/still?limit=1': slow(stillAnswer),
			'GET /api/v1/downloads/view?limit=100&rest=0': slow(downloadsAnswer)
		}
	},
	error: {
		path: '/profile',
		answers: {
			'GET /api/v1/my/profile': profileAnswer,
			'GET /api/v1/my/profile-totals': { status: 500, json: { error: 'no' } },
			'GET /api/v1/my/ratings/still?limit=1': stillAnswer,
			'GET /api/v1/downloads/view?limit=100&rest=0': downloadsAnswer
		}
	},
	empty: {
		path: '/profile',
		answers: {
			'GET /api/v1/my/profile': profileAnswer,
			'GET /api/v1/my/profile-totals': { enabled: true, linked: true, movies: 0, shows: 0, episodes: 0, rewatches: 0, minutes: 0 },
			// Nothing watched means nothing still to rate. A complete answer shows 0.
			'GET /api/v1/my/ratings/still?limit=1': { enabled: true, linked: true, items: [], total: 0, complete: true },
			'GET /api/v1/downloads/view?limit=100&rest=0': { downloads: [] }
		}
	},
	kid: {
		path: '/profile',
		answers: {
			'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), max_rating: 'TV-14', role: 'member', perms: ['ask'] }),
			'GET /api/v1/my/profile': { display_name: 'Maya', username: 'demo.owner', language: '', opens_on: 'home' },
			'GET /api/v1/my/profile-totals': { enabled: true, linked: true, movies: 42, shows: 1, episodes: 16, rewatches: 2, minutes: 4500 },
			'GET /api/v1/my/ratings/still?limit=1': { enabled: true, linked: true, items: [], total: 4, complete: true },
			'GET /api/v1/downloads/view?limit=100&rest=0': { downloads: [] }
		}
	},
	longname: {
		path: '/profile',
		answers: {
			'GET /api/v1/my/profile': { display_name: 'Maya Alexandra Montgomery', username: 'demo.owner', language: '', opens_on: 'home' },
			'GET /api/v1/my/profile-totals': totals,
			'GET /api/v1/my/ratings/still?limit=1': stillAnswer,
			'GET /api/v1/downloads/view?limit=100&rest=0': downloadsAnswer
		}
	}
});
