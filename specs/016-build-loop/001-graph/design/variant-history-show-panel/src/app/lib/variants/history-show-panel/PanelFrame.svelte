<!--
	The frame every panel variant draws in: the same width, sticky place and
	card edge the present panel has, so any variant sits in the page the same
	way. Flush drops the padding for a variant that bleeds its art to the edge.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { flush = false, children }: { flush?: boolean; children: Snippet } = $props();
</script>

<aside class="hsp-panel" class:hsp-flush={flush} data-testid="history-panel">
	{@render children()}
</aside>

<style>
	.hsp-panel {
		flex: none;
		inline-size: 360px;
		max-inline-size: 100%;
		align-self: start;
		position: sticky;
		top: var(--s-5);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	.hsp-panel.hsp-flush {
		padding: 0;
		gap: 0;
		overflow: hidden;
	}
</style>
