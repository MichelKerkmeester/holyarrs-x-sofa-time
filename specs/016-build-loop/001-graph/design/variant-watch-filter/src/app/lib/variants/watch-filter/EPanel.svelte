<script lang="ts">
	// Variant E's panel: a folded form. Each row names a choice and shows its
	// current value on the right; a row folds open into its options. Clear
	// filters stands on top while a filter is on, and the owner's days row
	// folds open into the editor. The host puts this content in a popover on
	// desktop and a sheet on the phone, and the part page draws it inline.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Button from '#lib/ui/Button.svelte';
	import FilterChips from '#lib/ui/FilterChips.svelte';
	import SplitDaysControl from '#lib/mediafiles/SplitDaysControl.svelte';
	import DaysEditor from './DaysEditor.svelte';
	import SortField from './SortField.svelte';
	import ViewSwitch from './ViewSwitch.svelte';
	import { directionIcon, sortWord } from './sort.ts';
	import type { WatchFilterProps } from './types.ts';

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

	let openRow = $state<string | null>(null);
	const toggle = (key: string) => (openRow = openRow === key ? null : key);

	const active = $derived(!!onfilter && (server !== 'all' || genre !== '' || list !== ''));
	const serverWord = $derived(
		server === 'on_server' ? t('watch.state.onServer') : server === 'not_on_server' ? t('watch.state.missing') : t('watch.filter.all')
	);
	const viewWord = $derived(view === 'grid' ? t('watch.viewGrid') : t('watch.viewList'));
	const serverOptions = $derived([
		{ value: 'all', label: t('watch.filter.all') },
		{ value: 'on_server', label: t('watch.state.onServer') },
		{ value: 'not_on_server', label: t('watch.state.missing') }
	]);
	const genreOptions = $derived([{ value: '', label: t('watch.filter.anyGenre') }, ...genres.map((g) => ({ value: g, label: g }))]);
	const listOptions = $derived([{ value: '', label: t('watch.filter.anyList') }, ...lists.map((n) => ({ value: n, label: n }))]);
</script>

