// The row data of a form: the given draw when the part page passes one, otherwise
// the wrapped state read exactly like the present WrappedRow reads it, so a form
// drops into the page with no change.
import { browserTimeZone, currentMonth } from '#lib/mediaservers/month.svelte.ts';
import { loadWrapped, rowCards, wrappedState } from '#lib/mediaservers/wrapped.svelte.ts';
import type { WrappedRowData } from './types.ts';

export function rowData(given: WrappedRowData | undefined): WrappedRowData {
	if (given) return given;
	const answer = wrappedState.answer;
	const today = currentMonth();
	return {
		cards: answer ? rowCards(answer, today) : [],
		loading: wrappedState.loading && !answer,
		error: wrappedState.error && !answer,
		today,
		onretry: () => void loadWrapped(browserTimeZone())
	};
}
