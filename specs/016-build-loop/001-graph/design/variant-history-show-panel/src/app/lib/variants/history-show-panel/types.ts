// One props type for every show panel variant, and the view every variant
// renders. The shell reads the show and turns it into a PanelView; a variant
// draws that view in its own form. Any variant can replace any other without
// a change in the page.
import type { HistoryEntryView, PlayEpisode, PlayTarget } from '#lib/mediafiles/plays.ts';

export interface HistoryPanelProps {
	entry: HistoryEntryView;
	onchanged: () => void;
}

// One episode row of the open season.
export interface PanelEpisodeView {
	season: number;
	episode: number;
	/** "Episode 8". */
	word: string;
	/** The watched date: "Today", a short day, or empty when unwatched. */
	dateWord: string;
	isNext: boolean;
	watched: boolean;
}

// One season row with its count, server label and tick state.
export interface PanelSeasonView {
	number: number;
	/** "Season 2". */
	word: string;
	/** "7 of 10". */
	countWord: string;
	watched: number;
	total: number;
	/** Watched share of the aired episodes, 0 to 1. */
	fraction: number;
	/** "Downloading 62%", "Not on server", or empty. */
	label: string;
	downloading: boolean;
	/** The season tick state, null while the plays have not read. */
	state: 'none' | 'some' | 'all' | null;
	open: boolean;
	/** The aired episodes, only filled for the open season. */
	episodes: PanelEpisodeView[];
}

// The next episode and the words of the mark action.
export interface PanelNextView {
	season: number;
	episode: number;
	/** "Next S2 E8". */
	word: string;
	/** "S2 E8". */
	codeWord: string;
	/** "Mark S2 E8 watched". */
	markWord: string;
}

export interface PanelView {
	loading: boolean;
	name: string;
	poster: string | null;
	backdrop: string | null;
	/** "16 of 19 watched". */
	watchedWord: string;
	watched: number;
	total: number;
	/** Watched share of all aired episodes, 0 to 100. */
	percent: number;
	next: PanelNextView | null;
	/** "Next up". */
	nextUpWord: string;
	seasons: PanelSeasonView[];
	/** The download link words, empty when every aired season is on the server. */
	linkWord: string;
	linkHref: string;
	/** The raw facts the real tick parts read. */
	target: PlayTarget;
	episodes: PlayEpisode[];
	/** The aired episodes of one season, in episode order. */
	seasonEpisodes: (season: number) => PlayEpisode[];
	watchedOf: (e: PlayEpisode) => boolean;
	/** Actions every variant wires to the same controls. */
	toggleSeason: (season: number) => void;
	markNext: () => void;
	ontick: (on: boolean, chosen?: PlayEpisode[], e?: PlayEpisode) => Promise<void>;
}
