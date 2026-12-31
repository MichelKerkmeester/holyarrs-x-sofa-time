<!-- One list as a card: a side card in the Rows view, a cover tile in the Covers view. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Badge from '#lib/ui/Badge.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import ListCover from './ListCover.svelte';
	import { itemCountText, listName, type ListDisplayItem, type PersonalList } from './personal-lists.ts';

	let {
		list,
		display,
		view = 'rows'
	}: {
		list: PersonalList;
		/** The resolved cover title of the list. */
		display?: ListDisplayItem;
		view?: 'rows' | 'covers';
	} = $props();

	// A Watchlist another person shares: the message name, its owner and a count, never a bar.
	const sharedWatchlist = $derived(list.kind === 'watchlist' && list.owner_id > 0);
	const name = $derived(listName(list));
	const href = $derived(to(`/lists/${list.id}`));
	const count = $derived(
		sharedWatchlist ? itemCountText(list.items_count) : t('requests.personalLists.watchedCount', { watched: list.watched ?? 0, total: list.total ?? list.items_count })
	);
	const pct = $derived(list.total ? Math.round(((list.watched ?? 0) / list.total) * 100) : 0);
	const badge = $derived(list.shared ? t('requests.personalLists.shared') : t('requests.personalLists.private'));
</script>

{#if view === 'covers'}
	<a class="tile" {href}>
		<ListCover {display} shape="wide" />
		<span class="trow">
			<span class="name">{name}</span>
			{#if !sharedWatchlist}<Badge label={badge} />{/if}
		</span>
		{#if sharedWatchlist}
			<span class="line">{t('requests.personalLists.sharedBy', { name: list.owner_display_name })}</span>
			<span class="line">{count}</span>
		{:else}
			<span class="line">{count}</span>
			<ProgressBar value={pct} label={count} size="sm" />
		{/if}
	</a>
{:else}
	<a class="card" {href}>
		<span class="pic"><ListCover {display} shape="square" /></span>
		<span class="meta">
			<span class="name">{name}</span>
			{#if sharedWatchlist}
				<span class="line">{t('requests.personalLists.sharedBy', { name: list.owner_display_name })}</span>
				<span class="line">{count}</span>
			{:else}
				<span class="line">{count}</span>
				<ProgressBar value={pct} label={count} size="sm" />
				<span class="line tag"><Icon name={list.shared ? 'people' : 'eyeOff'} size={14} />{badge}</span>
			{/if}
		</span>
	</a>
{/if}

<style>
	.card { display: flex; align-items: center; gap: 14px; min-width: 0; padding: 12px; border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-1); color: var(--text); }
	.card:hover { border-color: var(--line-strong); }
	.pic { flex: none; width: calc(var(--tap) * 2); }
	.meta { display: flex; flex-direction: column; gap: 6px; min-width: 0; flex: 1; }
	.name { font: var(--t-headline); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.line { color: var(--text-muted); font: var(--t-callout); }
	.tag { display: inline-flex; align-items: center; gap: 6px; }
	.tile { display: flex; flex-direction: column; gap: 8px; min-width: 0; color: var(--text); }
	.trow { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-width: 0; }
	.tile .name { font: var(--t-headline); }
</style>
