<script lang="ts">
	import Icon from '#lib/ui/Icon.svelte';
	import TickControl from './TickControl.svelte';
	import type { TickView, WatchedTickProps } from './types.ts';

	let props: WatchedTickProps = $props();
</script>

<TickControl {props}>
	{#snippet children(view: TickView, partial: boolean)}
		<span class="dial" class:on={view.on} class:art={!props.inrow}>
			{#if view.isSeason}
				{@const count = view.airedCount > 1 && view.airedCount <= 20 ? view.airedCount : 1}
				<svg viewBox="0 0 36 36" fill="none" stroke-width="3">
					<circle cx="18" cy="18" r="15" stroke="var(--edge)" />
					{#if partial || view.on}
						<circle cx="18" cy="18" r="15" stroke="var(--positive)" pathLength="1"
							stroke-dasharray={view.on ? '1 0' : view.fraction + ' 1'} />
					{/if}
					{#if count > 1}
						<circle cx="18" cy="18" r="15" stroke="var(--paper)" stroke-width="4"
							pathLength="100" stroke-dasharray={'2 ' + (100 / count - 2)} stroke-dashoffset="1" />
					{/if}
				</svg>
			{/if}
			<span class="core" class:season={view.isSeason}>
				{#if partial}
					<span class="dash"></span>
				{:else}
					<Icon name={view.on ? 'check' : 'plus'} size={18} stroke={2.5} />
				{/if}
			</span>
		</span>
	{/snippet}
</TickControl>

<style>
	.dial, .core {
		display: grid;
		place-items: center;
		border-radius: var(--r-pill);
	}
	.dial {
		position: relative;
		inline-size: calc(var(--s-8) + var(--s-1));
		block-size: calc(var(--s-8) + var(--s-1));
	}
	.art { background: var(--paper); }
	svg {
		position: absolute;
		inline-size: 100%;
		block-size: 100%;
		transform: rotate(-90deg);
	}
	.core {
		inline-size: calc(var(--s-6) + var(--s-1));
		block-size: calc(var(--s-6) + var(--s-1));
		border: var(--border-w) solid var(--ink);
	}
	.season {
		border: 0;
		inline-size: var(--s-6);
		block-size: var(--s-6);
	}
	.dash {
		inline-size: var(--s-3);
		block-size: calc(3 * var(--border-w));
		background: var(--positive);
		border-radius: var(--r-pill);
	}
	.on .core {
		color: var(--on-art);
		background: var(--ok-fill);
		border-color: transparent;
	}
</style>
