<script lang="ts">
	// The present sort pill: the current field's word and a chevron; the menu
	// holds the two fields, and picking the current one again turns its
	// direction round.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import { flippedSort, sortWord } from './sort.ts';
	import type { WatchSort } from '#lib/mediafiles/watch-view.ts';

	let { sort, onsort }: { sort: WatchSort; onsort: (sort: WatchSort) => void } = $props();

	const word = $derived(sortWord(sort));
	const items = $derived<MenuItem[]>([
		{ label: t('watch.sortLast'), checked: sort === 'last' || sort === 'last-asc', onselect: () => onsort(flippedSort(sort, 'last')) },
		{ label: t('watch.sortName'), checked: sort === 'name' || sort === 'name-desc', onselect: () => onsort(flippedSort(sort, 'name')) }
	]);
</script>

<Menu label={`${t('watch.sortLabel')}: ${word}`} variant="button" width={200} align="end" {items}>
	{#snippet trigger()}
		<span>{word}</span>
		<Icon name="chevronDown" size={14} />
	{/snippet}
</Menu>
