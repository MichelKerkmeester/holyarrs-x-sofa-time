<script lang="ts">
	// The Edit order page of one list.
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { ApiError } from '#lib/core/api.ts';
	import { to } from '#lib/core/paths.ts';
	import { setTopCrumbs } from '#lib/core/top-crumbs.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import LoadError from '#lib/ui/LoadError.svelte';
	import PageLoader from '#lib/ui/PageLoader.svelte';
	import EditOrder from '#lib/requests/EditOrder.svelte';
	import { fetchList, type ListAnswer } from '#lib/requests/personal-lists.ts';

	const id = $derived(page.params.id ?? '');
	let list = $state<ListAnswer | null>(null);
	let error = $state(false);

	async function load() {
		error = false;
		try {
			list = await fetchList(id);
			setTopCrumbs({ label: list.name, href: to(`/lists/${id}`) }, t('requests.personalLists.editOrder'));
		} catch (e) {
			if (e instanceof ApiError && e.status === 404) {
				toasts.push(t('requests.personalLists.listGone'), 'fail');
				void goto(to('/lists'));
				return;
			}
			error = true;
		}
	}
	onMount(load);
</script>

<PageLoader loading={!list && !error} label={t('requests.personalLists.editOrder')} onretry={load}>
	{#if error}
		<LoadError hasData={false} onretry={load} />
	{:else if list}
		{#key list}
			<EditOrder {list} onreload={load} />
		{/key}
	{/if}
</PageLoader>
