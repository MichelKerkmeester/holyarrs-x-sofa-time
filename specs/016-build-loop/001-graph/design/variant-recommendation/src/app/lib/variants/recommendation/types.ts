// One props type all five forms of the recommendation block share, so any
// variant replaces any other without a change in the page. The row shape is
// the answer of GET /api/v1/my/recommendations, the same the present block reads.

export type RecRow = {
	id: number;
	from: { handle: string; display_name: string; avatar_url: string };
	kind: 'movie' | 'show';
	tmdb_id: string;
	ref: string;
	name: string;
	poster_path: string;
	created_at: string;
	seen_at: string | null;
};

export type RecPerson = { handle: string; display_name: string; avatar_url: string };

export type RecGroup = {
	key: string;
	kind: string;
	tmdb_id: string;
	name: string;
	poster_path: string;
	from: RecPerson[];
	unseen: boolean;
};

export interface RecommendationProps {
	/** The loaded rows, newest first. */
	rows: RecRow[];
	/** The cursor of the next page, empty when no more pages exist. */
	nextCursor: string;
	/** Loads the next page of rows. */
	onloadmore?: () => void;
	/** A load of the next page is running. */
	moreBusy?: boolean;
	/** Part page only: draw the open full list inline instead of over the page. */
	listOpen?: boolean;
}
