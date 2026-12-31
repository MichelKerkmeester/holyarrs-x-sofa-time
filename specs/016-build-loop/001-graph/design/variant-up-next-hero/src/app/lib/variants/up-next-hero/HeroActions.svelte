<script lang="ts">
	import DropMenu from '#lib/mediafiles/DropMenu.svelte';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import type { heroFacts } from './hero-facts.ts';
	import type { UpNextHeroVariantProps } from './types.ts';

	let {
		show, actions, more, pending = false, ontick, ondrop, dropping = false,
		f, cinema = false
	}: UpNextHeroVariantProps & { f: ReturnType<typeof heroFacts>; cinema?: boolean } = $props();
</script>

<div class="actions" class:cinema>
	{#if actions}{@render actions(show)}{/if}
	{#if ontick}
		<PlayTick
			kind="show"
			target={f.target}
			season={f.raw.season}
			episode={f.raw.episode}
			displaySeason={show.next.season}
			displayEpisode={show.next.episode}
			name={show.name}
			pressed={false}
			{pending}
			ontick={(episodes) => ontick(show, episodes)}
		/>
	{/if}
	{#if more}{@render more(show)}{/if}
	{#if ondrop}
		<DropMenu name={show.name} busy={dropping} ondrop={() => ondrop(show)} />
	{/if}
</div>

<style>
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--s-2);
		width: 100%;
		margin-block-start: var(--s-2);
	}
	.cinema { justify-content: center; }
	/* Glass actions over the art. */
	.cinema :global(.ui-ibtn) { background: var(--on-art-fill); color: var(--on-art); box-shadow: inset 0 0 0 var(--border-w) var(--on-art-ring); }
	.cinema :global(.ui-ibtn:hover) { background: var(--on-art-fill-hover); }
	.cinema :global(.tick) { background: var(--on-art-fill); border-color: var(--on-art-ring); color: var(--on-art); }
	.cinema :global(.tick:hover) { background: var(--on-art-fill-hover); border-color: var(--on-art); color: var(--on-art); }

	@media (max-width: 767px) {
		.actions { justify-content: center; }
		.actions :global(.ui-btn.primary) { flex: 1 0 100%; }
		.actions :global(.ui-btn.secondary) { flex: 1 1 auto; }
		.actions :global(:is(.ui-btn, .tick, .ui-ibtn, .ui-act)) {
			min-block-size: var(--tap);
			min-inline-size: var(--tap);
		}
	}
</style>
