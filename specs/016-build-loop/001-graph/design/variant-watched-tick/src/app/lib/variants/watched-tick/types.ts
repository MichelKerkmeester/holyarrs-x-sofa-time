// One props type for every watched-tick variant. An episode tick sets
// `episode`; a season tick leaves it out and reads `watched` for its state.
// Any variant can replace any other without a change in the page.
import type { PlayEpisode, PlayTarget } from '#lib/mediafiles/plays.ts';

export interface WatchedTickProps {
	kind: 'show' | 'movie';
	target: PlayTarget;
	season: number;
	/** Set for an episode tick. Absent means a season tick. */
	episode?: number;
	episodes?: PlayEpisode[];
	seasonWord?: string;
	name?: string;
	poster?: string | null;
	/** Season state override: none, some or all aired episodes watched. */
	watched?: 'none' | 'some' | 'all';
	/** Episode state override for a caller that answers the press itself. */
	pressed?: boolean;
	readonly?: boolean;
	/** Renders in the flow of a row instead of over a still. */
	inrow?: boolean;
	pending?: boolean;
	ontick?: (on: boolean, episodes?: PlayEpisode[]) => void;
	inlineQuestion?: boolean;
}

// What TickShell hands to a variant: the state the variant renders and the
// actions it wires up. Every variant renders the same facts in its own form.
export interface TickView {
	/** True for a season tick, false for an episode tick. */
	isSeason: boolean;
	/** Whether the tick shows at all. False until the title answer lands. */
	shown: boolean;
	/** The watched state: off, on, or a fraction for a season tick. */
	on: boolean;
	/** Watched fraction of aired episodes, 0 to 1. One for an episode tick that is on. */
	fraction: number;
	/** Season state word for a season tick. */
	seasonState: 'none' | 'some' | 'all';
	/** Busy or pending: the write is on the way. */
	wait: boolean;
	/** The accessible name of the tick. */
	label: string;
	/** The episode number for a number badge, 0 for a movie or season tick. */
	episodeNumber: number;
	/** The season number for a season tick label. */
	seasonNumber: number;
	/** Watched and aired counts of a season tick. */
	watchedCount: number;
	airedCount: number;
	/** Press the tick. */
	press: () => void;
	/** The inline question is open. */
	asking: boolean;
	/** The question text and the two answers of the inline form. */
	question: string;
	onlyThisLabel: string;
	markListLabel: string;
	answerInline: (all: boolean) => void;
	closeInline: () => void;
	/** The words for the on state, the partly state and the off action. */
	watchedWord: string;
	partlyWord: string;
	markWord: string;
}
