<script lang="ts">
	// One list page. A list that is gone says so and goes back to the Lists page.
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
	import ListItemsView from '#lib/requests/ListItemsView.svelte';
	import { fetchList, fetchOwnWatchlist, type ListAnswer } from '#lib/requests/personal-lists.ts';
	import type { Component } from 'svelte';
	import type { ListHeroProps } from '#lib/variants/list-hero/types.ts';
	import A from '#lib/variants/list-hero/A.svelte';
	import B from '#lib/variants/list-hero/B.svelte';
	import C from '#lib/variants/list-hero/C.svelte';
	import D from '#lib/variants/list-hero/D.svelte';
	import E from '#lib/variants/list-hero/E.svelte';

	const id = $derived(page.params.id ?? '');
	// The variant switch: ?variant=A to ?variant=E puts that form of the head in
	// its real place. No parameter keeps the present head.
	const variant = $derived(page.url.searchParams.get('variant') ?? '');
	const hero = $derived(
		(variant === 'A' ? A : variant === 'B' ? B : variant === 'C' ? C : variant === 'D' ? D : variant === 'E' ? E : undefined) as
			| Component<ListHeroProps>
			| undefined
	);
	let list = $state<ListAnswer | null>(null);
	let watchlist = $state<ListAnswer | null>(null);
	let error = $state(false);

	async function load() {
		error = false;
		try {
			list = await fetchList(id);
			// An empty list offers the first titles of the own Watchlist.
			watchlist = list.items.length === 0 ? await fetchOwnWatchlist().catch(() => null) : null;
			setTopCrumbs({ label: t('frame.nav.lists'), href: to('/lists') }, list.name);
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

<PageLoader loading={!list && !error} label={t('requests.personalLists.listsPage')} onretry={load}>
	{#if error}
		<LoadError hasData={false} onretry={load} />
	{:else if list}
		<ListItemsView {list} {watchlist} {hero} />
	{/if}
</PageLoader>
