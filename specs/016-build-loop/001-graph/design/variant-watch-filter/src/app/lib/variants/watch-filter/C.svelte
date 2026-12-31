<script lang="ts">
	// Variant C: no hidden panel. The server states stand as chips, the genre
	// and the list as picks that show their current value, and the sort, the
	// view and the owner's days chip share one open bar. The bar wraps on every
	// screen so no choice hides behind a scroll. Because the choices stand open,
	// the page reads what they filter by as soon as the bar mounts.
	import { onMount } from 'svelte';
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import FilterChips from '#lib/ui/FilterChips.svelte';
	import SettingPick from '#lib/ui/SettingPick.svelte';
	import type { MenuItem } from '#lib/ui/Menu.svelte';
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

	onMount(() => onopenfilter?.());

	const serverOptions = $derived([
		{ value: 'all', label: t('watch.filter.all') },
		{ value: 'on_server', label: t('watch.state.onServer') },
		{ value: 'not_on_server', label: t('watch.state.missing') }
	]);
	const genreItems = $derived<MenuItem[]>([
		{ label: t('watch.filter.anyGenre'), checked: genre === '', onselect: () => onfilter?.({ genre: '' }) },
		...genres.map((g) => ({ label: g, checked: genre === g, onselect: () => onfilter?.({ genre: g }) }))
	]);
	const listItems = $derived<MenuItem[]>([
		{ label: t('watch.filter.anyList'), checked: list === '', onselect: () => onfilter?.({ list: '' }) },
		...lists.map((n) => ({ label: n, checked: list === n, onselect: () => onfilter?.({ list: n }) }))
	]);
</script>

<div class="wf" data-testid="watch-filter">
	<div class="wf-bar">
		{#if onfilter}
			<FilterChips options={serverOptions} value={server} label={t('watch.filter.server')} onchange={(v) => onfilter({ server: v })} />
			<SettingPick label={t('watch.filter.genre')} text={genre || t('watch.filter.anyGenre')} items={genreItems} width={240} />
			{#if lists.length > 0}
				<SettingPick label={t('watch.filter.list')} text={list || t('watch.filter.anyList')} items={listItems} width={240} />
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
	.wf-note { color: var(--text-muted); font: var(--t-subhead); line-height: 1.4; }
	/* A long genre or list name wraps inside its pick instead of cutting off. */
	.wf-bar :global(.pick) { max-width: none; }
	.wf-bar :global(.pick .trigger) { height: auto; min-height: var(--s-8); padding-block: var(--s-1); text-align: start; }
	.wf-bar :global(.pick .trigger span) { white-space: normal; overflow: visible; text-overflow: clip; overflow-wrap: break-word; }
	@media (max-width: 767px) {
		/* The end group dissolves into the bar, and every row grows to fill
		   the width, so no control sits alone beside free room. The selectors
		   reach past the dissolved group, so they are descendant selectors. */
		.wf-end { display: contents; }
		.wf-bar > :global(.chips) { flex-grow: 1; justify-content: flex-start; }
		.wf-bar :global(.pick) { flex: 1 1 auto; }
		.wf-bar :global(.ui-pop) { flex-grow: 1; }
		.wf-bar :global(.trigger) { width: 100%; justify-content: space-between; }
		.wf-bar :global(.ui-seg) { flex-grow: 1; }
	}
	@media (pointer: coarse) {
		.wf-bar :global(.pick .trigger) { min-height: var(--tap); }
	}
</style>
