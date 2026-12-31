// One props type for all five forms of the score tile, so any form can replace any other without a change in the page.
// The forms change the layout only: the words come from the message file inside each form, and the facts arrive here.
export type ScoreTileProps = {
	/** The newest saved score, 1 to 10; undefined when the title has none yet. */
	score: number | undefined;
	/** The season of that row; 0 is a movie or the whole show. */
	season: number;
	/** The first read still runs; the form keeps its size and shows placeholder shapes. */
	pending?: boolean;
	/** A press opens the rating sheet. */
	onopen?: () => void;
};
