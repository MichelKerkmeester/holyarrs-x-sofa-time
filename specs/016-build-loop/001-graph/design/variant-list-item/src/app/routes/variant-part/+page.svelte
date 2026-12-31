<script lang="ts">
	// One variant of the list row alone, chosen by ?v=now or ?v=A to ?v=E.
	// The box with data-part holds the row three times with different titles.
	// Under it, labelled states show what else matters.
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import ListRow from '#lib/requests/ListRow.svelte';
	import { fetchList, type ListAnswer, type ListItem } from '#lib/requests/personal-lists.ts';
	import A from '#lib/variants/list-item/A.svelte';
	import B from '#lib/variants/list-item/B.svelte';
	import C from '#lib/variants/list-item/C.svelte';
	import D from '#lib/variants/list-item/D.svelte';
	import E from '#lib/variants/list-item/E.svelte';
	import type { ListItemProps } from '#lib/variants/list-item/types.ts';
	import type { Component } from 'svelte';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const isNow = $derived(v === 'now');
	const Variant = $derived(v === 'A' ? A : v === 'B' ? B : v === 'C' ? C : v === 'D' ? D : v === 'E' ? E : null) as Component<ListItemProps> | null;

	let list = $state<ListAnswer | null>(null);

	onMount(async () => {
		try {
			list = await fetchList('1');
		} catch {
			list = null;
		}
	});

	// Three rows with different shapes: a show in progress, a movie on the server, a movie missing.
	// Positions are sequential so the numbered form reads as a rank.
	const three = $derived(
		list
			? [
					{ ...list.items[8], position: 1 },
					{ ...list.items[0], position: 2 },
					{ ...list.items[2], position: 3 }
				].filter(Boolean)
			: []
	);
	// States that matter: a watched row, a row with the download button, a long name.
	const watched = $derived(list ? { ...list.items[0], watched: true, last_watched_at: '2026-12-20T20:10:00Z' } : null);
	const withAction = $derived(list ? { ...list.items[2], server_state: 'not_on_server' as const } : null);
	const longName = $derived(list ? { ...list.items[0], name: 'The One With the Very Long Title That Keeps Going and Going' } : null);

	const wordOf = (item: ListItem): string => {
		if (item.server_state === 'on_server') return t('requests.personalLists.onServer');
		if (item.server_state === 'not_out_yet') return t('requests.personalLists.notOutYet');
		if (item.server_state === 'in_cinemas') return t('requests.personalLists.inCinemas');
		return t('requests.personalLists.notOnServer');
	};
</script>

{#if list}
	<div class="page">
		<div class="box" data-part>
			<div class="stack" class:tiles={v === 'E'}>
				{#each three as item (item.id)}
					{#if isNow}
						<ListRow {item} word={wordOf(item)} action={null} />
					{:else if Variant}
						<Variant {item} word={wordOf(item)} action={null} />
					{/if}
				{/each}
			</div>
		</div>

		<div class="states">
			{#if watched}
				<div class="state">
					<span class="label">{t('requests.personalLists.variantWatched')}</span>
					<div class="statebox">
						{#if isNow}
							<ListRow item={watched} word={wordOf(watched)} action={null} />
						{:else if Variant}
							<Variant item={watched} word={wordOf(watched)} action={null} />
						{/if}
					</div>
				</div>
			{/if}
			{#if withAction}
				<div class="state">
					<span class="label">{t('requests.personalLists.variantWithAction')}</span>
					<div class="statebox">
						{#if isNow}
							<ListRow item={withAction} word="" action="download" />
						{:else if Variant}
							<Variant item={withAction} word="" action="download" />
						{/if}
					</div>
				</div>
			{/if}
			{#if longName}
				<div class="state">
					<span class="label">{t('requests.personalLists.variantLongName')}</span>
					<div class="statebox">
						{#if isNow}
							<ListRow item={longName} word={wordOf(longName)} action={null} />
						{:else if Variant}
							<Variant item={longName} word={wordOf(longName)} action={null} />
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
		max-width: 640px;
		margin: 0 auto;
	}
	.box {
		padding: var(--s-4);
		border: 1px solid var(--line);
		border-radius: var(--r-panel);
		background: var(--bg);
	}
	.stack { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	.stack.tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: var(--s-3); }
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
