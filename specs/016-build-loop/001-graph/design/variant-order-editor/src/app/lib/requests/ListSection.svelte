<script lang="ts">
	// A section heading with its count. On a phone the heading folds its rows away.
	import type { Snippet } from 'svelte';
	import Icon from '#lib/ui/Icon.svelte';

	let {
		title,
		count,
		folded = $bindable(false),
		children
	}: { title: string; count: string; folded?: boolean; children: Snippet } = $props();
</script>

<section class="section">
	<button class="head" type="button" onclick={() => (folded = !folded)} aria-expanded={!folded}>
		<h2>{title}</h2>
		<span class="count">{count}</span>
		<span class="chev" aria-hidden="true"><Icon name={folded ? 'chevronDown' : 'chevronUp'} size={16} /></span>
	</button>
	{#if !folded}
		<div class="body">{@render children()}</div>
	{/if}
</section>

<style>
	.section {
		margin-top: var(--s-5);
	}
	.head {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		width: 100%;
		padding: 0;
		border: 0;
		background: none;
		color: var(--text);
		text-align: start;
		cursor: default;
	}
	h2 {
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.count {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.chev {
		display: none;
		color: var(--text-muted);
	}
	.body {
		margin-top: var(--s-3);
	}
	@media (max-width: 767px) {
		.head {
			min-height: var(--tap);
			cursor: pointer;
		}
		.chev {
			display: grid;
			place-items: center;
			margin-inline-start: auto;
			width: var(--tap);
			height: var(--tap);
		}
	}
</style>
