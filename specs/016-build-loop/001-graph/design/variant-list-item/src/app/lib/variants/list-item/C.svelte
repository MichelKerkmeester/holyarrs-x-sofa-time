<!-- Variant C, ticket: each title is a ticket. The poster fills one end, the tick sits on a tear-off stub at the other. -->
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

<div class="ticket" class:watched={item.watched} class:just-ticked={justTicked} data-testid={`list-row-${item.id}`}>
	<span class="poster">
		{#if item.poster}
			<img src={item.poster} alt="" loading="lazy" />
		{:else}
			<ArtPlaceholder name={item.name} shape="poster" />
		{/if}
	</span>
	<span class="body">
		<span class="name">{item.name}</span>
		<span class="line">{line}</span>
		{#if progress !== null}
			<span class="bar"><ProgressBar value={progress} label={line} size="sm" /></span>
		{/if}
		{#if action || word}
			<span class="trail"><Trail {item} {word} {action} {onaction} variant="plain" /></span>
		{/if}
	</span>
	<span class="stub"><Tick {item} {kid} {busy} {ontick} /></span>
</div>

<style>
	.ticket {
		display: grid;
		grid-template-columns: 80px minmax(0, 1fr) 68px;
		min-height: 120px;
		margin-block-end: var(--s-1);
		border-radius: var(--r-card);
		overflow: hidden;
		background: var(--surface-2);
	}
	.ticket.just-ticked {
		background: color-mix(in srgb, var(--mark-have) 14%, var(--surface-2));
	}
	.poster {
		position: relative;
		min-height: 120px;
		background: var(--surface-3);
	}
	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.watched img {
		opacity: 0.5;
	}
	.body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: center;
		gap: var(--s-1);
		padding: var(--s-3) var(--s-4);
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
	.bar {
		width: min(220px, 100%);
	}
	.trail {
		display: flex;
		max-width: 100%;
	}
	/* The button reads as a chip on the ticket and lines up with the text. */
	.trail :global(.ui-btn) {
		background: var(--surface-3);
	}
	.stub {
		position: relative;
		display: grid;
		place-items: center;
		border-inline-start: 2px dashed var(--line-strong);
	}
	.watched .stub {
		background: color-mix(in srgb, var(--mark-have) 14%, transparent);
	}
	/* The two notches of the tear line, cut in the page colour. */
	.stub::before,
	.stub::after {
		content: '';
		position: absolute;
		inset-inline-start: -9px;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: var(--bg);
	}
	.stub::before {
		inset-block-start: -8px;
	}
	.stub::after {
		inset-block-end: -8px;
	}
</style>
