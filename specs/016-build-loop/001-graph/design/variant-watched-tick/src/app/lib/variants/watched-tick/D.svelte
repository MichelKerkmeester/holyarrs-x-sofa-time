<script lang="ts">
	import Icon from '#lib/ui/Icon.svelte';
	import TickControl from './TickControl.svelte';
	import type { TickView, WatchedTickProps } from './types.ts';

	let props: WatchedTickProps = $props();
</script>

<TickControl {props}>
	{#snippet children(view: TickView, partial: boolean)}
		<span class="rail" class:on={view.on} class:partial style:--position={partial ? view.fraction : Number(view.on)}>
			<span class="track"></span>
			<span class="knob">
				{#if !partial}<Icon name={view.on ? 'check' : 'plus'} size={16} stroke={2.5} />{/if}
			</span>
		</span>
	{/snippet}
</TickControl>

<style>
	.rail {
		--progress: calc(100% * var(--position));
		display: grid;
		align-items: center;
		position: relative;
		inline-size: var(--s-12);
		block-size: var(--s-6);
		background: var(--paper);
		border-radius: var(--r-pill);
	}
	.track {
		margin-inline: var(--s-2);
		block-size: var(--s-1);
		border-radius: inherit;
		background: var(--edge);
	}
	.track::before {
		content: '';
		display: block;
		inline-size: var(--progress);
		block-size: 100%;
		background: var(--positive);
		border-radius: inherit;
	}
	.knob {
		position: absolute;
		inset-inline-start: calc((100% - var(--s-6)) * var(--position, 0));
		display: grid;
		place-items: center;
		inline-size: var(--s-6);
		block-size: var(--s-6);
		border-radius: inherit;
		background: var(--paper);
		box-shadow: inset 0 0 0 var(--border-w) var(--ink);
		transition: inset-inline-start var(--dur) var(--ease-out);
	}
	.on .knob, .partial .knob {
		background: var(--ok-fill);
		color: var(--on-art);
		box-shadow: none;
	}
	.partial .knob {
		inline-size: var(--s-3);
		block-size: var(--s-3);
		inset-inline-start: calc(var(--s-2) + (100% - 2 * var(--s-2)) * var(--position) - var(--s-3) / 2);
		background: var(--positive);
		box-shadow: 0 0 0 calc(2 * var(--border-w)) var(--paper);
	}
	@media (prefers-reduced-motion: reduce) {
		.knob { transition: none; }
	}
</style>
