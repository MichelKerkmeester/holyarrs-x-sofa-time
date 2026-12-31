<script lang="ts">
	// Variant B's one panel: every choice in one flat list under small
	// headings, a tick on the picked row and a direction chevron on the picked
	// sort field. The owner's days row folds open into the editor; everyone
	// else reads the muted line at the foot. The host puts this content in a
	// popover on desktop and a sheet on the phone, and the part page draws it
	// inline, so it stands on its own.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import SplitDaysControl from '#lib/mediafiles/SplitDaysControl.svelte';
	import DaysEditor from './DaysEditor.svelte';
	import { directionIcon, fieldOf, flippedSort } from './sort.ts';
	import type { WatchFilterProps } from './types.ts';
	import type { WatchView } from '#lib/mediafiles/watch-view.ts';

	let {
		server = 'all',
		genre = '',
		genres = [],
		lists = [],
		list = '',
		onfilter,
		sort,
		onsort,
		view,
		onview,
		days,
		canEditDays = false,
		ondays
	}: WatchFilterProps = $props();

	let daysOpen = $state(false);

	const field = $derived(fieldOf(sort));
	const sortRows = $derived([
		{ f: 'last' as const, label: t('watch.sortLast') },
		{ f: 'name' as const, label: t('watch.sortName') }
	]);
	const serverOptions = $derived([
		{ value: 'all', label: t('watch.filter.all') },
		{ value: 'on_server', label: t('watch.state.onServer') },
		{ value: 'not_on_server', label: t('watch.state.missing') }
	]);
	const viewOptions = $derived([
		{ value: 'list' as WatchView, label: t('watch.viewList'), icon: 'list' as const },
		{ value: 'grid' as WatchView, label: t('watch.viewGrid'), icon: 'grid' as const }
	]);
</script>

<div class="wf-menu">
	{#if onview && view}
		<div class="wf-group">
			<p class="wf-lbl">{t('watch.viewLabel')}</p>
			{#each viewOptions as o (o.value)}
				<button type="button" class="wf-row" aria-pressed={view === o.value} onclick={() => onview(o.value)}>
					<span class="wf-ic">{#if view === o.value}<Icon name="check" size={15} />{:else}<Icon name={o.icon} size={15} />{/if}</span>
					<span class="wf-grow">{o.label}</span>
				</button>
			{/each}
		</div>
	{/if}
	<div class="wf-group">
		<p class="wf-lbl">{t('watch.sortLabel')}</p>
		{#each sortRows as r (r.f)}
			<button type="button" class="wf-row" aria-pressed={field === r.f} onclick={() => onsort(flippedSort(sort, r.f))}>
				<span class="wf-ic">{#if field === r.f}<Icon name="check" size={15} />{/if}</span>
				<span class="wf-grow">{r.label}</span>
				{#if field === r.f}<Icon name={directionIcon(sort)} size={14} />{/if}
			</button>
		{/each}
	</div>
	{#if onfilter}
		<div class="wf-group">
			<p class="wf-lbl">{t('watch.filter.server')}</p>
			{#each serverOptions as o (o.value)}
				<button type="button" class="wf-row" aria-pressed={server === o.value} onclick={() => onfilter({ server: o.value })}>
					<span class="wf-ic">{#if server === o.value}<Icon name="check" size={15} />{/if}</span>
					<span class="wf-grow">{o.label}</span>
				</button>
			{/each}
		</div>
		{#if genres.length > 0}
			<div class="wf-group">
				<p class="wf-lbl">{t('watch.filter.genre')}</p>
				<button type="button" class="wf-row" aria-pressed={genre === ''} onclick={() => onfilter({ genre: '' })}>
					<span class="wf-ic">{#if genre === ''}<Icon name="check" size={15} />{/if}</span>
					<span class="wf-grow">{t('watch.filter.anyGenre')}</span>
				</button>
				{#each genres as g (g)}
					<button type="button" class="wf-row" aria-pressed={genre === g} onclick={() => onfilter({ genre: g })}>
						<span class="wf-ic">{#if genre === g}<Icon name="check" size={15} />{/if}</span>
						<span class="wf-grow">{g}</span>
					</button>
				{/each}
			</div>
		{/if}
		{#if lists.length > 0}
			<div class="wf-group">
				<p class="wf-lbl">{t('watch.filter.list')}</p>
				<button type="button" class="wf-row" aria-pressed={list === ''} onclick={() => onfilter({ list: '' })}>
					<span class="wf-ic">{#if list === ''}<Icon name="check" size={15} />{/if}</span>
					<span class="wf-grow">{t('watch.filter.anyList')}</span>
				</button>
				{#each lists as n (n)}
					<button type="button" class="wf-row" aria-pressed={list === n} onclick={() => onfilter({ list: n })}>
						<span class="wf-ic">{#if list === n}<Icon name="check" size={15} />{/if}</span>
						<span class="wf-grow">{n}</span>
					</button>
				{/each}
			</div>
		{/if}
	{/if}
	{#if days !== undefined}
		<div class="wf-group">
			{#if canEditDays && ondays}
				<button type="button" class="wf-row" aria-expanded={daysOpen} data-testid="wf-row-days" onclick={() => (daysOpen = !daysOpen)}>
					<span class="wf-ic"><Icon name="clock" size={15} /></span>
					<span class="wf-grow">{t('watch.split.days')}</span>
					<span class="wf-val">{tn('watch.split.daysCount', days)}</span>
					<Icon name={daysOpen ? 'chevronUp' : 'chevronDown'} size={14} />
				</button>
				{#if daysOpen}<div class="wf-editor"><DaysEditor {days} ondays={ondays} /></div>{/if}
			{:else}
				<div class="wf-note"><SplitDaysControl {days} editable={false} onsaved={() => {}} /></div>
			{/if}
		</div>
	{/if}
</div>

<style>
	.wf-menu { display: flex; flex-direction: column; padding: var(--s-1); }
	.wf-group { display: flex; flex-direction: column; }
	.wf-group + .wf-group { margin-top: var(--s-1); padding-top: var(--s-1); border-top: var(--border-w) solid var(--line); }
	.wf-lbl { padding: var(--s-2) var(--s-2) var(--s-1); color: var(--text-muted); font: var(--t-footnote); font-weight: 600; }
	.wf-row {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		width: 100%;
		min-height: var(--s-8);
		padding-inline: var(--s-2);
		border: 0;
		border-radius: var(--r-sm);
		background: none;
		color: var(--text);
		font: var(--t-callout);
		text-align: start;
		cursor: pointer;
	}
	.wf-row:hover { background: var(--surface-2); }
	.wf-row:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.wf-row[aria-pressed='true'] { font-weight: 600; }
	.wf-ic { flex: none; display: grid; place-items: center; width: var(--s-4); color: var(--text-muted); }
	.wf-grow { flex: 1; min-width: 0; overflow-wrap: break-word; }
	.wf-val { flex: none; color: var(--text-muted); font: var(--t-footnote); }
	.wf-note { padding: var(--s-2); color: var(--text-muted); }
	.wf-editor { padding: var(--s-2); }
	@media (pointer: coarse) {
		.wf-row { min-height: var(--tap); }
	}
</style>
