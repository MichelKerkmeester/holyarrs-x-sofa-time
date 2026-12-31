<!-- The open full list drawn in the page flow, for the part page only: a frame
     that reads as the sheet without opening over the page. The real page never
     uses this; the forms open their own Sheet there. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, children, footer }: { title: string; children: Snippet; footer?: Snippet } = $props();
</script>

<div class="rd-drawn" role="group" aria-label={title}>
	<p class="rd-drawn-title">{title}</p>
	<div class="rd-drawn-body">{@render children()}</div>
	{#if footer}
		<div class="rd-drawn-foot">{@render footer()}</div>
	{/if}
</div>

<style>
	.rd-drawn {
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		box-shadow: var(--shadow-card);
		overflow: hidden;
	}
	.rd-drawn-title { margin: 0; padding: var(--s-4) var(--s-4) 0; font: var(--t-headline); font-weight: 600; }
	.rd-drawn-body { padding: var(--s-3) var(--s-4) var(--s-4); }
	.rd-drawn-foot { padding: var(--s-3) var(--s-4); border-block-start: var(--border-w) solid var(--line); display: flex; justify-content: center; }
</style>
