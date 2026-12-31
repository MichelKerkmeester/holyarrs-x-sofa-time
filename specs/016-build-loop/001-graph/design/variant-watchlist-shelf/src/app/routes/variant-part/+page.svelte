<script lang="ts">
	// One variant of the Watchlist shelves alone, chosen by ?v=now or ?v=A to ?v=E.
	// The box with data-part holds both faces with the real Watchlist data.
	// Under it, labelled states show what else matters, drawn inline.
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import WatchlistShelves from '#lib/requests/WatchlistShelves.svelte';
	import { createDisplayResolver, fetchList, fetchLists, ownWatchlist, type DisplayResolver, type ListDetail, type ListItem } from '#lib/requests/personal-lists.ts';
	import A from '#lib/variants/watchlist-shelf/A.svelte';
	import B from '#lib/variants/watchlist-shelf/B.svelte';
	import C from '#lib/variants/watchlist-shelf/C.svelte';
	import D from '#lib/variants/watchlist-shelf/D.svelte';
	import E from '#lib/variants/watchlist-shelf/E.svelte';
	import type { WatchlistShelfProps } from '#lib/variants/watchlist-shelf/types.ts';
	import type { Component } from 'svelte';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const isNow = $derived(v === 'now');
	const Variant = $derived(v === 'A' ? A : v === 'B' ? B : v === 'C' ? C : v === 'D' ? D : v === 'E' ? E : null) as Component<WatchlistShelfProps> | null;

	let mounted = $state(false);
	let phone = $state(false);
	let watch = $state<ListDetail | null>(null);
	const resolver = createDisplayResolver();

	const kid = $derived(!!session.s.maxRating);
	const items = $derived(watch ? watch.items.filter((it) => !it.watched) : []);

	onMount(() => {
		mounted = true;
		const mq = matchMedia('(max-width: 767px)');
		phone = mq.matches;
		const changed = () => (phone = mq.matches);
		mq.addEventListener('change', changed);
		void load();
		return () => mq.removeEventListener('change', changed);
	});

	async function load() {
		try {
			const lists = await fetchLists();
			const wl = ownWatchlist(lists);
			if (!wl) return;
			const d = await fetchList(wl.id);
			await resolver.resolve(d.items);
			watch = d;
		} catch {
			watch = null;
		}
	}

	// The states that matter, derived from the same data so every word and count stays true.
	const allMissing = $derived(items.map((it) => ({ ...it, server_state: 'not_on_server' as const })));
	const noneMissing = $derived(items.map((it) => ({ ...it, server_state: 'on_server' as const })));
	const oneKind = $derived(items.filter((it) => it.kind === 'show'));
	// A long name rides on the first show, read through a resolver that renames only it.
	const longResolver = $derived.by((): DisplayResolver => {
		const first = items.find((it) => it.kind === 'show') ?? items[0];
		if (!first) return resolver;
		const long = t('requests.personalLists.variantLongTitle');
		return {
			...resolver,
			get(item: ListItem) {
				const d = resolver.get(item);
				return item.id === first.id && d ? { ...d, name: long } : d;
			}
		};
	});

	// The present component takes no menuOpen prop, so the preview clicks its first sort button open.
	function openSortMenu(node: HTMLElement, open: boolean) {
		if (!open) return;
		const id = requestAnimationFrame(() => node.querySelector('button')?.click());
		return {
			destroy() {
				cancelAnimationFrame(id);
			}
		};
	}
</script>

{#snippet shelf(of: ListItem[], r: DisplayResolver, face: 'rows' | 'covers', asKid: boolean, menuOpen = false)}
	{#if watch}
		{#if isNow}
			<WatchlistShelves list={watch.list} items={of} resolver={r} view={face} {phone} kid={asKid} ondownload={() => {}} />
		{:else if Variant}
			<Variant list={watch.list} items={of} resolver={r} view={face} {phone} kid={asKid} {menuOpen} ondownload={() => {}} />
		{/if}
	{/if}
{/snippet}

{#if mounted && watch}
	<div class="page">
		<div class="box" data-part>
			<span class="statelabel">{t('requests.personalLists.rows')}</span>
			{@render shelf(items, resolver, 'rows', kid)}
			<span class="statelabel">{t('requests.personalLists.covers')}</span>
			{@render shelf(items, resolver, 'covers', kid)}
		</div>

		<div class="states">
			<div class="state">
				<span class="statelabel">{t('requests.personalLists.variantAllMissing')}</span>
				<div class="statebox">{@render shelf(allMissing, resolver, 'rows', kid)}</div>
			</div>
			<div class="state">
				<span class="statelabel">{t('requests.personalLists.variantKid')}</span>
				<div class="statebox">{@render shelf(items, resolver, 'rows', true)}</div>
			</div>
			<div class="state">
				<span class="statelabel">{t('requests.personalLists.variantOneKind')}</span>
				<div class="statebox">{@render shelf(oneKind, resolver, 'rows', kid)}</div>
			</div>
			<div class="state">
				<span class="statelabel">{t('requests.personalLists.variantLongName')}</span>
				<div class="statebox">{@render shelf(items, longResolver, 'rows', kid)}</div>
			</div>
			<div class="state">
				<span class="statelabel">{t('requests.personalLists.variantSortMenu')}</span>
				<div class="statebox" use:openSortMenu={isNow}>{@render shelf(items, resolver, 'rows', kid, true)}</div>
			</div>
			<div class="state">
				<span class="statelabel">{t('requests.personalLists.variantNoneMissing')}</span>
				<div class="statebox">{@render shelf(noneMissing, resolver, 'rows', kid)}</div>
			</div>
		</div>
	</div>
{/if}

<style>
	/* On desktop the box is as wide as the place of the component on the real page. */
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		min-width: 0;
		padding: var(--s-4) var(--gutter) var(--s-8);
	}
	.box {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		min-width: 0;
		padding: var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--bg);
	}
	/* The present shelves size their posters from --wl-item, as the real page defines it.
	   The box is the container here, so the formulas read the box's own width. */
	.box,
	.statebox {
		container: lists / inline-size;
		--wl-item: calc((100cqi - 4 * var(--shelf-gap)) / 5);
	}
	.statelabel {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.states {
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
		min-width: 0;
	}
	.state {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
	}
	.statebox {
		min-width: 0;
		padding: var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--bg);
	}
	@media (max-width: 767px) {
		.page {
			padding-inline: 0;
		}
		.box,
		.statebox {
			--wl-item: calc((100cqi - var(--shelf-gap)) / 2.4 / 0.78);
		}
	}
</style>
