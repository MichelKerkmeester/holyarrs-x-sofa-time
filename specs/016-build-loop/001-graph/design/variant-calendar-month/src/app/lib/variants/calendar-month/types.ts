// One props type for all five forms of the calendar month, so any form can replace
// any other without a change in the page that uses it. These are the present props.
import type { CalendarEntry } from '#lib/core/types.ts';
import type { CalGroup } from '#lib/discover/calendar-groups.ts';

export interface CalendarMonthProps {
	/** The dates the page passes, already filtered. The grid reads no data of its own. */
	entries: CalendarEntry[];
	/** The shown month. */
	year: number;
	month: number;
	/** Today's date, YYYY-MM-DD. */
	today: string;
	/** A manager reads the Download offered legend; others read the short form. */
	offered?: boolean;
	busy?: boolean;
	/** A title pick opens its details window. */
	onpick: (g: CalGroup) => void;
	/** A crowded day opens the day's sheet. */
	onday: (day: string) => void;
}
