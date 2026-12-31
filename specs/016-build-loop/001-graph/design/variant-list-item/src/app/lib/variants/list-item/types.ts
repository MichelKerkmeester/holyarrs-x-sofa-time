import type { ListItem } from '#lib/requests/personal-lists.ts';

// One props type for all five variants, so any variant replaces any other
// without a change in the page. The same shape ListRow takes today.
export interface ListItemProps {
	/** The title row to draw. */
	item: ListItem;
	/** A Kid account asks instead of downloading and has no tick outside the Library. */
	kid?: boolean;
	/** A save is on its way for this row. */
	busy?: boolean;
	/** The row was just ticked, so it shows a brief mark. */
	justTicked?: boolean;
	/** The word for where the title is, when the row has no button. */
	word?: string;
	/** The one press this row offers, when it has one. */
	action?: 'download' | 'request' | null;
	ontick?: (item: ListItem) => void;
	onaction?: (item: ListItem) => void;
}
