<script lang="ts">
	// One form of the order editor alone, chosen by ?v=now or ?v=A to ?v=E.
	// The box with data-part holds the component once, as people meet it.
	// Under it, labelled boxes draw the other states that matter.
	import { onMount, type Component } from 'svelte';
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import EditOrder from '#lib/requests/EditOrder.svelte';
	import { fetchList, type ListAnswer } from '#lib/requests/personal-lists.ts';
	import A from '#lib/variants/order-editor/A.svelte';
	import B from '#lib/variants/order-editor/B.svelte';
	import C from '#lib/variants/order-editor/C.svelte';
	import D from '#lib/variants/order-editor/D.svelte';
	import E from '#lib/variants/order-editor/E.svelte';
	import type { OrderEditorProps } from '#lib/variants/order-editor/types.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const isNow = $derived(v === 'now');
	const Variant = $derived(v === 'A' ? A : v === 'B' ? B : v === 'C' ? C : v === 'D' ? D : v === 'E' ? E : null) as Component<OrderEditorProps> | null;

	let list = $state<ListAnswer | null>(null);

	onMount(async () => {
		try {
			list = await fetchList('2');
		} catch {
			list = null;
		}
	});

	// The same facts on every form. The long name and the removed title are
	// drawn from the same list for the states below.
	const longList = $derived(
		list
			? {
					...list,
					items: list.items.map((it, i) => (i === 1 ? { ...it, name: 'The One With the Very Long Title That Keeps Going and Going' } : it))
				}
			: null
	);
	const removedId = $derived(list ? (list.items[1]?.id ?? null) : null);
</script>

{#if list}
	<div class="page">
		<div class="box" class:now={isNow} data-part>
			{#if isNow}
				<EditOrder {list} />
			{:else if Variant}
				<Variant {list} inline />
			{/if}
		</div>

		<div class="states">
			{#if isNow}
				{#if longList}
					<div class="state">
						<span class="label">{t('requests.personalLists.variantLongName')}</span>
						<div class="statebox">
							<EditOrder list={longList} />
						</div>
					</div>
				{/if}
			{:else if Variant}
				<div class="state">
					<span class="label">{t('requests.personalLists.variantRemoved')}</span>
					<div class="statebox">
						<Variant {list} inline removedId={removedId} />
					</div>
				</div>
				<div class="state">
					<span class="label">{t('requests.personalLists.variantBusy')}</span>
					<div class="statebox">
						<Variant {list} inline busy />
					</div>
				</div>
				<div class="state">
					<span class="label">{t('requests.personalLists.variantFailed')}</span>
					<div class="statebox">
						<Variant {list} inline failed />
					</div>
				</div>
				{#if longList}
					<div class="state">
						<span class="label">{t('requests.personalLists.variantLongName')}</span>
						<div class="statebox">
							<Variant list={longList} inline />
						</div>
					</div>
				{/if}
				<div class="state">
					<span class="label">{t('requests.personalLists.variantReadOnly')}</span>
					<div class="statebox">
						<Variant {list} inline canEdit={false} />
					</div>
				</div>
			{/if}
		</div>
	</div>
{/if}

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
	}
	.box {
		padding: var(--s-4);
		border: 1px solid var(--line);
		border-radius: var(--r-panel);
		background: var(--bg);
	}
	.states {
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
	}
	.state {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	.label {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.statebox {
		padding: var(--s-4);
		border: 1px solid var(--line);
		border-radius: var(--r-panel);
		background: var(--bg);
	}
	/* The present component fills the phone screen on its own page; inline in
	   a box that height only leaves a gap, so the box lets it size to its rows. */
	.box.now :global(.view),
	.statebox :global(.view) {
		min-height: 0;
	}
</style>
