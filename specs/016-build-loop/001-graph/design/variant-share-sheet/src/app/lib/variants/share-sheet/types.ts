// The one props type every form of the share sheet shares, so any variant can
// replace another without a change in the page. The first five props are the
// present ShareSheet's own. The last three draw states on the part page only;
// the real page never passes them.
import type { ListAnswer, ListPerson } from '#lib/requests/personal-lists.ts';

export interface ShareSheetProps {
	open?: boolean;
	list: ListAnswer;
	people: ListPerson[];
	kids: ListPerson[];
	onsaved?: (shared: boolean) => void;
	/** Part page only: draw the sheet in the page flow instead of over the page. */
	inline?: boolean;
	/** Part page only: show the saving state without a press. */
	busy?: boolean;
	/** Part page only: show the failed save line without a press. */
	failed?: boolean;
	/** Part page only: draw the choices open. Form E reads it, the others ignore it. */
	expanded?: boolean;
}
