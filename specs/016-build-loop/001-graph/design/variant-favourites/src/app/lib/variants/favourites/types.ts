// One props type for all five favourites variants, so any variant replaces
// any other without a change in the page. The helpers compute every fact a
// form shows from the cards, so all five agree on words and marks.
import type { FavouriteCard } from '#lib/profile/profile-favourites.ts';

export interface FavouritesProps {
	/** page is the /profile/favourites form, shelf is one row on /profile. */
	form: 'page' | 'shelf';
	/** The shelf kind, or the kind the page opens on. */
	kind: 'show' | 'movie';
	/** Null while the first load runs. */
	cards: FavouriteCard[] | null;
	failed?: boolean;
	/** May add or ask: a missing title offers Download, else it reads Not on the server. */
	canAct?: boolean;
	onretry?: () => void;
	onremove?: (card: FavouriteCard) => void;
	ondownload?: (card: FavouriteCard) => void;
}

export type Mark = 'on' | 'download' | 'not';

// The mark of a card, as the present component decides it: on the server, a
// Download when the person may add or ask and the title is outside the
// Library, else Not on the server.
export function markOf(card: FavouriteCard, canAct: boolean): Mark {
	if (card.onServer) return 'on';
	if (canAct && !card.href?.startsWith('/library/')) return 'download';
	return 'not';
}

export function splitKinds(cards: FavouriteCard[] | null): { shows: FavouriteCard[]; movies: FavouriteCard[] } {
	const list = cards ?? [];
	return {
		shows: list.filter((c) => c.kind === 'show'),
		movies: list.filter((c) => c.kind === 'movie')
	};
}
