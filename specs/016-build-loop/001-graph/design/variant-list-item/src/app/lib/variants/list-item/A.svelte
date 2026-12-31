<!-- Variant A, widescreen: a still from the title leads each row. State sits in its own column, on a phone under the name. -->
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
	<span class="still">
		{#if art}
			<img src={art} alt="" loading="lazy" />
		{:else}
			<ArtPlaceholder name={item.name} shape="wide" />
		{/if}
		{#if progress !== null}
			<span class="bar"><ProgressBar value={progress} label={line} size="sm" on="art" /></span>
		{/if}
	</span>
	<span class="text">
		<span class="name">{item.name}</span>
		<span class="line">{line}</span>
	</span>
	{#if action || word}
		<span class="trail"><Trail {item} {word} {action} {onaction} /></span>
	{/if}
	<span class="tickslot"><Tick {item} {kid} {busy} {ontick} /></span>
</div>

<style>
	.row {
		display: grid;
		grid-template-columns: 168px minmax(0, 1fr) minmax(140px, auto) auto;
		grid-template-areas: 'still text trail tick';
		align-items: center;
		column-gap: var(--s-4);
		padding: var(--s-2);
		border-radius: var(--r-card);
	}
	.row:hover {
		background: var(--surface-2);
	}
	.row.just-ticked {
		background: color-mix(in srgb, var(--mark-have) 12%, transparent);
	}
	.still {
		grid-area: still;
		position: relative;
		aspect-ratio: 16 / 9;
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-2);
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
	.bar {
		position: absolute;
		inset-inline: var(--s-2);
		inset-block-end: var(--s-2);
	}
	.text {
		grid-area: text;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		overflow-wrap: anywhere;
	}
	.name {
		font: var(--t-headline);
		color: var(--text);
	}
	.watched .name {
		color: var(--text-muted);
	}
	.line {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.trail {
		grid-area: trail;
		display: flex;
		justify-content: flex-end;
	}
	.tickslot {
		grid-area: tick;
		display: flex;
	}
	@media (max-width: 767px) {
		.row {
			grid-template-columns: 112px minmax(0, 1fr) auto;
			grid-template-areas:
				'still text tick'
				'still trail tick';
			column-gap: var(--s-3);
			row-gap: var(--s-1);
			padding-inline: 0;
		}
		.still {
			align-self: center;
		}
		.row:has(.trail) .text {
			align-self: end;
		}
		.trail {
			align-self: start;
			justify-content: flex-start;
		}
	}
</style>
