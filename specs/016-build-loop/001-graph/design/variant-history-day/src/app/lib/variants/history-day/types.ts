// One props type for every history-day variant. It matches the props of the
// present HistoryDay, so the present component renders behind the same type
// and any variant replaces any other without a change in the page.
import type { HistoryEntryView } from '#lib/mediafiles/plays.ts';

export interface HistoryDayProps {
	/** The ISO day of the group, for example 2026-12-28. */
	day: string;
	/** The ISO day of today, so the heading can say Today. */
	today: string;
	/** The plays of the day, newest first. */
	entries: HistoryEntryView[];
	/** The poster address of an entry, empty when there is none. */
	posterOf: (e: HistoryEntryView) => string;
	/** The menu writes changed the month state. */
	onchanged: () => void;
}
