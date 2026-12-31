import type { DisplayResolver, ListItem, PersonalList } from '#lib/requests/personal-lists.ts';

// One props type for all five variants, so any variant replaces any other
// without a change in the page. These are the props the present shelf takes.
export interface WatchlistShelfProps {
	list: PersonalList;
	/** The unwatched items of the own Watchlist. */
	items: ListItem[];
	resolver: DisplayResolver;
	view?: 'rows' | 'covers';
	phone?: boolean;
	/** A Kid account asks instead of downloading. */
	kid?: boolean;
	ondownload?: (kind: 'movie' | 'show', items: ListItem[]) => void;
	/** The preview page opens the first shelf's sort menu for one drawn state. The Lists page never passes it. */
	menuOpen?: boolean;
}
