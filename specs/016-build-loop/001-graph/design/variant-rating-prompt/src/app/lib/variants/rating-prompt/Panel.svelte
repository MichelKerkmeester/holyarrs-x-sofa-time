<script lang="ts">
	// The stand-in for a sheet or window on the part page: the same surface,
	// edge and corner the real overlay uses, drawn in the flow of the page so
	// a picture shows the form and never covers the page behind it.
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div class="panel">{@render children()}</div>

<style>
	.panel {
		background: var(--surface-1);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-modal);
		box-shadow: var(--shadow-panel);
		padding: var(--s-4) var(--s-5);
		color: var(--text);
		min-width: 0;
	}
</style>
