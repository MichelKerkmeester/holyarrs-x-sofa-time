// One props type for all five forms of the Wrapped page, so any variant can
// replace any other without a change in the page. It matches the props of the
// present WrappedCard, so the present component takes the same data.
import type { Snippet } from 'svelte';
import type { MonthSummary } from '#lib/mediaservers/month.svelte.ts';

export interface WrappedPageProps {
	/** The name line: "{name}'s month", or "My month" without a display name. */
	whose: string;
	/** The period line: the month or the year. */
	heading: string;
	/** The facts of the period. A missing fact hides its tile or page. */
	summary: MonthSummary;
	/** When the hours are an estimate, the card says so. */
	estimated: boolean;
	/** The share and save buttons, rendered where the form puts its actions. */
	actions?: Snippet;
	/** Close the view. */
	onclose: () => void;
	/** Draw inside a box instead of opening over the page (the part page). */
	inline?: boolean;
}
