<script lang="ts">
	// The Add titles page of one list.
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
	import AddTitlesView from '#lib/requests/AddTitlesView.svelte';
	import { fetchList, fetchOwnWatchlist, type ListAnswer } from '#lib/requests/personal-lists.ts';

	const id = $derived(page.params.id ?? '');
	// The form to draw: the present one unless the address names a variant.
	const variant = $derived(page.url.searchParams.get('variant') ?? 'now');
	let list = $state<ListAnswer | null>(null);
	let watchlist = $state<ListAnswer | null>(null);
	let error = $state(false);

	async function load() {
		error = false;
		try {
			list = await fetchList(id);
			watchlist = await fetchOwnWatchlist().catch(() => null);
			// The top bar carries two crumbs, so the list name is the parent and the Lists level stays in the side bar.
			setTopCrumbs({ label: list.name, href: to(`/lists/${id}`) }, t('requests.personalLists.addTitlesTitle'));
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

<PageLoader loading={!list && !error} label={t('requests.personalLists.addTitlesTitle')} onretry={load}>
	{#if error}
		<LoadError hasData={false} onretry={load} />
	{:else if list}
		<AddTitlesView {list} {watchlist} {variant} />
	{/if}
</PageLoader>
