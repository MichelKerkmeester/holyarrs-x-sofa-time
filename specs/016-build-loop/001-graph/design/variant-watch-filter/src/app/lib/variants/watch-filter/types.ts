// One props type for all five forms of the sort, filter and view switch, so
// any variant can replace any other without a change in the page. The Watch
// page passes the sort and the view only; the Up next page passes the filter,
// the sort and the split days.
import type { WatchSort, WatchView } from '#lib/mediafiles/watch-view.ts';

export interface WatchFilterProps {
	// The filter, on the Up next page. Absent on the Watch page.
	server?: string;
	genre?: string;
	genres?: string[];
	lists?: string[];
	list?: string;
	onfilter?: (patch: { server?: string; genre?: string; list?: string }) => void;
	/** Called the first time the filter choices open, so the page reads what they filter by. */
	onopenfilter?: () => void;
	// The sort, on both pages. Picking the current field again turns its direction round.
	sort: WatchSort;
	onsort: (sort: WatchSort) => void;
	// The view, on the Watch page. Absent on Up next.
	view?: WatchView;
	onview?: (view: WatchView) => void;
	// The split days, on the Up next page. Absent on the Watch page.
	days?: number;
	canEditDays?: boolean;
	ondays?: (days: number) => void;
}
