// One props type for all five forms of the Wrapped row, so any form can replace
// any other without a change in the page. The props match the present WrappedRow,
// plus an optional data draw for the part page, which shows several stories side
// by side. The five forms, written down before the build:
//   A poster shelf   square art tiles, the words as quiet captions below the art
//   B calendar page  a paper page whose big title is the period, counts as figures
//   C big numbers    the two counts lead as large figures, the art an edge spine
//   D ticket stub    a short wide stub, art thumbnail at the start edge, words beside
//   E split slate    the card cut in halves, art on one half, words on the other
// Every form shows the same facts: the kind word, the period name, the two counts,
// the New mark, the lock and the ready line, and the row states of loading, error
// and no cards yet.
import type { RowCard } from '#lib/mediaservers/wrapped.svelte.ts';

export interface WrappedRowData {
	/** The cards in their row order, from rowCards(). */
	cards: RowCard[];
	/** The first read runs and no answer has landed yet. */
	loading: boolean;
	/** The read failed and no answer has landed yet. */
	error: boolean;
	/** The current month as 'YYYY-MM', for the first-Wrapped line. */
	today: string;
	/** Retry the failed read. */
	onretry: () => void;
}

export interface WrappedRowProps {
	/** A card opens the Wrapped view of its month or year. */
	onopen: (card: { kind: 'month' | 'year'; period: string }) => void;
	/** The period whose view is opening; its card shows the busy form. */
	busy: string | null;
	/** Drawn straight, with no read. The page leaves it out and the row reads the wrapped state itself, like the present row. */
	data?: WrappedRowData;
}
