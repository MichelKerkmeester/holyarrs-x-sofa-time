<script lang="ts">
	// The Edit order page of one list. The switch ?variant=A to E puts that form
	// of the editor in the place of the present one; E opens as a sheet.
	import { onMount, type Component } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { ApiError } from '#lib/core/api.ts';
	import { to } from '#lib/core/paths.ts';
	import { setTopCrumbs } from '#lib/core/top-crumbs.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import LoadError from '#lib/ui/LoadError.svelte';
	import PageLoader from '#lib/ui/PageLoader.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import EditOrder from '#lib/requests/EditOrder.svelte';
	import { fetchList, type ListAnswer } from '#lib/requests/personal-lists.ts';
	import A from '#lib/variants/order-editor/A.svelte';
	import B from '#lib/variants/order-editor/B.svelte';
	import C from '#lib/variants/order-editor/C.svelte';
	import D from '#lib/variants/order-editor/D.svelte';
	import E from '#lib/variants/order-editor/E.svelte';
	import type { OrderEditorProps } from '#lib/variants/order-editor/types.ts';

	const id = $derived(page.params.id ?? '');
	const variant = $derived(page.url.searchParams.get('variant') ?? '');
	const Variant = $derived(
		variant === 'A' ? A : variant === 'B' ? B : variant === 'C' ? C : variant === 'D' ? D : variant === 'E' ? E : null
	) as Component<OrderEditorProps> | null;
	const asSheet = $derived(variant === 'E');
	const listHref = $derived(to(`/lists/${id}`));

	let list = $state<ListAnswer | null>(null);
	let error = $state(false);
	let sheetOpen = $state(true);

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
			{#if asSheet}
				<Sheet bind:open={sheetOpen} title={t('requests.personalLists.editOrder')} size="lg" hideTitle onclose={() => void goto(listHref)}>
					<E {list} onreload={load} />
				</Sheet>
			{:else if Variant}
				<Variant {list} onreload={load} />
			{:else}
				<EditOrder {list} onreload={load} />
			{/if}
		{/key}
	{/if}
</PageLoader>
