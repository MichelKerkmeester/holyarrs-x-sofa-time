<script lang="ts">
	// The Lists page: the saved Rows or Covers view, the Watchlist cards above the personal lists.
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { setTopCrumbs } from '#lib/core/top-crumbs.svelte.ts';
	import { views } from '#lib/core/views.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import PageLoader from '#lib/ui/PageLoader.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import ListCard from '#lib/requests/ListCard.svelte';
	import ListSection from '#lib/requests/ListSection.svelte';
	import NewListSheet from '#lib/requests/NewListSheet.svelte';
	import VariantListForm from '#lib/variants/list-form/VariantListForm.svelte';
	import { fetchLists, type ListSummary } from '#lib/requests/personal-lists.ts';

	// ?variant=A to E puts one of the five forms of the list sheet in its real place.
	const variant = $derived(page.url.searchParams.get('variant'));
	const useVariant = $derived(variant === 'A' || variant === 'B' || variant === 'C' || variant === 'D' || variant === 'E');

	let lists = $state<ListSummary[] | null>(null);
	let error = $state(false);
	let newOpen = $state(false);
	let folded = $state(false);
	// A missing or unknown value opens Rows.
	let view = $state<'rows' | 'covers'>(views.get('lists.view') === 'covers' ? 'covers' : 'rows');

	// Watchlist cards stay above the section and are not counted in it.
	const watchlists = $derived((lists ?? []).filter((l) => l.kind === 'watchlist'));
	const personal = $derived((lists ?? []).filter((l) => l.kind !== 'watchlist'));

	async function load() {
		error = false;
		try {
			lists = await fetchLists();
		} catch {
			error = true;
		}
	}
	onMount(load);
	$effect(() => {
		setTopCrumbs(null, t('requests.personalLists.listsPage'));
	});

	function pickView(v: 'rows' | 'covers') {
		view = v;
		views.set('lists.view', v);
	}
</script>

<PageHeader title={t('requests.personalLists.listsPage')}>
	{#snippet actions()}
		<SegmentedControl
			label={t('requests.personalLists.viewLabel')}
			options={[
				{ value: 'rows', label: t('requests.personalLists.viewRows'), icon: 'list' },
				{ value: 'covers', label: t('requests.personalLists.viewCovers'), icon: 'grid' }
			]}
			value={view}
			onchange={pickView}
		/>
		<Button variant="primary" icon="plus" onclick={() => (newOpen = true)}>{t('requests.personalLists.newList')}</Button>
	{/snippet}
</PageHeader>

<PageLoader loading={!lists && !error} label={t('requests.personalLists.listsPage')} onretry={load}>
	{#if error}
		<LoadError hasData={false} onretry={load} />
	{:else if lists}
		{#if watchlists.length > 0}
			<div class={view === 'rows' ? 'rows' : 'tiles'}>
				{#each watchlists as l (l.id)}
					<ListCard list={l} {view} />
				{/each}
			</div>
		{/if}
		<ListSection title={t('requests.personalLists.personalLists')} count={tn('requests.personalLists.listCount', personal.length)} bind:folded>
			<div class={view === 'rows' ? 'rows' : 'tiles'}>
				{#each personal as l (l.id)}
					<ListCard list={l} {view} />
				{/each}
			</div>
		</ListSection>
	{/if}
</PageLoader>

{#if useVariant}
	<VariantListForm bind:open={newOpen} mode="new" variant={variant as 'A' | 'B' | 'C' | 'D' | 'E'} oncreated={(id) => void goto(to(`/lists/${id}`))} />
{:else}
	<NewListSheet bind:open={newOpen} oncreated={(id) => void goto(to(`/lists/${id}`))} />
{/if}

<style>
	.rows {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--s-3);
	}
	@media (max-width: 767px) {
		.tiles {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--s-2);
		}
	}
</style>
