<!-- One titled section of the Lists page. On phone it folds with a chevron; on desktop it always draws. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import IconButton from '#lib/ui/IconButton.svelte';

	let {
		title,
		count = '',
		foldable = false,
		open = $bindable(true),
		children
	}: {
		title: string;
		count?: string;
		/** Phone only: the header carries a chevron that folds the section. */
		foldable?: boolean;
		open?: boolean;
		children: Snippet;
	} = $props();
</script>

<section class="list-sec">
	<header>
		<h2>{title}</h2>
		{#if count}<span class="count">{count}</span>{/if}
		{#if foldable}
			<span class="fold">
				<IconButton icon={open ? 'chevronUp' : 'chevronDown'} label={title} size="lg" variant="tinted" tooltip={false} aria-expanded={open} onclick={() => (open = !open)} />
			</span>
		{/if}
	</header>
	{#if open || !foldable}
		<div class="body">{@render children()}</div>
	{/if}
</section>

<style>
	.list-sec { min-width: 0; }
	header { display: flex; align-items: center; gap: 12px; min-height: 44px; margin-bottom: 4px; }
	h2 { font: var(--t-title2); letter-spacing: var(--t-title2-track); }
	.count { color: var(--text-muted); font: var(--t-callout); }
	.fold { margin-inline-start: auto; display: inline-flex; }
	.body { min-width: 0; }
</style>
