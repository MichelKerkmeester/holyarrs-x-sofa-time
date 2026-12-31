// One props type for all five forms of the mark-watched sheet and for the
// present form. The host computes every fact and word; a variant only decides
// how the same facts are drawn and pressed, so any variant can replace any
// other in the page without a change to the page.

/** One answer to "what did you watch", with the words and count it shows. */
export interface MarkChoice {
	/** Stable id: 'next', 'season' or 'show'. */
	id: string;
	/** The name of the choice, like 'S2 E4', 'Season 2' or 'Whole show'. */
	title: string;
	/** The line under the name, like 'Next up' or '7 episodes'. */
	sub: string;
	/** The episodes the choice covers, for forms that draw them as dots. */
	dots?: { watched: boolean; aired: boolean }[];
}

/** The when answer a press saves with. */
export type WhenKey = 'now' | 'release';

export interface MarkSheetProps {
	/** 'show' asks what was watched; 'movie' asks only when. */
	kind: 'show' | 'movie';
	/** The title name, under the sheet title. */
	name: string;
	/** The poster address, null when the title has none. */
	poster?: string | null;
	/** The sheet title, 'Mark as watched'. */
	title: string;
	/** The what question, 'What did you watch?'. Empty for a movie. */
	whatLabel: string;
	/** The when question, 'When?' for a show, 'When did you watch it?' for a movie. */
	whenLabel: string;
	/** The what choices, empty for a movie or a season scope. */
	choices: MarkChoice[];
	/** The id of the picked choice, preselected to the next episode. */
	selectedId: string;
	/** A season control opened the sheet: this line replaces the what question. */
	scopeLine?: string | null;
	/** The episode list is still loading, so the what choices are not ready. */
	loading: boolean;
	/** Today's date as a word, on the Just now answer. */
	todayWord: string;
	/** Today as an ISO day, for forms that draw a calendar. */
	todayDay: string;
	/** The release day as a word, null when no release day is known. */
	releaseWord: string | null;
	/** The word a missing release day shows, 'No date yet'. */
	noDateWord: string;
	/** The words of the three when answers. */
	nowWord: string;
	releaseAnswerWord: string;
	pickWord: string;
	/** Which when answer is saving, null when nothing is. */
	busy: WhenKey | 'pick' | null;
	/** The saving line, like 'Saving 3 of 7', null until the second request. */
	savingLine: string | null;
	/** The head carries a close button. */
	closable: boolean;
	/** The viewport is a phone; the present form shows poster and name only there. */
	phone?: boolean;
	/** Pick another what choice. */
	onselect: (id: string) => void;
	/** Save with Just now or On release date. */
	onsave: (when: WhenKey) => void;
	/** Open the calendar for Pick a date. */
	onpick: () => void;
	/** Save with a day picked in a calendar. */
	onpickday?: (day: string) => void;
	/** Close the sheet. */
	onclose: () => void;
}
