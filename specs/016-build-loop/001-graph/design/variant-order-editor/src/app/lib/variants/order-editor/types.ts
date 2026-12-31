import type { ListAnswer } from '#lib/requests/personal-lists.ts';

// One props type for all five forms, so any variant replaces any other
// without a change in the page. The last five props draw states on the part
// page only; the real page never passes them.
export interface OrderEditorProps {
	/** The list to edit, with its titles in their saved order. */
	list: ListAnswer;
	/** A member or Kid reads the order but cannot change it. */
	canEdit?: boolean;
	/** Part page only: draw in the page flow, without bars that pin to the window. */
	inline?: boolean;
	/** Part page only: draw the saving state without a press. */
	busy?: boolean;
	/** Part page only: draw the notice a refused save leaves. */
	failed?: boolean;
	/** Part page only: draw the state just after this title was removed. */
	removedId?: number | null;
	/** Called when a refused save reloaded the list. */
	onreload?: () => void;
}
