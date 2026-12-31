<script lang="ts">
	// The watched circle of a season card, shared by the variants that show
	// one. A full circle when all is watched, a partial ring when some is,
	// an empty ring when none is. tone="art" reads on a picture.
	import Icon from '#lib/ui/Icon.svelte';
	import { watchedLine } from './shared.ts';

	let {
		watched = 0,
		total = 0,
		tone = 'surface',
		pressable = false,
		ontick
	}: {
		watched?: number;
		total?: number;
		tone?: 'surface' | 'art';
		pressable?: boolean;
		ontick?: () => void;
	} = $props();

	const state = $derived(total > 0 && watched >= total ? 'full' : watched > 0 ? 'partial' : 'empty');
	const percent = $derived(total > 0 ? Math.round((watched / total) * 100) : 0);
	const word = $derived(watchedLine(watched, total));
</script>

{#if pressable}
	<button type="button" class="vsc-tickbtn" aria-label={word} onclick={() => ontick?.()}>
		<span class="vsc-tick vsc-{state} vsc-{tone}" aria-hidden="true" style="--p: {percent}">
			{#if state === 'full'}<Icon name="check" size={12} />{/if}
		</span>
	</button>
{:else}
	<span class="vsc-tick vsc-{state} vsc-{tone}" role="img" aria-label={word} style="--p: {percent}">
		{#if state === 'full'}<Icon name="check" size={12} />{/if}
	</span>
{/if}

<style>
	.vsc-tick { flex: none; display: inline-grid; place-items: center; width: var(--s-6); height: var(--s-6); border-radius: 50%; border: calc(var(--border-w) * 2) solid var(--line-strong); color: var(--text-on-red); }
	.vsc-tick.vsc-art { border-color: var(--on-art-soft); }
	.vsc-tick.vsc-full { background: var(--ok); border-color: var(--ok); }
	.vsc-tick.vsc-partial {
		border: none;
		background: conic-gradient(var(--ok) calc(var(--p) * 1%), var(--line-strong) 0);
		-webkit-mask: radial-gradient(circle, transparent 54%, black 55%);
		mask: radial-gradient(circle, transparent 54%, black 55%);
	}
	.vsc-tick.vsc-partial.vsc-art { background: conic-gradient(var(--ok) calc(var(--p) * 1%), var(--on-art-ring) 0); }
	.vsc-tickbtn { display: inline-grid; place-items: center; padding: var(--s-1); border: 0; border-radius: 50%; background: none; color: inherit; cursor: pointer; }
	.vsc-tickbtn:hover .vsc-tick { border-color: var(--ok); }
	.vsc-tickbtn:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	@media (max-width: 767px) {
		.vsc-tickbtn { width: var(--tap); height: var(--tap); padding: 0; }
	}
</style>
