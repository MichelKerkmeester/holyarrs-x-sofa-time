<!--
	The message drawn in the page flow, for the part page. It keeps the look of
	the real sheet: the surface, the modal corners, the shadow and the hairline,
	with a head area, a body area and a footer area like the real one. Forms
	with their own surface (the bar, the stage) draw their own wrapper instead.
	The class names carry a bm- prefix so the app's global utility classes
	(.card, .row, .bar) never leak into the drawn message.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { head, children, foot, class: cls = '' }: { head?: Snippet; children?: Snippet; foot?: Snippet; class?: string } = $props();
</script>

<div class="bm-card {cls}">
	{#if head}<div class="bm-chead">{@render head()}</div>{/if}
	{#if children}<div class="bm-cbody">{@render children()}</div>{/if}
	{#if foot}<div class="bm-cfoot">{@render foot()}</div>{/if}
</div>

<style>
	.bm-card {
		display: flex;
		flex-direction: column;
		width: 100%;
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-modal);
		background: var(--surface-1);
		box-shadow: var(--shadow-modal);
		overflow: hidden;
	}
	.bm-chead {
		padding: var(--s-4) var(--s-5) 0;
	}
	.bm-cbody {
		padding: var(--s-2) var(--s-5) var(--s-5);
	}
	.bm-cfoot {
		display: flex;
		justify-content: flex-end;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--s-2);
		padding: var(--s-3) var(--s-5) var(--s-4);
		border-top: var(--border-w) solid var(--line);
	}
</style>
