<script lang="ts">
	// The filter choices as the present panel draws them: the server states as
	// chips, the genre and the list as stacked picks, and an optional bottom
	// slot where a host tucks the split days control.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { Snippet } from 'svelte';
	import FilterChips from '#lib/ui/FilterChips.svelte';
	import SettingPick from '#lib/ui/SettingPick.svelte';
	import type { MenuItem } from '#lib/ui/Menu.svelte';

	let {
		server,
		genre,
		genres,
		lists = [],
		list = '',
		onchange,
		bottom,
		wrapNames = false
	}: {
		server: string;
		genre: string;
		genres: string[];
		lists?: string[];
		list?: string;
		onchange: (patch: { server?: string; genre?: string; list?: string }) => void;
		bottom?: Snippet;
		wrapNames?: boolean;
	} = $props();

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

<div class="wf-panel" class:wf-wrap={wrapNames}>
	<p class="wf-lbl">{t('watch.filter.server')}</p>
	<FilterChips options={serverOptions} value={server} label={t('watch.filter.server')} onchange={(v) => onchange({ server: v })} />
	<p class="wf-lbl">{t('watch.filter.genre')}</p>
	<SettingPick label={t('watch.filter.genre')} text={genre || t('watch.filter.anyGenre')} items={genreItems} width={240} />
	{#if lists.length > 0}
		<p class="wf-lbl">{t('watch.filter.list')}</p>
		<SettingPick label={t('watch.filter.list')} text={list || t('watch.filter.anyList')} items={listItems} width={240} />
	{/if}
	{#if bottom}<div class="wf-bottom">{@render bottom()}</div>{/if}
</div>

<style>
	.wf-panel { display: flex; flex-direction: column; gap: var(--s-2); padding: var(--s-1); }
	/* FilterChips right-aligns its pills for toolbars; in a panel the choices start at the left under their label. */
	.wf-panel :global(.chips) { justify-content: flex-start; }
	.wf-lbl { color: var(--text-muted); font: var(--t-footnote); font-weight: 600; }
	.wf-bottom { margin-top: var(--s-2); padding-top: var(--s-3); border-top: var(--border-w) solid var(--line); }
	/* A long genre or list name wraps inside its pick instead of cutting off. */
	.wf-wrap :global(.pick) { max-width: none; }
	.wf-wrap :global(.pick .trigger) { width: 100%; height: auto; min-height: var(--s-8); padding-block: var(--s-1); justify-content: space-between; text-align: start; }
	.wf-wrap :global(.pick .trigger span) { white-space: normal; overflow: visible; text-overflow: clip; overflow-wrap: break-word; }
	@media (pointer: coarse) {
		.wf-wrap :global(.pick .trigger) { min-height: var(--tap); }
	}
</style>
