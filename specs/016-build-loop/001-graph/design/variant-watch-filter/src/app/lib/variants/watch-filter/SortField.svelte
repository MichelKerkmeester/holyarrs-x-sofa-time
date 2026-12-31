<script lang="ts">
	// The sort as direct controls: the two fields as chips and a direction
	// toggle beside them. Picking the current field again turns its direction,
	// like the present menu, and the toggle does the same in one press.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import FilterChips from '#lib/ui/FilterChips.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { directionIcon, fieldOf, flippedSort, type SortField } from './sort.ts';
	import type { WatchSort } from '#lib/mediafiles/watch-view.ts';

	let { sort, onsort }: { sort: WatchSort; onsort: (sort: WatchSort) => void } = $props();

	const field = $derived(fieldOf(sort));
	const options = $derived([
		{ value: 'last' as SortField, label: t('watch.sortLast') },
		{ value: 'name' as SortField, label: t('watch.sortName') }
	]);
</script>

<div class="wf-field">
	<FilterChips {options} value={field} label={t('watch.sortLabel')} onchange={(f) => onsort(flippedSort(sort, f))} />
	<IconButton icon={directionIcon(sort)} label={t('watch.sort.direction')} variant="tinted" size="sm" onclick={() => onsort(flippedSort(sort, field))} />
</div>

<style>
	.wf-field { display: inline-flex; align-items: center; gap: var(--s-2); }
</style>
