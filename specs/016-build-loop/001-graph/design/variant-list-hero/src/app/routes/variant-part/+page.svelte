<script lang="ts">
	// One variant of the list head alone, chosen by ?v=now or ?v=A to ?v=E.
	// The box with data-part holds the head once, as people meet it, with the
	// real list's data. Under it, with a small label above each, the other states
	// that matter, drawn inline. now shows the present head with the same data.
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import ListHero from '#lib/requests/ListHero.svelte';
	import ListMenu from '#lib/requests/ListMenu.svelte';
	import { fetchList, type ListAnswer } from '#lib/requests/personal-lists.ts';
	import A from '#lib/variants/list-hero/A.svelte';
	import B from '#lib/variants/list-hero/B.svelte';
	import C from '#lib/variants/list-hero/C.svelte';
	import D from '#lib/variants/list-hero/D.svelte';
	import E from '#lib/variants/list-hero/E.svelte';
	import type { ListHeroProps } from '#lib/variants/list-hero/types.ts';
	import type { Component } from 'svelte';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const isNow = $derived(v === 'now');
	const Variant = $derived((v === 'A' ? A : v === 'B' ? B : v === 'C' ? C : v === 'D' ? D : v === 'E' ? E : null) as Component<ListHeroProps> | null);

	// The lists the states draw, answered in states.mjs with real titles and posters.
	const MAIN = 2;
	const STATE_IDS = [4, 7, 8, 9, 10];
	let lists = $state<Map<number, ListAnswer>>(new Map());
	let order = $state<'not_watched' | 'list'>('not_watched');
	let orderState = $state<'not_watched' | 'list'>('list');
	let menuOpen = $state(false);

	onMount(async () => {
		const found = await Promise.all([MAIN, ...STATE_IDS].map(async (id) => [id, await fetchList(String(id)).catch(() => null)] as const));
		lists = new Map(found.filter(([, l]) => l) as [number, ListAnswer][]);
	});

	const main = $derived(lists.get(MAIN) ?? null);

	// The props every head takes, so any variant replaces any other here too.
	function props(l: ListAnswer, o: 'not_watched' | 'list' = order, onorder: (x: 'not_watched' | 'list') => void = (x) => (order = x)): ListHeroProps {
		return {
			list: l,
			watched: l.items.filter((i) => i.watched).length,
			total: l.items.length,
			order: o,
			onorder,
			onmenu: () => (menuOpen = true),
			back: true
		};
	}

	// The states that matter, each with the list it draws and its label.
	const states = $derived(
		(
			[
				{ id: 4, label: t('requests.personalLists.variantStateEmpty') },
				{ id: 7, label: t('requests.personalLists.variantStateNoCover') },
				{ id: 8, label: t('requests.personalLists.variantStateLongName') },
				{ id: 9, label: t('requests.personalLists.variantStateSharedWatchlist') },
				{ id: 10, label: t('requests.personalLists.variantStateAllWatched') }
			] as { id: number; label: string }[]
		)
			.map((s) => ({ ...s, list: lists.get(s.id) ?? null }))
			.filter((s): s is { id: number; label: string; list: ListAnswer } => s.list !== null)
	);
</script>

{#if main}
	<div class="page">
		<div class="box" class:aside={v === 'A'} data-part>
			{#if isNow}
				<ListHero {...props(main)} />
			{:else if Variant}
				<Variant {...props(main)} />
			{/if}
		</div>

		<div class="states">
			{#each states as s (s.id)}
				<div class="state">
					<span class="statelabel">{s.label}</span>
					<div class="statebox" class:aside={v === 'A'}>
						{#if isNow}
							<ListHero {...props(s.list)} />
						{:else if Variant}
							<Variant {...props(s.list)} />
						{/if}
					</div>
				</div>
			{/each}
			<div class="state">
				<span class="statelabel">{t('requests.personalLists.variantStateListOrder')}</span>
				<div class="statebox" class:aside={v === 'A'}>
					{#if isNow}
						<ListHero {...props(main, orderState, (x) => (orderState = x))} />
					{:else if Variant}
						<Variant {...props(main, orderState, (x) => (orderState = x))} />
					{/if}
				</div>
			</div>
		</div>
	</div>
	<ListMenu bind:open={menuOpen} list={main} />
{/if}

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		padding: var(--s-4);
	}
	/* flow-root keeps a floated head inside its own box. The padding is the page
	   padding around the head, so a crop never cuts it at an edge. */
	.box,
	.statebox {
		display: flow-root;
		min-width: 0;
		padding: var(--s-4);
	}
	.states {
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
	}
	/* Variant A stands beside the rows on a wide page, so its place there is the
	   narrow panel column, not the full width. The number is the panel width of
	   A.svelte, kept the same in both files. */
	@media (min-width: 1100px) {
		.box.aside,
		.statebox.aside {
			max-width: calc(340px + 2 * var(--s-4));
		}
	}
	.state {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
	}
	.statelabel {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
</style>
