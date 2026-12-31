// One props type for all five forms of the Add titles view, so any variant
// replaces any other without a change in the page. The host keeps the present
// search and add logic and hands every fact down here; the variants change the
// drawing only. The helpers compute the words of a row, so all five agree.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { stateWord, type ListAnswer, type ListItem, type SearchResult } from '#lib/requests/personal-lists.ts';

export interface AddTitlesProps {
	/** The list the titles go onto. */
	list: ListAnswer;
	/** The href back to the list, for the back button and Done. */
	listHref: string;
	/** The words now in the field. Bindable, as in the present field. */
	term?: string;
	/** The field's note, the result count. */
	note?: string;
	/** Null before the first search, the found titles after. */
	results: SearchResult[] | null;
	/** A search is running. */
	searching?: boolean;
	/** The last search failed. */
	searchFailed?: boolean;
	/** Keys already on the list, from the list itself and from this visit. */
	addedKeys: Set<string>;
	/** The result whose add is in flight. */
	busyKey?: string | null;
	/** The result whose add failed, so its row can say so. */
	failedKey?: string | null;
	/** The own Watchlist titles offered while the field is empty. */
	suggestions: ListItem[];
	/** Ids of the suggestions added this visit. */
	suggestionAddedIds?: Set<number>;
	/** The suggestion whose add is in flight. */
	suggestionBusyId?: number | null;
	/** Part page only: false draws the field and the body without the header and Done. */
	chrome?: boolean;
	/** Part page only: Done stands in the flow instead of sticking to the bottom. */
	inline?: boolean;
	/** Called with the new words after every input in the field. */
	oninput?: (value: string) => void;
	onadd: (r: SearchResult) => void;
	onaddSuggestion: (i: ListItem) => void;
	onretry: () => void;
}

// The keys a list already holds, so a result reads Added instead of offering a second add.
export function existingKeys(list: ListAnswer): Set<string> {
	return new Set(list.items.map((i) => `${i.kind}:${i.tmdb_id || i.ref}`));
}

// A result is on the list when its key is known or its Library row is.
export function onList(r: SearchResult, list: ListAnswer, addedKeys: Set<string>): boolean {
	return addedKeys.has(r.key) || (!!r.title_id && list.items.some((i) => i.title_id === r.title_id));
}

export function kindWord(kind: 'movie' | 'show'): string {
	return t(kind === 'movie' ? 'requests.personalLists.movie' : 'requests.personalLists.show');
}

// The word for where a result is; a lookup without the field keeps the old owned mark.
export function resultWord(r: SearchResult): string {
	switch (r.server_state) {
		case 'on_server':
			return t('requests.personalLists.onServer');
		case 'in_cinemas':
			return t('requests.personalLists.inCinemas');
		case 'not_out_yet':
			return t('requests.personalLists.notOutYet');
		case 'not_on_server':
			return t('requests.personalLists.notOnServer');
		default:
			return r.owned_on?.length ? t('requests.personalLists.onServer') : t('requests.personalLists.notOnServer');
	}
}

// The second line of a result row: the kind and year, then where the title is.
export function lineOf(r: SearchResult): string {
	return `${t('requests.personalLists.resultLine', { kind: kindWord(r.kind), year: r.year ?? '' })} ${resultWord(r)}`;
}

// The second line of a Watchlist suggestion row.
export function suggestionLine(i: ListItem): string {
	return `${t('requests.personalLists.resultLine', { kind: kindWord(i.kind), year: i.year ?? '' })} ${stateWord(i, t)}`;
}
