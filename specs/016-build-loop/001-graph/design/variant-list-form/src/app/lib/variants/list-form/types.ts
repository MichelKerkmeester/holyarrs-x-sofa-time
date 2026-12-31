import type { ListAnswer, ListItem, ListPerson } from '#lib/requests/personal-lists.ts';

// One props type for all five forms of the list sheet, so any variant replaces
// any other without a change in the page. The forms change the layout only:
// the words come from the message files, the facts arrive here, and every
// action leaves through a callback. The host on the real pages keeps the
// present NewListSheet and CoverSheet logic and swaps only the drawn form.
export interface ListFormProps {
	/** Which moment draws: the New list form or the Change cover pick. */
	mode: 'new' | 'cover';
	/** The sheet is open. Bindable on the real pages; the inline drawings never open over the page. */
	open?: boolean;
	/** A Kid account sees no Who can see it at all (new mode). */
	kid?: boolean;
	/** The typed list name (new mode). */
	name?: string;
	/** Who can see it: false is Private, true is Shared (new mode, an adult). */
	shared?: boolean;
	/** The adults of the house, each with a name and a picture (new mode, Shared). */
	people?: ListPerson[];
	/** The Kid accounts of the house, shown but never pickable (new mode, Shared). */
	kids?: ListPerson[];
	/** The ids of the picked adults (new mode, Shared). */
	picked?: number[];
	/** The list whose cover is picked (cover mode). */
	list?: ListAnswer;
	/** A save is in flight: the main button is busy and every row waits. */
	busy?: boolean;
	/** The title whose cover save is in flight (cover mode). */
	busyId?: number | null;
	/** Part page only: draw in the page flow instead of over the page. */
	inline?: boolean;
	/** Part page only: draw one region alone, for the small labelled states. */
	region?: 'all' | 'body' | 'footer';
	/** Part page only: variant A draws its two choices open under the fact row. */
	choicesOpen?: boolean;
	onname?: (value: string) => void;
	onshared?: (shared: boolean) => void;
	onpick?: (id: number) => void;
	onchoicesopen?: (open: boolean) => void;
	oncreate?: () => void;
	oncover?: (item: ListItem) => void;
	onclose?: () => void;
}
