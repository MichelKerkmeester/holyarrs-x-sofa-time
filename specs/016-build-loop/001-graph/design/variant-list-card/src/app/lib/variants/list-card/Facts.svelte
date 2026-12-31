<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Badge from '#lib/ui/Badge.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { itemCountText, listName } from '#lib/requests/personal-lists.ts';
	import { progress } from './card.ts';
	import type { ListCardProps } from './types.ts';

	let { list, layout }: Pick<ListCardProps, 'list'> & {
		layout: 'deck' | 'banner' | 'ticket' | 'ring' | 'strip';
	} = $props();

	const value = $derived(progress({ list }));
	const status = $derived(list.shared ? t('requests.personalLists.shared') : t('requests.personalLists.private'));
	const count = $derived(value === null ? itemCountText(list.items_count) :
		t('requests.personalLists.watchedCount', { watched: list.watched ?? 0, total: list.total ?? list.items_count }));
</script>

<div class="facts {layout}">
	<div class="heading">
		<bdi dir="auto">{listName(list)}</bdi>
		{#if value !== null && layout !== 'ring'}
			<Badge label={status} on={layout === 'banner' ? 'art' : 'surface'} />
		{/if}
	</div>
	{#if value === null}
		<div>{t('requests.personalLists.sharedBy', { name: list.owner_display_name })}</div>
	{/if}
	<div class="detail">
		<span>{count}</span>
		{#if value !== null && layout === 'banner'}
			<div class="inline-meter"><ProgressBar {value} label={count} size="sm" on="art" /></div>
		{:else if value !== null && layout === 'ring'}
			<span class="status"><Icon name={list.shared ? 'people' : 'eyeOff'} size={14} />{status}</span>
		{/if}
	</div>
	{#if value !== null && layout !== 'ring' && layout !== 'banner'}
		<div class="meter"><ProgressBar {value} label={count} size="sm" /></div>
	{/if}
</div>

<style>
	.facts {
		flex: 1;
		min-inline-size: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--s-1);
		color: var(--text-muted);
		font: var(--t-callout);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.heading, .detail, .status {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--s-1) var(--s-2);
	}
	.heading { color: var(--text); font: var(--t-headline); }
	bdi { text-wrap: pretty; }
	.meter { margin-block-start: var(--s-1); }
	.inline-meter { flex: 1 0 var(--s-16); }
	.banner { color: var(--on-art-soft); }
	.banner .heading { color: var(--on-art); }
	.banner .heading, .strip .heading {
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.ticket .heading { flex-direction: column-reverse; align-items: flex-start; gap: var(--s-1); }
	.ring .detail { column-gap: var(--s-3); }
	.status { gap: var(--s-1); font: var(--t-subhead); }
	.strip .heading { justify-content: space-between; }
</style>
