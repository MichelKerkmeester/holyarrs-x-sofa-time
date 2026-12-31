import type { ListDisplayItem, PersonalList } from '#lib/requests/personal-lists.ts';

// One props type for all five variants, so any variant replaces any other
// without a change in the page.
export interface ListCardProps {
	/** The list to draw. */
	list: PersonalList;
	/** The resolved cover title of the list, when the page has read it. */
	display?: ListDisplayItem;
	/** Poster URLs of the first titles on the list, for variants that draw a stack or a collage. */
	posters?: string[];
}
