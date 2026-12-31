<script lang="ts">
	// The present form, brought onto one line for comparison: the filter button
	// with its panel (the split days control tucked at the bottom on desktop, a
	// separate "more" sheet on the phone), the sort pill and the view switch.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import SplitDaysControl from '#lib/mediafiles/SplitDaysControl.svelte';
	import FilterHost from './FilterHost.svelte';
	import SortPill from './SortPill.svelte';
	import ViewSwitch from './ViewSwitch.svelte';
	import type { WatchFilterProps } from './types.ts';

	let {
		server = 'all',
		genre = '',
		genres = [],
		lists = [],
		list = '',
		onfilter,
		onopenfilter,
		sort,
		onsort,
		view,
		onview,
		days,
		canEditDays = false,
		ondays
	}: WatchFilterProps = $props();

	let moreOpen = $state(false);
	const withDays = $derived(days !== undefined && ondays !== undefined);
</script>

<div class="wf" data-testid="watch-filter">
	{#if onfilter}
		{#if withDays}
			<FilterHost {server} {genre} {genres} {lists} {list} onchange={onfilter} onopen={onopenfilter} testid="wf-filter">
				{#snippet bottom()}
					<SplitDaysControl {days} editable={canEditDays} onsaved={ondays} />
				{/snippet}
			</FilterHost>
		{:else}
			<FilterHost {server} {genre} {genres} {lists} {list} onchange={onfilter} onopen={onopenfilter} testid="wf-filter" />
		{/if}
	{/if}
	{#if withDays && onfilter}
		<span class="phone-only">
			<IconButton icon="more" label={t('watch.filter.more')} variant="tinted" aria-haspopup="dialog" onclick={() => (moreOpen = true)} />
		</span>
	{/if}
	<SortPill {sort} {onsort} />
	{#if onview && view}<ViewSwitch {view} {onview} />{/if}
</div>
{#if withDays}
	<Sheet bind:open={moreOpen} title={t('watch.filter.more')} placement="bottom">
		<div class="sheet-body"><SplitDaysControl {days} editable={canEditDays} onsaved={ondays} /></div>
	</Sheet>
{/if}

<style>
	.wf { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2); }
	.sheet-body { padding: var(--s-1); }
	.phone-only { display: inline-flex; }
	@media (min-width: 768px) {
		.phone-only { display: none; }
	}
</style>
