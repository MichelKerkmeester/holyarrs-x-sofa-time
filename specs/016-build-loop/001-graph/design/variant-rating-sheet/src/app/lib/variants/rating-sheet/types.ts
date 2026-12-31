// One props type for every rating-sheet variant. It covers the props and
// callbacks of the present RatingSheet, including the question form, so any
// variant can replace any other without a change in the page.
import type { Snippet } from 'svelte';
import type { Rating, RatingKind } from '#lib/requests/ratings.ts';

export interface RatingSheetProps {
	open?: boolean;
	kind: RatingKind;
	tmdb: string;
	/** The season the sheet opens on. Callers pass the season of the row they show. */
	season?: number;
	/** The question form: the finished line, the question and the poster of the title asked. */
	prompt?: { finished: string; question: string; poster: string };
	onchanged?: (rating: Rating | null) => void;
	/** Called when the sheet has closed, whatever closed it. */
	onclose?: () => void;
	/** Asked before a save; a false answer saves nothing and closes. */
	beforeSave?: () => Promise<boolean>;
	/** The mockup page draws the sheet inline in the flow instead of over the page. */
	inline?: boolean;
}

// What RatingShell hands to a variant: the facts of the moment and the actions
// it wires up. Every variant renders the same facts in its own form.
export interface SheetView {
	/** The rows answered and the sheet ready. False while the read runs. */
	read: boolean;
	/** The read failed; the sheet asks to try again. */
	readError: string;
	/** A show with season rows offers the whole show beside them. */
	hasChoice: boolean;
	/** The scope picked: 0 for the whole show or movie, else the season. */
	cur: number;
	/** The seasons with a saved row. */
	seasonRows: Rating[];
	/** The saved row of the picked scope, when one exists. */
	row: Rating | undefined;
	/** The saved score of any scope, for a choice that shows every scope's score. */
	scoreAt: (season: number) => number | undefined;
	pick: (season: number) => void;
	/** The picked score, undefined until one is chosen. */
	score: number | undefined;
	choose: (n: number) => void;
	/** The ten scores, in order. */
	scores: number[];
	/** The note text and its writer. */
	note: string;
	setNote: (value: string) => void;
	noteMax: number;
	/** A save or delete is on the way. */
	busy: boolean;
	/** The failed action and its detail. */
	error: string;
	detail: string;
	/** Save waits for the read and a picked score. */
	canSave: boolean;
	/** Delete shows only when the picked scope has a row, never in the question form. */
	canDelete: boolean;
	save: () => void;
	remove: () => void;
	retry: () => void;
	close: () => void;
	/** The question form stands at the top of the sheet. */
	isPrompt: boolean;
	/** The question form's lines and poster, when the sheet opens as a question. */
	prompt: { finished: string; question: string; poster: string } | undefined;
	/** A phone gets the bottom sheet and the short saved word. */
	phone: boolean;
}

// The snippets a variant may hand to RatingShell.
export interface SheetSnippets {
	children: Snippet<[SheetView]>;
	/** The variant's own loading shapes; the shell draws a plain one without it. */
	loading?: Snippet<[SheetView]>;
	/** The variant's own question head; the shell draws the shared one without it. */
	head?: Snippet<[SheetView]>;
}
