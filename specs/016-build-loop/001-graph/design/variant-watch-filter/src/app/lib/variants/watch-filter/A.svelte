<script lang="ts">
	// Variant A: every active filter stands on the line as a named chip with an
	// x, and a Clear chip undoes them all. The filter button adds more, the sort
	// pill and the view switch sit at the line's end, and the owner's days ride
	// as one more chip that opens a small editor. Everyone else reads the muted
	// days line under the line.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import Chip from '#lib/ui/Chip.svelte';
	import FilterHost from './FilterHost.svelte';
	import SortPill from './SortPill.svelte';
	import ViewSwitch from './ViewSwitch.svelte';
	import DaysChip from './DaysChip.svelte';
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

	const serverWord = $derived(
		server === 'on_server' ? t('watch.state.onServer') : server === 'not_on_server' ? t('watch.state.missing') : ''
	);
	const active = $derived(!!onfilter && (server !== 'all' || genre !== '' || list !== ''));
</script>

<div class="wf" data-testid="watch-filter">
	<div class="wf-bar">
		{#if onfilter}
			<FilterHost {server} {genre} {genres} {lists} {list} onchange={onfilter} onopen={onopenfilter} testid="wf-filter" wrapNames />
			{#if server !== 'all'}<Chip label={serverWord} onremove={() => onfilter({ server: 'all' })} />{/if}
			{#if genre !== ''}<Chip label={genre} onremove={() => onfilter({ genre: '' })} />{/if}
			{#if list !== ''}<Chip label={list} onremove={() => onfilter({ list: '' })} />{/if}
			{#if active}
				<button type="button" class="wf-clear" onclick={() => onfilter({ server: 'all', genre: '', list: '' })}>{t('watch.filter.clear')}</button>
			{/if}
		{/if}
		<span class="wf-end">
			<SortPill {sort} {onsort} />
			{#if onview && view}<ViewSwitch {view} {onview} />{/if}
			{#if days !== undefined && canEditDays && ondays}<DaysChip {days} {ondays} />{/if}
		</span>
	</div>
	{#if days !== undefined && !canEditDays}
		<p class="wf-note">{tn('watch.split.readOnly', days)}</p>
	{/if}
</div>

<style>
	.wf { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	.wf-bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2); min-width: 0; }
	.wf-end { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--s-2); margin-inline-start: auto; }
	.wf-clear {
		min-height: var(--s-8);
		padding-inline: var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-pill);
		background: none;
		color: var(--text-muted);
		font: var(--t-subhead);
		cursor: pointer;
	}
	.wf-clear:hover { border-color: var(--line-strong); color: var(--text); }
	.wf-clear:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.wf-note { color: var(--text-muted); font: var(--t-subhead); line-height: 1.4; }
	@media (max-width: 767px) {
		/* The end group dissolves into the bar, and the sort and the view grow
		   to fill their row, so no button falls alone onto its own line. The
		   selectors reach past the dissolved group, so they are descendant
		   selectors. The chips stay as wide as their names. */
		.wf-end { display: contents; }
		.wf-bar :global(.ui-pop) { flex-grow: 1; }
		.wf-bar :global(.trigger) { width: 100%; justify-content: space-between; }
		.wf-bar :global(.ui-seg) { flex-grow: 1; }
	}
	@media (pointer: coarse) {
		.wf-clear { min-height: var(--tap); }
	}
</style>
