<script lang="ts">
	// The present season card itself, driven with the same props the variants
	// take, so the part page can show it beside them. The wrapper only fills
	// the handlers the present card asks for and wraps the body so it sits
	// below the head row.
	import SeasonCard from '#lib/shows/SeasonCard.svelte';
	import type { SeasonCardProps } from './types.ts';

	let { children, open = false, oncheck, onsave, ...rest }: SeasonCardProps = $props();

	const noop = () => {};
</script>

<SeasonCard {...rest} {open} oncheck={oncheck ?? noop} onsave={onsave ?? noop}>
	{#if open && children}
		<div class="vsc-nowbody">{@render children()}</div>
	{/if}
</SeasonCard>

<style>
	.vsc-nowbody { flex: 1 1 100%; min-width: 0; padding: var(--s-2) 0 var(--s-1); }
</style>
