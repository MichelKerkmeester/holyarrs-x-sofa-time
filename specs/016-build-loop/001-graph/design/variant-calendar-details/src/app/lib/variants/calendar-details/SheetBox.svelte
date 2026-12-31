<script lang="ts">
	// A plain box that draws the sheet where a modal would stand over the page, so
	// the part page can show the details inline. It keeps the look of the app's
	// Sheet: the same width, corners, shadow, title row and body padding.
	import Icon from '#lib/ui/Icon.svelte';
	import type { Snippet } from 'svelte';

	let { title, hideTitle = false, size = 'md', children, footer }: { title: string; hideTitle?: boolean; size?: 'md' | 'lg'; children: Snippet; footer?: Snippet } = $props();
</script>

<div class="sheetbox {size}" role="group" aria-label={title}>
	{#if !hideTitle}
		<header>
			<h2>{title}</h2>
			<span class="x" aria-hidden="true"><Icon name="x" size={16} /></span>
		</header>
	{/if}
	<div class="body">{@render children()}</div>
	{#if footer}<footer>{@render footer()}</footer>{/if}
</div>

<style>
	.sheetbox { width: min(560px, 100%); border-radius: var(--r-modal); background: var(--surface-1); color: var(--text); box-shadow: var(--shadow-modal); outline: var(--border-w) solid var(--line); overflow: hidden; }
	.sheetbox.lg { width: min(820px, 100%); }
	header { display: flex; align-items: flex-start; gap: var(--s-3); padding: var(--s-4) var(--s-4) var(--s-2) var(--s-5); }
	h2 { flex: 1; min-width: 0; margin: 0; padding-top: var(--s-1); font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.x { flex: none; display: inline-flex; align-items: center; justify-content: center; width: var(--s-8); height: var(--s-8); border-radius: var(--r-btn); background: var(--surface-2); color: var(--text-muted); }
	.body { padding: var(--s-2) var(--s-5) var(--s-5); }
	footer { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: var(--s-2); padding: var(--s-3) var(--s-5) var(--s-4); border-top: var(--border-w) solid var(--line); }
</style>
