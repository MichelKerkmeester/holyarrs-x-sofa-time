<script lang="ts">
	// The server state and genre filter of the Up next page: a popover from 768 px
	// up, a sheet below. The split days control rides along as a snippet on desktop.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { Snippet } from 'svelte';
	import FilterChips from '#lib/ui/FilterChips.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Popover from '#lib/ui/Popover.svelte';
	import SettingPick from '#lib/ui/SettingPick.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import type { MenuItem } from '#lib/ui/Menu.svelte';

	let {
		server,
		genre,
		genres,
		lists = [],
		list = '',
		onchange,
		onopen,
		split
	}: {
		server: string;
		genre: string;
		genres: string[];
		/** The list names the search and the filter match; empty leaves the choice out. */
		lists?: string[];
		list?: string;
		onchange: (patch: { server?: string; genre?: string; list?: string }) => void;
		/** Called the first time the filter opens, so the page can read what it filters by. */
		onopen?: () => void;
		split?: Snippet;
	} = $props();

	let open = $state(false);
	const active = $derived(server !== 'all' || genre !== '' || list !== '');
	const label = $derived(active ? t('watch.filter.active') : t('watch.filter.button'));

	const serverOptions = $derived([
		{ value: 'all', label: t('watch.filter.all') },
		{ value: 'on_server', label: t('watch.state.onServer') },
		{ value: 'not_on_server', label: t('watch.state.missing') }
	]);
	const genreItems = $derived<MenuItem[]>([
		{ label: t('watch.filter.anyGenre'), checked: genre === '', onselect: () => onchange({ genre: '' }) },
		...genres.map((g) => ({ label: g, checked: genre === g, onselect: () => onchange({ genre: g }) }))
	]);
	const listItems = $derived<MenuItem[]>([
		{ label: t('watch.filter.anyList'), checked: list === '', onselect: () => onchange({ list: '' }) },
		...lists.map((n) => ({ label: n, checked: list === n, onselect: () => onchange({ list: n }) }))
	]);
</script>

{#snippet panel(withSplit: boolean)}
	<div class="panel">
		<p class="lbl">{t('watch.filter.server')}</p>
		<FilterChips options={serverOptions} value={server} label={t('watch.filter.server')} onchange={(v) => onchange({ server: v })} />
		<p class="lbl">{t('watch.filter.genre')}</p>
		<SettingPick label={t('watch.filter.genre')} text={genre || t('watch.filter.anyGenre')} items={genreItems} width={240} />
		{#if lists.length > 0}
			<p class="lbl">{t('watch.filter.list')}</p>
			<SettingPick label={t('watch.filter.list')} text={list || t('watch.filter.anyList')} items={listItems} width={240} />
		{/if}
		{#if withSplit && split}
			<div class="split">{@render split()}</div>
		{/if}
	</div>
{/snippet}

<!-- From 768 px up the filter stands beside the sort pill as a popover. -->
<span class="wide-only">
	<Popover {label} variant="button" width={300} align="end" onopen={() => onopen?.()}>
		{#snippet trigger()}
			<Icon name="sliders" size={17} />
			<span>{t('watch.filter.button')}</span>
			{#if active}<span class="dot" aria-hidden="true"></span>{/if}
			<Icon name="chevronDown" size={14} />
		{/snippet}
		{#snippet children()}
			{@render panel(true)}
		{/snippet}
	</Popover>
</span>

<!-- Below 768 px the filter icon opens a sheet with the same choices. -->
<span class="phone-only">
	<IconButton icon="sliders" {label} variant="tinted" aria-haspopup="dialog" onclick={() => { onopen?.(); open = true; }} />
</span>
<Sheet bind:open title={t('watch.filter.button')} placement="bottom">
	{@render panel(false)}
</Sheet>

<style>
	.panel { display: flex; flex-direction: column; gap: .5rem; padding: .25rem; }
	/* FilterChips right-aligns its pills for toolbars. In this panel the choices
	   start at the left under their label, as the genre pick does. */
	.panel :global(.chips) { justify-content: flex-start; }
	.lbl { color: var(--text-muted); font: var(--t-footnote); font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }
	.split { margin-top: .375rem; padding-top: .75rem; border-top: 1px solid var(--line); }
	.dot { width: .375rem; height: .375rem; border-radius: 50%; background: var(--accent-fill); }
	.wide-only { display: none; }
	@media (min-width: 768px) {
		.wide-only { display: inline-flex; }
		.phone-only { display: none; }
	}
</style>
