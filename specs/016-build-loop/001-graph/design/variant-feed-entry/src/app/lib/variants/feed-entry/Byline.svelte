<script lang="ts">
	import Avatar from '#lib/ui/Avatar.svelte';
	import { to } from '#lib/core/paths.ts';
	import { personName, rowWord, type FeedEntryProps } from './types.ts';

	let { item, size, stacked = false }: { item: FeedEntryProps; size: number; stacked?: boolean } = $props();
	const who = $derived(personName(item.person));
	const line = $derived(rowWord(item));
	const start = $derived(line.indexOf(who));
</script>

<a class:stacked={stacked && start === 0} href={to(`/profiles/${item.person.handle}`)}>
	<Avatar name={who} src={item.person.avatar_url || null} {size} />
	{#if stacked && start === 0}
		<bdi>{who}</bdi>
		<span>{line.slice(who.length)}</span>
	{:else}
		<span>{#if start >= 0}{line.slice(0, start)}<bdi>{who}</bdi>{line.slice(start + who.length)}{:else}{line}{/if}</span>
	{/if}
</a>

<style>
	a {
		display: flex;
		align-items: center;
		gap: var(--person-gap, var(--s-2));
		min-block-size: var(--tap);
		border-radius: var(--r-sm);
		color: var(--activity, var(--text-muted));
		font: var(--person-font, var(--t-callout));
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	.stacked {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		row-gap: 0;
	}
	.stacked span { grid-column: 1 / -1; }
	span { min-inline-size: 0; text-wrap: pretty; }
	bdi { color: var(--text); font-weight: 600; }
	a:hover bdi { text-decoration: underline; }
	a:focus-visible { box-shadow: var(--focus-ring); }
</style>
