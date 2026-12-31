<script lang="ts">
	// The Lists page: every list of the person, with the New list button.
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { setTopCrumbs } from '#lib/core/top-crumbs.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import PageLoader from '#lib/ui/PageLoader.svelte';
	import ListSummaryRow from '#lib/requests/ListSummaryRow.svelte';
	import NewListSheet from '#lib/requests/NewListSheet.svelte';
	import { fetchLists, type ListSummary } from '#lib/requests/personal-lists.ts';

	let lists = $state<ListSummary[] | null>(null);
	let error = $state(false);
	let newOpen = $state(false);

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
</script>

<PageHeader title={t('requests.personalLists.listsPage')} subtitle={lists ? tn('requests.personalLists.listCount', lists.length) : ''}>
	{#snippet actions()}
		<Button variant="primary" icon="plus" onclick={() => (newOpen = true)}>{t('requests.personalLists.newList')}</Button>
	{/snippet}
</PageHeader>

<PageLoader loading={!lists && !error} label={t('requests.personalLists.listsPage')} onretry={load}>
	{#if error}
		<LoadError hasData={false} onretry={load} />
	{:else if lists}
		<div class="rows">
			{#each lists as l (l.id)}
				<ListSummaryRow list={l} />
			{/each}
		</div>
	{/if}
</PageLoader>

<NewListSheet bind:open={newOpen} oncreated={(id) => void goto(to(`/lists/${id}`))} />

<style>
	.rows {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
</style>
