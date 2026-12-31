// The one props type every form of the date sheet shares, so any variant can
// replace another without a change in the page. The first eleven props are the
// present DateSheet's own. The last three draw states on the part page only;
// the real page never passes them.
import type { DateChoice } from '#lib/mediafiles/plays.ts';

export interface DateSheetProps {
	open?: boolean;
	name: string;
	line?: string;
	poster?: string | null;
	releaseDate?: string | null;
	value?: string | null;
	keptDate?: string;
	confirmLabel?: string;
	onpick: (iso: string, choice: DateChoice) => void | Promise<void>;
	onrewatch?: (iso: string) => void;
	onclose?: () => void;
	/** Part page only: draw the sheet in the page flow instead of over the page. */
	inline?: boolean;
	/** Part page only: draw one section alone, for the labeled states under the main sheet. */
	section?: 'all' | 'answers' | 'footer';
	/** Part page only: show the saving state without a press. */
	busy?: boolean;
}
