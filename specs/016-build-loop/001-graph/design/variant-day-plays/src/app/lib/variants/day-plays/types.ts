// One props type for all five forms of the day sheet and for the present form,
// so any form can replace any other in the page without a change to the page.
// The first eight props are the present component's own; the last two exist only
// for the part page, which draws fixed states inline instead of opening a sheet.
import type { DayAnswer } from '#lib/mediaservers/month.svelte.ts';

export interface DayPlaysProps {
	/** The day shown, YYYY-MM-DD, null when the sheet is closed. */
	date: string | null;
	/** The plays the month tile showed for the day. */
	plays: number;
	/** Where the month's numbers come from: live plays or a stored summary. */
	monthSource: 'plays' | 'stored';
	/** Reading watch history is on for this server. */
	historyEnabled: boolean;
	/** The days are exact, not read from the last time watched. */
	exactDays: boolean;
	/** The browser time zone the day is read in. */
	tz: string;
	/** Close the sheet. */
	onclose: () => void;
	/** The day answer disagrees with the tile: read the month again. */
	onstale: () => void;
	/** A fixed state for the part page: a ready answer, or a fixed body state. No request is made. */
	specimen?: { answer?: DayAnswer | null; state?: 'loading' | 'failed' } | null;
	/** How to draw: over the page (default), inline in the page flow, or only the body. */
	draw?: 'over' | 'inline' | 'body';
}
