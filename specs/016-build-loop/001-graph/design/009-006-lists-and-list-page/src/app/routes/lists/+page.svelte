<script lang="ts">
	// The Lists page: every list as a plain row with its count, a New list
	// button, and the owner menu on own lists. The Watchlist row has no menu,
	// and a list of another person shows its owner instead.
	import { onMount, tick } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { goto } from '$app/navigation';
	import Button from '#lib/ui/Button.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import NewListSheet from '#lib/requests/NewListSheet.svelte';
	import DeleteListSheet from '#lib/requests/DeleteListSheet.svelte';
	import { fetchLists, listCountText, listName, type PersonalList } from '#lib/requests/personal-lists.ts';

	let lists = $state<PersonalList[]>([]);
	let loading = $state(true);
	let failed = $state(false);
	let newOpen = $state(false);
	let renameOpen = $state(false);
	let renameTarget = $state<PersonalList | null>(null);
	let deleteOpen = $state(false);
	let deleteTarget = $state<PersonalList | null>(null);

	onMount(() => void load());

	async function load() {
		loading = true;
		failed = false;
		try {
			lists = await fetchLists();
		} catch {
			failed = true;
		} finally {
			loading = false;
		}
	}

	// The empty message shows when no personal and no shared list stands.
	const empty = $derived(!loading && !failed && lists.every((l) => l.kind === 'watchlist'));

	function menuItems(list: PersonalList): MenuItem[] {
		return [
			{
				label: t('requests.personalLists.renameTitle'),
				icon: 'pencil',
				onselect: () => {
					renameTarget = list;
					renameOpen = true;
				}
			},
			{
				label: t('requests.personalLists.deleteList'),
				icon: 'trash',
				destructive: true,
				onselect: () => {
					deleteTarget = list;
					deleteOpen = true;
				}
			}
		];
	}

	function created(list: PersonalList) {
		goto(to(`/lists/${list.id}`));
	}

	function renamed(seen: PersonalList) {
		lists = lists.map((l) => (l.id === seen.id ? { ...l, name: seen.name } : l));
		renameTarget = null;
	}

	// A deleted row leaves with its toast; focus moves to the next row's link,
	// else to the New list button.
	async function deleted() {
		const list = deleteTarget;
		deleteTarget = null;
		if (!list) return;
		const at = lists.findIndex((l) => l.id === list.id);
		lists = lists.filter((l) => l.id !== list.id);
		toasts.push(t('requests.personalLists.deleted', { name: listName(list) }), 'ok');
		await tick();
		const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-testid="list-row-link"]')];
		const next = links[Math.min(at, links.length - 1)] ?? document.querySelector<HTMLElement>('[data-testid="new-list"]');
		next?.focus();
	}
</script>

<PageHeader title={t('requests.personalLists.title')}>
	{#snippet actions()}
		<Button variant="primary" icon="plus" onclick={() => (newOpen = true)} data-testid="new-list">{t('requests.personalLists.newList')}</Button>
	{/snippet}
</PageHeader>

{#if loading}
	<div class="rows" aria-busy="true" data-testid="lists-loading">
		{#each Array.from({ length: 4 }) as _}
			<div class="sk-row">
				<Skeleton shape="poster" width="44px" />
				<span class="sk-lines"><Skeleton shape="line" width="42%" /><Skeleton shape="line" width="26%" /></span>
			</div>
		{/each}
	</div>
{:else if failed}
	<LoadError hasData={false} message={t('requests.personalLists.loadFailed')} onretry={load} />
{:else}
	<ul class="rows" data-testid="list-rows">
		{#each lists as list (list.id)}
			<li data-testid="list-row">
				<a class="main" href={to(`/lists/${list.id}`)} aria-label={t('requests.personalLists.openList', { name: listName(list) })} data-testid="list-row-link">
					<span class="name">{listName(list)}</span>
					<span class="count">{listCountText(list)}</span>
					{#if list.owner_id !== 0 && list.owner_display_name}
						<span class="owner">{t('requests.personalLists.sharedBy', { name: list.owner_display_name })}</span>
					{/if}
				</a>
				{#if list.owner_id === 0 && list.kind !== 'watchlist'}
					<Menu label={t('requests.personalLists.listActions', { name: listName(list) })} items={menuItems(list)} />
				{/if}
			</li>
		{/each}
	</ul>
	{#if empty}
		<EmptyState
			icon="list"
			title={t('requests.personalLists.emptyTitle')}
			text={t('requests.personalLists.emptyText')}
			action={{ label: t('requests.personalLists.newList'), icon: 'plus', onclick: () => (newOpen = true) }}
		/>
	{/if}
{/if}

<NewListSheet bind:open={newOpen} mode="new" oncreated={created} />
{#if renameTarget}
	<NewListSheet bind:open={renameOpen} mode="rename" list={renameTarget} onrenamed={renamed} onclose={() => (renameTarget = null)} />
{/if}
{#if deleteTarget}
	<DeleteListSheet bind:open={deleteOpen} list={deleteTarget} ondeleted={deleted} onclose={() => (deleteTarget = null)} />
{/if}

<style>
	/* The row list is the app's own .rows pattern: the global sheet gives the
	   flex row, the min height and the separators between rows. */
	li:hover { background: var(--surface-2); }
	.main { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; color: inherit; text-decoration: none; border-radius: var(--r-btn); }
	.main:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.name { font: var(--t-body); font-weight: 600; color: var(--text); }
	.count { font: var(--t-footnote); color: var(--text-muted); }
	.owner { font: var(--t-footnote); color: var(--text-muted); }
	.sk-row { display: flex; align-items: center; gap: 12px; padding: 10px 4px; }
	.sk-lines { display: flex; flex-direction: column; gap: 6px; flex: 1; }
</style>
