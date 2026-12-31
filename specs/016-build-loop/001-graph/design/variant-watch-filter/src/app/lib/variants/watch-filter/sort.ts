// The sort helpers the variants share. Picking the current field again turns
// its direction round, exactly like the present sort menu does.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import type { WatchSort } from '#lib/mediafiles/watch-view.ts';

export type SortField = 'last' | 'name';

export function fieldOf(sort: WatchSort): SortField {
	return sort.startsWith('last') ? 'last' : 'name';
}

// The next sort when a field is picked: the base order, or the round one when
// the field already is the current one.
export function flippedSort(sort: WatchSort, field: SortField): WatchSort {
	const round: WatchSort = field === 'last' ? 'last-asc' : 'name-desc';
	return sort === field ? round : field;
}

export function sortWord(sort: WatchSort): string {
	return sort.startsWith('last') ? t('watch.sortLast') : t('watch.sortName');
}

// The direction icon of a sort: up for the ascending orders, down for the rest.
export function directionIcon(sort: WatchSort): 'chevronUp' | 'chevronDown' {
	return sort === 'last-asc' || sort === 'name' ? 'chevronUp' : 'chevronDown';
}
