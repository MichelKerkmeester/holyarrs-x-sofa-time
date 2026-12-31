<!-- Variant D, table: thin ruled lines. On a wide screen the facts stand in columns; on a phone they run under the name. -->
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

<div class="row" class:watched={item.watched} class:just-ticked={justTicked} data-testid={`list-row-${item.id}`}>
	<span class="poster">
		{#if item.poster}
			<img src={item.poster} alt="" loading="lazy" />
		{:else}
			<ArtPlaceholder name={item.name} shape="poster" />
		{/if}
	</span>
	<span class="name">{item.name}</span>
	<span class="meta">
		<span class="facts">
			<span>{line}</span>
			{#if progress !== null}
				<span class="bar"><ProgressBar value={progress} label={line} size="sm" /></span>
			{/if}
		</span>
		<span class="trail"><Trail {item} {word} {action} {onaction} variant="plain" /></span>
	</span>
	<span class="tickslot"><Tick {item} {kid} {busy} {ontick} /></span>
</div>

<style>
	.row {
		display: grid;
		grid-template-columns: 32px minmax(0, 3fr) minmax(0, 2fr) 160px auto;
		align-items: center;
		column-gap: var(--s-4);
		min-height: 60px;
		padding: var(--s-1) var(--s-2);
		border-block-end: var(--border-w) solid var(--line);
	}
	.row:hover {
		background: var(--surface-2);
	}
	.row.just-ticked {
		background: color-mix(in srgb, var(--mark-have) 12%, transparent);
	}
	.poster {
		position: relative;
		width: 32px;
		aspect-ratio: var(--poster-ratio);
		border-radius: calc(var(--r-sm) / 1.5);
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
	.name {
		font: var(--t-subhead);
		font-weight: 600;
		color: var(--text);
		overflow-wrap: anywhere;
	}
	.watched .name {
		color: var(--text-muted);
	}
	.meta {
		display: contents;
	}
	.facts {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		font: var(--t-footnote);
		color: var(--text-muted);
		font-variant-numeric: tabular-nums;
	}
	.bar {
		width: min(140px, 100%);
	}
	.trail {
		display: flex;
		justify-content: flex-end;
		text-align: end;
	}
	.tickslot {
		display: flex;
	}
	@media (max-width: 767px) {
		.row {
			grid-template-columns: 32px minmax(0, 1fr) auto;
			grid-template-areas:
				'poster name tick'
				'poster meta tick';
			column-gap: var(--s-3);
			padding-inline: 0;
		}
		.poster {
			grid-area: poster;
		}
		.name {
			grid-area: name;
			align-self: end;
		}
		.meta {
			grid-area: meta;
			align-self: start;
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			column-gap: var(--s-3);
		}
		.trail {
			justify-content: flex-start;
			text-align: start;
		}
		.tickslot {
			grid-area: tick;
		}
	}
</style>
