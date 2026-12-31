<script lang="ts">
	import Icon from '#lib/ui/Icon.svelte';
	import TickControl from './TickControl.svelte';
	import type { TickView, WatchedTickProps } from './types.ts';

	let props: WatchedTickProps = $props();
</script>

<TickControl {props}>
	{#snippet children(view: TickView, partial: boolean)}
		<span class="eye" class:on={view.on} class:partial class:art={!props.inrow}>
			<Icon name="eye" size={24} stroke={2} />
			{#if view.on || partial}
				<span class="badge">
					<Icon name={partial ? 'clock' : 'check'} size={14} stroke={partial ? 2 : 3} />
				</span>
			{/if}
		</span>
	{/snippet}
</TickControl>

<style>
	.eye {
		position: relative;
		display: grid;
		place-items: center;
		inline-size: var(--s-8);
		block-size: var(--s-8);
		border-radius: var(--r-pill);
	}
	.art { background: var(--paper); }
	.on, .partial { color: var(--positive); }
	.badge {
		display: grid;
		place-items: center;
		position: absolute;
		inset-block-end: calc(-1 * var(--border-w));
		inset-inline-end: calc(-1 * var(--border-w));
		inline-size: var(--s-4);
		block-size: var(--s-4);
		border-radius: var(--r-pill);
		box-shadow: 0 0 0 var(--border-w) var(--paper);
		background: var(--ok-fill);
		color: var(--on-art);
	}
	.partial .badge {
		color: var(--positive);
		background: var(--paper);
	}
</style>
