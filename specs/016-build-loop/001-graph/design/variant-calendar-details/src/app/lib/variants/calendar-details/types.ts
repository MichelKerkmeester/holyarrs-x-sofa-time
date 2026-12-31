// One props type for all five forms of the calendar details, so any form can
// replace any other without a change in the page that uses it. A form answers
// both faces with the same words and actions: the status and action line that
// stands on a row or tile, and the sheet that opens from it.
import type { CalGroup } from '#lib/discover/calendar-groups.ts';
import type { CaptionLook } from '#lib/discover/calendar-captions.ts';

export interface CalendarDetailsProps {
	/** The dates of one title on one day. */
	g: CalGroup;
	/** Today's date, YYYY-MM-DD. */
	today: string;
	/** line: the status and action line on a row, tile or agenda card. sheet: the details of the date. */
	face: 'line' | 'sheet';
	/** Where the line stands: a List row, a Cards tile, or the small card of the month agenda. */
	place?: 'row' | 'card' | 'agenda';
	/** A List row names the episode in the Download label; a tile and a phone card read Download. */
	named?: boolean;
	/** The month agenda offers Keep only on today's card. */
	allowKeep?: boolean;
	/** Which caption lines the facts show. */
	look?: CaptionLook;
	/** The sheet is open (sheet face on the real page, bound by the caller). */
	open?: boolean;
	/** Draw the sheet in a plain box instead of over the page (the part page). */
	inline?: boolean;
	/** The dates changed (a Download, Keep or Search ran): reload them. */
	onchanged?: () => void;
}
