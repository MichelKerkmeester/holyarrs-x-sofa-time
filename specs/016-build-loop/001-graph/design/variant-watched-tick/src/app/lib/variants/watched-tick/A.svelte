<script lang="ts">
	import Icon from '#lib/ui/Icon.svelte';
	import TickControl from './TickControl.svelte';
	import type { TickView, WatchedTickProps } from './types.ts';

	let props: WatchedTickProps = $props();
</script>

<TickControl {props}>
	{#snippet children(view: TickView, partial: boolean)}
		<span class="box" class:on={view.on} class:partial>
			{#if view.on}<Icon name="check" size={18} stroke={3} />{/if}
		</span>
	{/snippet}
</TickControl>

<style>
	.box {
		display: grid;
		place-items: center;
		inline-size: var(--s-6);
		block-size: var(--s-6);
		border-radius: var(--r-sm);
		background: var(--paper);
		box-shadow: inset 0 0 0 calc(1.5 * var(--border-w)) var(--ink);
	}
	.box.on {
		background: var(--ok-fill);
		color: var(--on-art);
		box-shadow: none;
	}
	.box.partial {
		background: var(--wash);
		box-shadow: inset 0 0 0 calc(1.5 * var(--border-w)) var(--positive);
	}
	.partial::after {
		content: '';
		inline-size: var(--s-3);
		block-size: calc(3 * var(--border-w));
		background: var(--positive);
		border-radius: var(--r-pill);
	}
</style>
