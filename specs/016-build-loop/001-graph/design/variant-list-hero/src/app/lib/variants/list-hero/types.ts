import type { ListAnswer } from '#lib/requests/personal-lists.ts';

// One props type for all five variants, so any variant replaces any other
// without a change in the page. It matches the present ListHero props.
export interface ListHeroProps {
	/** The list to draw. */
	list: ListAnswer;
	/** The viewer's own watched count, never the maker's. */
	watched: number;
	/** The number of titles on the list. */
	total: number;
	/** The sort choice the control reads. */
	order?: 'not_watched' | 'list';
	onorder?: (order: 'not_watched' | 'list') => void;
	/** The round "..." button opens the list menu. */
	onmenu?: () => void;
	/** The way back shows on a phone. */
	back?: boolean;
}
