<!-- Variant E, poster tile: a large poster with the tick on its corner, the words under it. The page sets the tiles in a grid. -->
<script lang="ts">
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import Tick from './Tick.svelte';
	import Trail from './Trail.svelte';
	import { lineOf, progressOf } from './shared.ts';
	import type { ListItemProps } from './types.ts';

	let { item, kid = false, busy = false, justTicked = false, word = '', action = null, ontick, onaction }: ListItemProps = $props();

	const line = $derived(lineOf(item));
	const progress = $derived(progressOf(item));
</script>

<div class="tile" class:watched={item.watched} class:just-ticked={justTicked} data-testid={`list-row-${item.id}`}>
	<span class="poster">
		{#if item.poster}
			<img src={item.poster} alt="" loading="lazy" />
		{:else}
			<ArtPlaceholder name={item.name} shape="poster" />
		{/if}
		<span class="tickslot"><Tick {item} {kid} {busy} {ontick} /></span>
		{#if progress !== null}
			<span class="bar"><ProgressBar value={progress} label={line} size="sm" on="art" /></span>
		{/if}
	</span>
	<span class="name">{item.name}</span>
	<span class="line">{line}</span>
	{#if action || word}
		<span class="trail"><Trail {item} {word} {action} {onaction} full /></span>
	{/if}
</div>

<style>
	.tile {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.poster {
		position: relative;
		display: block;
		aspect-ratio: var(--poster-ratio);
		margin-block-end: var(--s-1);
		border-radius: var(--r-card);
		overflow: hidden;
		background: var(--surface-2);
	}
	.just-ticked .poster {
		box-shadow: 0 0 0 3px var(--mark-have);
	}
	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.watched img {
		opacity: 0.5;
	}
	/* A dark disc under the tick, so the empty circle reads on any poster. */
	.tickslot {
		position: absolute;
		inset-block-start: var(--s-2);
		inset-inline-end: var(--s-2);
		display: flex;
		border-radius: 50%;
		background: var(--on-art-scrim-mid);
	}
	.tickslot :global(.tick:not(.pressed) .circle) {
		border-color: var(--on-art);
	}
	.tickslot :global(.no-tick) {
		color: var(--on-art);
	}
	.bar {
		position: absolute;
		inset-inline: var(--s-2);
		inset-block-end: var(--s-2);
	}
	.name {
		font: var(--t-subhead);
		font-weight: 600;
		color: var(--text);
	}
	.watched .name {
		color: var(--text-muted);
	}
	.line {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	/* Pushed to the foot, so states and buttons line up across a row of tiles. */
	.trail {
		display: flex;
		margin-block-start: auto;
		padding-block-start: var(--s-1);
	}
</style>
