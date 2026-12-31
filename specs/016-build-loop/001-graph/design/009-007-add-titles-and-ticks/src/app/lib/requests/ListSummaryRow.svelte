<script lang="ts">
	// One list on the Lists page: its name, how much of it is watched, and the owner menu.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Badge from '#lib/ui/Badge.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Menu from '#lib/ui/Menu.svelte';
	import type { MenuItem } from '#lib/ui/Menu.svelte';
	import type { ListSummary } from './personal-lists.ts';

	let { list }: { list: ListSummary } = $props();

	const own = $derived((list.owner_id ?? 0) === 0);
	const href = $derived(to(`/lists/${list.id}`));
	const meta = $derived(
		[list.total ? tn('requests.personalLists.titleCount', list.total) : '', list.watched && list.total ? t('requests.personalLists.watchedOf', { watched: list.watched, total: list.total }) : '']
			.filter(Boolean)
			.join(' · ')
	);
	const items = $derived<MenuItem[]>(
		own && list.kind !== 'watchlist'
			? [
					{ label: t('requests.personalLists.renameList'), icon: 'pencil', onselect: () => {} },
					{ label: t('requests.personalLists.deleteList'), icon: 'trash', destructive: true, onselect: () => {} }
				]
			: []
	);
</script>

<div class="row">
	<a class="main" {href}>
		<span class="tile" aria-hidden="true"><Icon name={list.kind === 'watchlist' ? 'wish' : 'list'} size={20} /></span>
		<span class="text">
			<span class="name">{list.name}</span>
			{#if meta}<span class="meta">{meta}</span>{/if}
		</span>
		{#if list.shared}<Badge label={t('requests.personalLists.shared')} />{/if}
	</a>
	{#if items.length > 0}
		<Menu label={t('requests.personalLists.listMenu')} icon="more" variant="icon" {items} width={220} align="end" />
	{/if}
</div>

<style>
	.row {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		border-radius: var(--r-card);
		background: var(--surface-2);
	}
	.main {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: var(--s-3);
		min-height: 64px;
		padding: var(--s-2) var(--s-3);
		color: var(--text);
		text-decoration: none;
		border-radius: var(--r-card);
	}
	.tile {
		flex: none;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: var(--r-sm);
		background: var(--surface-3);
		color: var(--text-muted);
	}
	.text {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.name {
		font: var(--t-subhead);
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.meta {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
</style>
