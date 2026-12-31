// The specimen facts of the watched-tick showcase. Real demo titles, so every
// variant picture shows the same names, codes and states. The page turns these
// facts into props; no word of the interface stands here.

export interface EpisodeSpecimen {
	name: string;
	tmdb: string;
	season: number;
	episode: number;
	pressed: boolean;
}

// Three episode rows: one watched, two not. The last title is long, so the
// row shows how a name takes two lines beside the tick.
export const rows: EpisodeSpecimen[] = [
	{ name: 'Severance', tmdb: '800001', season: 2, episode: 7, pressed: true },
	{ name: 'Dark', tmdb: '800006', season: 1, episode: 2, pressed: false },
	{ name: 'Only Murders in the Building', tmdb: '800004', season: 1, episode: 1, pressed: false }
];

// The season tick specimen: Severance season 2, ten aired episodes one a week
// from January 2025, the first seven watched, the next episode is 8.
export const seasonSpecimen = {
	name: 'Severance',
	tmdb: '800001',
	season: 2,
	watched: 7,
	next: 8,
	airDays: Array.from({ length: 10 }, (_, i) => new Date(Date.UTC(2025, 0, 17 + i * 7)).toISOString().slice(0, 10))
};

// The movie tick specimen.
export const movieSpecimen = { name: 'Dune', tmdb: '900016' };
