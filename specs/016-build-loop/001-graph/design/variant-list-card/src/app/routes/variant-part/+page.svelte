<script lang="ts">
	// One variant of the list card alone, chosen by ?v=now or ?v=A to ?v=E.
	// The box with data-part holds the component three times with different lists.
	// Under it, labelled states show what else matters.
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import ListCard from '#lib/requests/ListCard.svelte';
	import { createDisplayResolver, fetchList, fetchLists, type ListDetail, type PersonalList } from '#lib/requests/personal-lists.ts';
	import A from '#lib/variants/list-card/A.svelte';
	import B from '#lib/variants/list-card/B.svelte';
	import C from '#lib/variants/list-card/C.svelte';
	import D from '#lib/variants/list-card/D.svelte';
	import E from '#lib/variants/list-card/E.svelte';
	import type { ListCardProps } from '#lib/variants/list-card/types.ts';
	import type { Component } from 'svelte';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const isNow = $derived(v === 'now');
	const Variant = $derived(v === 'A' ? A : v === 'B' ? B : v === 'C' ? C : v === 'D' ? D : v === 'E' ? E : null) as Component<ListCardProps> | null;

	let lists = $state<PersonalList[] | null>(null);
	let details = $state<Map<number, ListDetail>>(new Map());
	const resolver = createDisplayResolver();

	onMount(async () => {
		const ls = await fetchLists();
		await resolver.resolveCovers(ls);
		lists = ls;
		// Resolve the first posters of each list for the stack and collage variants.
		for (const l of ls.slice(0, 5)) {
			try {
				const d = await fetchList(l.id);
				await resolver.resolve(d.items.slice(0, 4));
				details.set(l.id, d);
			} catch {}
		}
		lists = [...ls];
	});

	const postersOf = (l: PersonalList): string[] => {
		const d = details.get(l.id);
		if (!d) return [];
		return d.items.slice(0, 4).map((it) => resolver.get(it)?.poster ?? '').filter(Boolean);
	};

	// Three lists with different shapes: a shared personal list, a private one, a shared Watchlist.
	const three = $derived(lists ? [lists[1], lists[2], lists[4]].filter(Boolean) : []);
	// States that matter: a long name, a list with no cover.
	const longName = $derived(lists ? { ...lists[2], name: 'Everything I want to watch this winter and ever after' } : null);
	const noCover = $derived(lists ? { ...lists[3], cover_kind: '', cover_tmdb_id: '', cover_ref: '' } : null);
</script>

{#if lists}
	<div class="page">
		<div class="box" data-part>
			<div class="stack">
				{#each three as l (l.id)}
					{#if isNow}
						<ListCard list={l} display={resolver.cover(l)} view="rows" />
					{:else if Variant}
						<Variant list={l} display={resolver.cover(l)} posters={postersOf(l)} />
					{/if}
				{/each}
			</div>
		</div>

		<div class="states">
			{#if longName}
				<div class="state">
					<span class="label">{t('requests.personalLists.variantLongName')}</span>
					<div class="statebox">
						{#if isNow}
							<ListCard list={longName} display={resolver.cover(longName)} view="rows" />
						{:else if Variant}
							<Variant list={longName} display={resolver.cover(longName)} posters={postersOf(longName)} />
						{/if}
					</div>
				</div>
			{/if}
			{#if noCover}
				<div class="state">
					<span class="label">{t('requests.personalLists.variantNoCover')}</span>
					<div class="statebox">
						{#if isNow}
							<ListCard list={noCover} display={undefined} view="rows" />
						{:else if Variant}
							<Variant list={noCover} display={undefined} posters={[]} />
						{/if}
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
		padding: var(--s-4);
		max-width: 480px;
		margin: 0 auto;
	}
	.box {
		padding: var(--s-4);
		border: 1px solid var(--line);
		border-radius: var(--r-panel);
		background: var(--bg);
	}
	.stack { display: flex; flex-direction: column; gap: var(--s-3); min-width: 0; }
	.states { display: flex; flex-direction: column; gap: var(--s-4); }
	.state { display: flex; flex-direction: column; gap: var(--s-2); }
	.label { font: var(--t-footnote); color: var(--text-muted); }
	.statebox {
		padding: var(--s-4);
		border: 1px solid var(--line);
		border-radius: var(--r-panel);
		background: var(--bg);
	}
</style>
