<script lang="ts">
	// The variant part page: one still-to-rate form alone, chosen by ?v=now or
	// ?v=A to ?v=E, inside the box with data-part that the shoot tool crops to.
	// The box carries the page padding var(--s-4) and stands in the main column,
	// so on desktop it is as wide as the place the component has on the real
	// page. The main group shows the component as people meet it: three lists
	// with different titles and one single title. Under it, each state that
	// matters stands with a small label, drawn inline and never over the page.
	// The present component takes no data, so the labeled examples show only
	// for the five variants; ?v=now reads the same first list through the store.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import StillToRateList from '#lib/requests/StillToRateList.svelte';
	import { ratings } from '#lib/requests/ratings.svelte.ts';
	import A from '#lib/variants/still-to-rate/A.svelte';
	import B from '#lib/variants/still-to-rate/B.svelte';
	import C from '#lib/variants/still-to-rate/C.svelte';
	import D from '#lib/variants/still-to-rate/D.svelte';
	import E from '#lib/variants/still-to-rate/E.svelte';
	import type { StillView } from '#lib/variants/still-to-rate/types.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const Variant = $derived(v === 'A' ? A : v === 'B' ? B : v === 'C' ? C : v === 'D' ? D : v === 'E' ? E : null);

	let sets = $state<Record<string, StillView> | null>(null);
	onMount(() => {
		if (!Variant) {
			void ratings.refreshStill();
			return;
		}
		void api.get<{ sets: Record<string, StillView> }>('/my/ratings/still?set=all').then((r) => (sets = r.sets));
	});

	const main = $derived(sets ? [sets.list1, sets.list2, sets.list3, sets.single] : []);
	const examples = $derived(
		sets
			? [
					{ label: t('requests.ratings.stillEmptyTitle'), view: sets.done },
					{ label: t('requests.ratings.variantBusy'), view: sets.busy },
					{ label: t('requests.ratings.stillError'), view: sets.failed },
					{ label: t('requests.ratings.variantLongName'), view: sets.long },
					{ label: t('requests.ratings.notOnServer'), view: sets.offserver },
					{ label: t('requests.ratings.stillChecking'), view: sets.checking }
				]
			: []
	);
</script>

<div class="box" data-part>
	<h1 class="ttl">{t('requests.ratings.stillTitle')}</h1>
	{#if Variant}
		{#if sets}
			<div class="main">
				{#each main as view, i (i)}
					<Variant data={view} />
				{/each}
			</div>
			{#each examples as ex (ex.label)}
				<section class="grp">
					<h2 class="lbl">{ex.label}</h2>
					<Variant data={ex.view} />
				</section>
			{/each}
		{/if}
	{:else}
		<StillToRateList />
	{/if}
</div>

<style>
	.box {
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		min-width: 0;
	}
	.ttl {
		margin: 0;
		font: var(--t-title2);
		letter-spacing: var(--t-title2-track);
	}
	.main {
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		min-width: 0;
	}
	.grp {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		min-width: 0;
	}
	.lbl {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: var(--weight-semibold);
		text-transform: uppercase;
		letter-spacing: var(--tracking-body);
	}
</style>
