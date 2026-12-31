// One props type for all five forms of the calendar entry, so any form can replace
// any other without a change in the page that uses it.
import type { CalendarEntry } from '#lib/core/types.ts';
import type { CalGroup } from '#lib/discover/calendar-groups.ts';
import type { CaptionLook } from '#lib/discover/calendar-captions.ts';
import type { Follows } from '#lib/discover/calendar.ts';

export interface CalendarEntryProps {
	/** The dates of one title on one day. */
	g: CalGroup;
	/** Today's date, YYYY-MM-DD. */
	today: string;
	/** Where the entry stands: a List row, a Cards tile, or the small card of the month agenda. */
	place?: 'row' | 'card' | 'agenda';
	/** Which caption lines the entry shows. */
	look?: CaptionLook;
	/** 'everyone' names who follows the title. */
	mode?: Follows;
	/** Follow or stop following the title (the bell). */
	onfollow?: (e: CalendarEntry, on: boolean) => void;
	/** A follow is being sent for this title id. */
	flipping?: number | null;
	/** The dates changed (a Download or Keep ran): reload them. */
	onchanged?: () => void;
}
