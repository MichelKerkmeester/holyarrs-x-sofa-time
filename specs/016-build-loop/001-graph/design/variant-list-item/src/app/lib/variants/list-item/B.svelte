<!-- Variant B, banner: the artwork is the row. Name, line and state stand on it, the tick on a dark disc. -->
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
	const art = $derived(item.backdrop || item.poster);
</script>

<div class="row" class:watched={item.watched} class:just-ticked={justTicked} data-testid={`list-row-${item.id}`}>
	<span class="art">
		{#if art}
			<img src={art} alt="" loading="lazy" />
		{:else}
			<ArtPlaceholder name={item.name} shape="wide" />
		{/if}
	</span>
	<span class="body">
		<span class="name">{item.name}</span>
		<span class="line">{line}</span>
		{#if progress !== null}
			<span class="bar"><ProgressBar value={progress} label={line} size="sm" on="art" /></span>
		{/if}
		{#if action || word}
			<span class="trail"><Trail {item} {word} {action} {onaction} /></span>
		{/if}
	</span>
	<span class="tickslot"><Tick {item} {kid} {busy} {ontick} /></span>
</div>

<style>
	.row {
		position: relative;
		isolation: isolate;
		display: flex;
		align-items: flex-end;
		gap: var(--s-3);
		min-height: 144px;
		padding: var(--s-4);
		margin-block-end: var(--s-1);
		border-radius: var(--r-panel);
		overflow: hidden;
		background: var(--on-art-ink);
	}
	.art {
		position: absolute;
		inset: 0;
		z-index: -2;
	}
	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center 30%;
	}
	.watched .art {
		filter: grayscale(1);
		opacity: 0.6;
	}
	.row::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: linear-gradient(to top, var(--on-art-scrim), var(--on-art-scrim-mid) 65%, var(--on-art-scrim-none));
	}
	.row.just-ticked {
		box-shadow: inset 0 0 0 2px var(--mark-have);
	}
	.body {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--s-1);
		overflow-wrap: anywhere;
	}
	.name {
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
		color: var(--on-art);
	}
	.line,
	.trail :global(.word) {
		font: var(--t-footnote);
		color: var(--on-art-muted);
	}
	.bar {
		width: min(220px, 100%);
	}
	.trail {
		display: flex;
		margin-block-start: var(--s-1);
	}
	.trail :global(.ui-btn),
	.trail :global(.ui-btn:hover:not(:disabled)) {
		background: var(--on-art-fill-strong);
		color: var(--on-art-ink);
	}
	/* A dark disc under the tick, so the empty circle reads on any picture. */
	.tickslot {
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
</style>
