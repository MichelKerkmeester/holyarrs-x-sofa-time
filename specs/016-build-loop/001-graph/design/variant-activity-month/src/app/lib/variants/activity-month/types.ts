// One props type for all five forms of the month grid, so any variant can
// replace any other without a change in the page. It matches the props of the
// present MonthGrid, so the present component takes the same data.
import type { MonthDay } from '#lib/mediaservers/month.svelte.ts';

export interface ActivityMonthProps {
	/** The month as 'YYYY-MM'. */
	month: string;
	/** The days of the month that hold plays. */
	days: MonthDay[];
	/** The dense form of the phone profile block. Variants may draw it smaller. */
	compact?: boolean;
	/** A press on a day opens what was watched that day. */
	onday?: (date: string) => void;
	/** Move one month back or forth (the arrows beside the grid, PageUp and PageDown). */
	onmonth?: (delta: number) => void;
}
