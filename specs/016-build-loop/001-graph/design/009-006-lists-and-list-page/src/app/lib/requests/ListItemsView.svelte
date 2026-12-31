<script lang="ts">
	// The body of a list page: the hero with the owner menu, the history note
	// when synced history is off, the rows in Not watched first or List order,
	// the Watched group and the Rename and Delete sheets.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { goto } from '$app/navigation';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import ListHero from './ListHero.svelte';
	import ListRow from './ListRow.svelte';
	import NewListSheet from './NewListSheet.svelte';
	import DeleteListSheet from './DeleteListSheet.svelte';
	import { listName, splitListItems, sortListItems, type ListDisplayItem, type ListItem, type PersonalList } from './personal-lists.ts';

	let {
		list,
		items,
		display,
		onchanged,
		ondeleted
	}: {
		list: PersonalList;
		items: ListItem[];
		display: Map<number, ListDisplayItem>;
		onchanged?: () => void;
		ondeleted?: () => void;
	} = $props();

	let sort = $state<'notWatched' | 'list'>('notWatched');
	let renameOpen = $state(false);
	let deleteOpen = $state(false);

	const name = $derived(listName(list));
	// The owner keeps the menu on own lists, shared or not; the Watchlist has none here.
	const owner = $derived(list.owner_id === 0 && list.kind !== 'watchlist');
	const menuItems = $derived<MenuItem[]>([
		{ label: t('requests.personalLists.renameTitle'), icon: 'pencil', onselect: () => (renameOpen = true) },
		{ label: t('requests.personalLists.deleteList'), icon: 'trash', destructive: true, onselect: () => (deleteOpen = true) }
	]);

	const groups = $derived(splitListItems(items));
	const watchedRows = $derived(groups.watched);
	const ordered = $derived(sortListItems(items, sort));
	const shown = $derived(sort === 'list' ? ordered : groups.notWatched);
	const total = $derived(items.length);
	// The hero backdrop is the first title in reading order that has one.
	const backdrop = $derived.by(() => {
		for (const item of sortListItems(items, 'notWatched')) {
			const d = display.get(item.id);
			if (d?.backdrop) return d.backdrop;
		}
		return null;
	});

	function row(item: ListItem): ListDisplayItem {
		return (
			display.get(item.id) ?? {
				kind: item.kind,
				name: String(item.tmdb_id || item.ref),
				inLibrary: false,
				href: ''
			}
		);
	}

	// A delete from the list page goes back to /lists with the toast.
	function deleted() {
		toasts.push(t('requests.personalLists.deleted', { name }), 'ok');
		ondeleted?.();
		goto(to('/lists'));
	}
</script>

<ListHero {list} {backdrop} watched={watchedRows.length} {total} bind:sort>
	{#snippet menu()}
		{#if owner}
			<Menu label={t('requests.personalLists.listActions', { name })} icon="more" variant="icon" items={menuItems} width={220} align="end" />
		{/if}
	{/snippet}
</ListHero>

{#if list.history_off}
	<p class="note" data-testid="history-off">{t('requests.personalLists.historyOff')}</p>
{/if}

{#if items.length === 0}
	<EmptyState icon="list" title={t('requests.personalLists.emptyListTitle')} text={t('requests.personalLists.emptyListText')} />
{:else}
	<div class="rows" data-testid="list-rows">
		{#each shown as item (item.id)}
			<ListRow item={row(item)} source={item} />
		{/each}
	</div>
	{#if sort === 'notWatched' && watchedRows.length > 0}
		<h2 class="group" data-testid="watched-heading">{t('requests.personalLists.watchedHeading', { n: watchedRows.length })}</h2>
		<div class="rows" data-testid="watched-rows">
			{#each watchedRows as item (item.id)}
				<ListRow item={row(item)} source={item} />
			{/each}
		</div>
	{/if}
{/if}

<NewListSheet bind:open={renameOpen} mode="rename" {list} onrenamed={() => onchanged?.()} />
<DeleteListSheet bind:open={deleteOpen} {list} ondeleted={deleted} />

<style>
	.note {
		margin: var(--s-3) 0 0;
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.rows {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		margin-top: var(--s-3);
	}
	.group {
		margin: var(--s-5) 0 0;
		font: var(--t-subhead);
		color: var(--text-muted);
	}
</style>
