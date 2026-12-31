<script lang="ts">
	// Variant D: the sort becomes direct controls, two field chips with a
	// direction toggle beside them, so the order reads at a glance. The view
	// switch and the filter button share the bar. The owner's days editor sits
	// where the present form tucks it, at the foot of the filter panel on a
	// wide screen and in a small sheet on the phone, because a second line
	// under the bar has no room beside a page heading. Everyone else reads the
	// muted days line in that place.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import SplitDaysControl from '#lib/mediafiles/SplitDaysControl.svelte';
	import FilterHost from './FilterHost.svelte';
	import SortField from './SortField.svelte';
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
	<div class="wf-bar">
		<SortField {sort} {onsort} />
		{#if onview && view}<ViewSwitch {view} {onview} />{/if}
		{#if onfilter}
			<span class="wf-end">
				{#if withDays}
					<FilterHost {server} {genre} {genres} {lists} {list} onchange={onfilter} onopen={onopenfilter} testid="wf-filter" wrapNames>
						{#snippet bottom()}
							<SplitDaysControl {days} editable={canEditDays} onsaved={ondays} />
						{/snippet}
					</FilterHost>
				{:else}
					<FilterHost {server} {genre} {genres} {lists} {list} onchange={onfilter} onopen={onopenfilter} testid="wf-filter" wrapNames />
				{/if}
			</span>
			{#if withDays}
				<span class="phone-only">
					<IconButton icon="more" label={t('watch.filter.more')} variant="tinted" aria-haspopup="dialog" onclick={() => (moreOpen = true)} />
				</span>
			{/if}
		{/if}
	</div>
</div>
{#if withDays}
	<Sheet bind:open={moreOpen} title={t('watch.filter.more')} placement="bottom">
		<div class="sheet-body"><SplitDaysControl {days} editable={canEditDays} onsaved={ondays} /></div>
	</Sheet>
{/if}

<style>
	.wf { display: flex; flex-direction: column; min-width: 0; }
	.wf-bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2); min-width: 0; }
	.wf-end { display: inline-flex; margin-inline-start: auto; }
	.sheet-body { padding: var(--s-1); }
	.phone-only { display: inline-flex; }
	@media (min-width: 768px) {
		.phone-only { display: none; }
	}
	@media (max-width: 767px) {
		.wf-end { margin-inline-start: 0; }
	}
</style>
