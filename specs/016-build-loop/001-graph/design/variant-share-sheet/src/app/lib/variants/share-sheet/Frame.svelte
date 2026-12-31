<!--
	The sheet drawn in the page flow, for the part page. It keeps the look of
	the real sheet: the surface, the modal corners, the shadow and the hairline,
	with a body area and a footer area like the real one.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children, foot }: { children?: Snippet; foot?: Snippet } = $props();
</script>

<div class="frame">
	{#if children}<div class="fbody">{@render children()}</div>{/if}
	{#if foot}<div class="ffoot">{@render foot()}</div>{/if}
</div>

<style>
	.frame {
		display: flex;
		flex-direction: column;
		width: 100%;
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-modal);
		background: var(--surface-1);
		box-shadow: var(--shadow-modal);
		overflow: hidden;
	}
	.fbody {
		display: flex;
		flex-direction: column;
		padding: var(--s-4) var(--s-5) var(--s-5);
		overflow: auto;
		overscroll-behavior: contain;
	}
	.ffoot {
		display: flex;
		flex-direction: column;
		/* The real sheet footer packs its buttons to the end; a full-width
		   button keeps its own width either way. */
		align-items: flex-end;
		padding: var(--s-3) var(--s-5) var(--s-4);
		border-top: var(--border-w) solid var(--line);
	}
</style>
