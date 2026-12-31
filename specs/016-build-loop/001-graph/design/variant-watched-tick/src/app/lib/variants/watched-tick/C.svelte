<script lang="ts">
	import Icon from '#lib/ui/Icon.svelte';
	import TickControl from './TickControl.svelte';
	import type { TickView, WatchedTickProps } from './types.ts';

	let props: WatchedTickProps = $props();
</script>

<TickControl {props}>
	{#snippet children(view: TickView, partial: boolean)}
		<span class="label" class:on={view.on} class:partial class:art={!props.inrow}>
			{#if view.on}<Icon name="check" size={16} stroke={2.5} />{/if}
			{partial ? view.partlyWord : view.on ? view.watchedWord : view.markWord}
		</span>
	{/snippet}
</TickControl>

<style>
	.label {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--s-1);
		font: var(--t-footnote);
		font-weight: 600;
		text-align: center;
		text-wrap: balance;
		overflow-wrap: anywhere;
		inline-size: calc(var(--tap) * 2 + var(--s-5));
		min-block-size: var(--s-8);
		padding: var(--s-1) var(--s-2);
		background: var(--paper);
		color: var(--text);
		border: var(--border-w) solid var(--edge);
		border-radius: var(--r-pill);
	}
	.art { color: var(--on-art); }
	.on, .partial {
		background: var(--wash);
		color: var(--positive);
		border-color: transparent;
	}
	.partial {
		border-color: var(--positive);
		border-style: dashed;
	}
</style>
