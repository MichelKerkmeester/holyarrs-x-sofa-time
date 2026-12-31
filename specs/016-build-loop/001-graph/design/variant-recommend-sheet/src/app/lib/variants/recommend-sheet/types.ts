// The one props type every form of the recommend sheet shares, so any variant
// can replace another without a change in the page. The first three props are
// the present RecommendSheet's own. The rest draw states on the part page
// only; the real page never passes them.

export interface RecommendPerson {
	handle: string;
	name: string;
	avatarUrl: string | null;
	status: string;
}

export interface RecommendFacts {
	titleName: string;
	poster: string | null;
	people: RecommendPerson[];
}

export interface RecommendSheetProps {
	open?: boolean;
	kind: string;
	tmdb: string;
	/** Part page only: the facts drawn, so the sheet makes no request. */
	facts?: RecommendFacts;
	/** Part page only: draw the sheet in the page flow instead of over the page. */
	inline?: boolean;
	/** Part page only: draw this phase whatever the facts say. */
	phase?: 'loading' | 'error' | 'sending';
	/** Part page only: draw the changed-list line. */
	changed?: boolean;
	/** Part page only: the handles drawn as picked. */
	picked?: string[];
}
