// The specimen facts of the show panel showcase. Real demo titles and their
// real art, so every variant picture shows the same names, counts and states.
// The page turns these facts into panel views with the same rules as the
// shell; no word of the interface stands here.

export interface SpecEpisode {
	episode: number;
	/** Air day, YYYY-MM-DD. */
	air: string;
	/** Watched at this ISO time; absent means unwatched. */
	at?: string;
}

export interface SpecSeason {
	number: number;
	episodes: SpecEpisode[];
	/** A download under way at this percent. */
	down?: number;
	/** No episode of the season is on the server. */
	missing?: boolean;
}

export interface Spec {
	name: string;
	tmdb: string;
	titleId: number;
	poster: string | null;
	backdrop: string | null;
	seasons: SpecSeason[];
	/** The open season number, 0 for none. */
	open: number;
	/** The download link: one season, or a range to this last season. */
	link?: { from: number; to?: number };
}

const IMG = 'http://127.0.0.1:23799/images';

function art(poster: string | null, backdrop: string | null): { poster: string | null; backdrop: string | null } {
	return {
		poster: poster ? `${IMG}/w500/${poster}` : null,
		backdrop: backdrop ? `${IMG}/w1280/${backdrop}` : null
	};
}

// n weekly air days from a start day.
function weekly(start: string, n: number): string[] {
	const [y, m, d] = start.split('-').map(Number);
	return Array.from({ length: n }, (_, i) => new Date(Date.UTC(y, m - 1, d + i * 7)).toISOString().slice(0, 10));
}

function eps(airs: string[], ats: (string | null)[]): SpecEpisode[] {
	return airs.map((air, i) => ({ episode: i + 1, air, at: ats[i] ?? undefined }));
}

// Every episode watched on the evening of its air day.
function allWatched(airs: string[]): (string | null)[] {
	return airs.map((air) => `${air}T20:30:00Z`);
}

const SEV_S1 = ['2022-02-18', '2022-02-18', '2022-02-25', '2022-03-04', '2022-03-11', '2022-03-18', '2022-03-25', '2022-04-01', '2022-04-08'];
const SEV_S2 = weekly('2025-01-17', 10);

// Severance as the real page shows it: 16 of 19 watched, next S2 E8, season 2
// open and downloading, season 1 not on server.
const base: Spec = {
	name: 'Severance',
	tmdb: '800001',
	titleId: 5,
	...art('s95396-p.jpg', 's95396-b.jpg'),
	seasons: [
		{ number: 1, episodes: eps(SEV_S1, allWatched(SEV_S1)), missing: true },
		{
			number: 2,
			episodes: eps(SEV_S2, [...allWatched(SEV_S2.slice(0, 6)), '2026-12-27T21:00:00Z', null, null, null]),
			down: 62
		}
	],
	open: 2,
	link: { from: 1 }
};

// The same show with every aired episode watched: no next episode, no mark
// button, no open season.
const done: Spec = {
	...base,
	seasons: [
		{ number: 1, episodes: eps(SEV_S1, allWatched(SEV_S1)), missing: true },
		{ number: 2, episodes: eps(SEV_S2, [...allWatched(SEV_S2.slice(0, 6)), '2026-12-27T21:00:00Z', '2026-12-28T09:00:00Z', '2026-12-28T09:30:00Z', '2026-12-28T10:00:00Z']) }
	],
	open: 0
};

// Only Murders in the Building, the longest show name of the demo data.
const longName: Spec = {
	name: 'Only Murders in the Building',
	tmdb: '800004',
	titleId: 12,
	...art('s48830-p.jpg', 's48830-b0.jpg'),
	seasons: [
		{ number: 5, episodes: eps(weekly('2025-09-09', 10), allWatched(weekly('2025-09-09', 10))) },
		{
			number: 6,
			episodes: eps(weekly('2026-10-06', 5), ['2026-10-06T20:00:00Z', '2026-12-08T20:30:00Z', null, null, null]),
			down: 45
		}
	],
	open: 6
};

// Below Deck with eight seasons: one open, one downloading, two not on
// server, and a download link over a range.
const manySeasons: Spec = {
	name: 'Below Deck',
	tmdb: '870002',
	titleId: 19,
	...art('s2900-p.jpg', 's2900-b0.jpg'),
	seasons: [
		{ number: 1, episodes: eps(weekly('2020-05-04', 6), allWatched(weekly('2020-05-04', 6))) },
		{ number: 2, episodes: eps(weekly('2021-05-03', 8), allWatched(weekly('2021-05-03', 8))) },
		{ number: 3, episodes: eps(weekly('2021-09-07', 10), allWatched(weekly('2021-09-07', 10))) },
		{ number: 4, episodes: eps(weekly('2022-06-06', 12), allWatched(weekly('2022-06-06', 12))) },
		{ number: 5, episodes: eps(weekly('2023-04-03', 10), allWatched(weekly('2023-04-03', 10))) },
		{ number: 6, episodes: eps(weekly('2024-05-06', 10), [...allWatched(weekly('2024-05-06', 9)), null]), missing: true },
		{ number: 7, episodes: eps(weekly('2025-05-05', 8), [null, null, null, null, null, null, null, null]), down: 40 },
		{
			number: 8,
			episodes: eps(weekly('2026-10-05', 8), ['2026-10-05T20:00:00Z', '2026-10-12T20:00:00Z', '2026-11-02T21:00:00Z', '2026-12-14T20:00:00Z', '2026-12-27T21:00:00Z', null, null, null]),
			missing: true
		}
	],
	open: 8,
	link: { from: 6, to: 8 }
};

// Wednesday with its open season not on server: the label stands on the open
// row and the download link spans a range.
const notOnServer: Spec = {
	name: 'Wednesday',
	tmdb: '800002',
	titleId: 6,
	...art('s119051-p.jpg', 's119051-b.jpg'),
	seasons: [
		{
			number: 1,
			episodes: eps(weekly('2022-11-23', 8), ['2022-11-23T20:00:00Z', '2022-11-30T20:00:00Z', '2026-12-14T20:00:00Z', '2026-12-20T20:00:00Z', null, null, null, null]),
			missing: true
		},
		{ number: 2, episodes: eps(weekly('2025-09-03', 6), [null, null, null, null, null, null]), missing: true }
	],
	open: 1,
	link: { from: 1, to: 2 }
};

export const specs = { base, done, longName, manySeasons, notOnServer };