<div class="wf-panel">
	{#if active && onfilter}
		<div class="wf-top">
			<Button variant="secondary" size="sm" onclick={() => onfilter({ server: 'all', genre: '', list: '' })}>{t('watch.filter.clear')}</Button>
		</div>
	{/if}

	<div class="wf-row-wrap">
		<button type="button" class="wf-row" aria-expanded={openRow === 'sort'} data-testid="wf-row-sort" onclick={() => toggle('sort')}>
			<span class="wf-name">{t('watch.sortLabel')}</span>
			<span class="wf-val">{sortWord(sort)}<span class="wf-dir"><Icon name={directionIcon(sort)} size={12} /></span></span>
			<Icon name={openRow === 'sort' ? 'chevronUp' : 'chevronDown'} size={14} />
		</button>
		{#if openRow === 'sort'}<div class="wf-fold"><SortField {sort} {onsort} /></div>{/if}
	</div>

	{#if onview && view}
		<div class="wf-row-wrap">
			<button type="button" class="wf-row" aria-expanded={openRow === 'view'} data-testid="wf-row-view" onclick={() => toggle('view')}>
				<span class="wf-name">{t('watch.viewLabel')}</span>
				<span class="wf-val">{viewWord}</span>
				<Icon name={openRow === 'view' ? 'chevronUp' : 'chevronDown'} size={14} />
			</button>
			{#if openRow === 'view'}<div class="wf-fold"><ViewSwitch {view} onview={onview} /></div>{/if}
		</div>
	{/if}

	{#if onfilter}
		<div class="wf-row-wrap">
			<button type="button" class="wf-row" aria-expanded={openRow === 'server'} data-testid="wf-row-server" onclick={() => toggle('server')}>
				<span class="wf-name">{t('watch.filter.server')}</span>
				<span class="wf-val">{serverWord}</span>
				<Icon name={openRow === 'server' ? 'chevronUp' : 'chevronDown'} size={14} />
			</button>
			{#if openRow === 'server'}
				<div class="wf-fold">
					<FilterChips options={serverOptions} value={server} label={t('watch.filter.server')} onchange={(v) => onfilter({ server: v })} />
				</div>
			{/if}
		</div>
		{#if genres.length > 0}
			<div class="wf-row-wrap">
				<button type="button" class="wf-row" aria-expanded={openRow === 'genre'} data-testid="wf-row-genre" onclick={() => toggle('genre')}>
					<span class="wf-name">{t('watch.filter.genre')}</span>
					<span class="wf-val">{genre || t('watch.filter.anyGenre')}</span>
					<Icon name={openRow === 'genre' ? 'chevronUp' : 'chevronDown'} size={14} />
				</button>
				{#if openRow === 'genre'}
					<div class="wf-fold">
						<FilterChips options={genreOptions} value={genre} label={t('watch.filter.genre')} onchange={(v) => onfilter({ genre: v })} />
					</div>
				{/if}
			</div>
		{/if}
		{#if lists.length > 0}
			<div class="wf-row-wrap">
				<button type="button" class="wf-row" aria-expanded={openRow === 'list'} data-testid="wf-row-list" onclick={() => toggle('list')}>
					<span class="wf-name">{t('watch.filter.list')}</span>
					<span class="wf-val">{list || t('watch.filter.anyList')}</span>
					<Icon name={openRow === 'list' ? 'chevronUp' : 'chevronDown'} size={14} />
				</button>
				{#if openRow === 'list'}
					<div class="wf-fold">
						<FilterChips options={listOptions} value={list} label={t('watch.filter.list')} onchange={(v) => onfilter({ list: v })} />
					</div>
				{/if}
			</div>
		{/if}
	{/if}

	{#if days !== undefined && canEditDays && ondays}
		<div class="wf-row-wrap">
			<button type="button" class="wf-row" aria-expanded={openRow === 'days'} data-testid="wf-row-days" onclick={() => toggle('days')}>
				<span class="wf-name">{t('watch.split.days')}</span>
				<span class="wf-val">{tn('watch.split.daysCount', days)}</span>
				<Icon name={openRow === 'days' ? 'chevronUp' : 'chevronDown'} size={14} />
			</button>
			{#if openRow === 'days'}<div class="wf-fold"><DaysEditor {days} ondays={ondays} /></div>{/if}
		</div>
	{:else if days !== undefined}
		<div class="wf-foot"><SplitDaysControl {days} editable={false} onsaved={(d) => ondays?.(d)} /></div>
	{/if}
</div>

<style>
	.wf-panel { display: flex; flex-direction: column; padding: var(--s-1); }
	.wf-top { padding: var(--s-1) var(--s-1) var(--s-2); }
	.wf-row-wrap { display: flex; flex-direction: column; }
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
	.wf-name { flex: none; color: var(--text-muted); }
	.wf-val {
		flex: 1;
		min-width: 0;
		display: inline-flex;
		align-items: center;
		justify-content: flex-end;
		gap: var(--s-1);
		text-align: end;
		overflow-wrap: break-word;
	}
	.wf-fold { padding: var(--s-1) var(--s-2) var(--s-2); }
	/* The direction stands in a tinted round badge, so it never reads as a
	   second fold chevron beside the row's own. */
	.wf-dir {
		display: inline-grid;
		place-items: center;
		flex: none;
		width: var(--s-5);
		height: var(--s-5);
		border-radius: 50%;
		background: var(--surface-2);
		color: var(--text-muted);
	}
	/* FilterChips right-aligns its pills for toolbars; in a fold they start at the left. */
	.wf-fold :global(.chips) { justify-content: flex-start; }
	.wf-foot { padding: var(--s-2); border-top: var(--border-w) solid var(--line); color: var(--text-muted); }
	@media (pointer: coarse) {
		.wf-row { min-height: var(--tap); }
	}
</style>
