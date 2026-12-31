// One props type for all five forms of the rating prompt and for the present
// form. The host computes every fact and state; a variant only decides how the
// same facts are drawn and pressed, so any variant can replace any other in
// the page without a change to the page.

export interface RatingPromptProps {
	/** The title name, for the placeholder when the poster is missing. */
	name: string;
	/** The poster address, null when the title has none. */
	poster: string | null;
	/** The finished line, like 'You finished season 1'. */
	finished: string;
	/** The question line, like 'How is Wednesday so far?'. */
	question: string;
	/** The rows read is still out: the form waits behind placeholder shapes. */
	reading: boolean;
	/** The rows read failed: the form shows the error and Try again. */
	readFailed: boolean;
	/** The picked score, undefined until one is picked. */
	score: number | undefined;
	/** The typed note. */
	note: string;
	/** A save failed: the form shows the error line. */
	saveFailed: boolean;
	/** The detail of a failed save, the server's own words. */
	detail: string;
	/** A save is running. */
	busy: boolean;
	/** The viewport is a phone. */
	phone: boolean;
	/** Draw the form inline in a panel instead of its real overlay (the part page). */
	inline: boolean;
	/** The question is open; sheet forms bind it. */
	open: boolean;
	/** Pick a score. */
	onpick: (n: number) => void;
	/** The note changed. */
	onnote: (v: string) => void;
	/** Save the score. */
	onsave: () => void;
	/** Try the failed read again. */
	onretry: () => void;
	/** Leave the question: Skip, the close button, Escape, a press outside. */
	onclose: () => void;
}
