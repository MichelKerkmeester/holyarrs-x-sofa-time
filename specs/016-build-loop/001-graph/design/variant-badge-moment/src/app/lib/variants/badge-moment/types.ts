// The one props type every form of the badge moment shares, so any variant can
// replace another without a change in the page. The news is the answer of the
// level check, the same shape the present message reads.

// The news of one check: new badges with their dates, a new level, or one summary.
export interface BadgeMomentNews {
	summary: boolean;
	badges?: { id: string; reached_on: string }[];
	level?: number | null;
	count?: number;
}

export interface BadgeMomentProps {
	news: BadgeMomentNews;
	/** Bindable on the real page; the part page never passes it. */
	open?: boolean;
	/** Part page only: draw the message in the page flow instead of over the page. */
	inline?: boolean;
}
