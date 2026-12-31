// One props type for every form of the title progress panel, so any variant
// replaces any other without a change in the page. The host of the real page
// derives these facts from the same reads the present panel uses; the part
// page draws them inline.

// One regular season as the Library answer carries it.
export type ProgressSeason = {
	number: number;
	aired?: number;
	aired_in_library?: number;
	in_library?: number;
	downloading?: number;
};

// One aired episode of a season and whether the person watched it.
export type ProgressEpisode = { episode: number; watched: boolean };

export type TitleProgressProps = {
	// The watched story. Null when it has nothing to say: nothing watched, a
	// failed read, or a movie.
	watched: {
		seen: number;
		aired: number;
		next: { season: number; episode: number } | null;
		// Aired episodes per regular season, for forms that draw episodes.
		seasons: { number: number; episodes: ProgressEpisode[] }[];
	} | null;
	// True while the watched read is still loading and the server part shows.
	loading: boolean;
	// The server story. Null when the show is not in the Library or nothing aired.
	server: {
		have: number;
		aired: number;
		seasons: ProgressSeason[];
		downloading: { season: number; percent: number } | null;
	} | null;
};
