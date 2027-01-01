<script lang="ts">
	// Page title with optional subtitle and actions, which scrolls away with the page.
	import type { Snippet } from 'svelte';
	import Icon from './Icon.svelte';
	import { embedded } from './embedded.ts';

	let {
		title,
		subtitle,
		actions,
		size = 'large'
	}: { title: string; subtitle?: string; back?: { href: string; label: string }; actions?: Snippet; size?: 'large' | 'title1' } = $props();

	const inner = embedded();
</script>

{#if inner}
<div class="ui-inner-head">
	<h2>{title}</h2>
	{#if actions}<div class="actions">{@render actions()}</div>{/if}
</div>
{:else}
<header class="ui-head {size}">
	<div class="row">
		<div class="titles">
			<h1>{title}</h1>
			{#if subtitle}<p>{subtitle}</p>{/if}
		</div>
		{#if actions}<div class="actions">{@render actions()}</div>{/if}
	</div>
</header>
{/if}

<style>
	.ui-inner-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; margin: 36px 0 14px; }
	.ui-inner-head h2 { font: var(--t-title3, 600 20px/1.3 var(--font-ui)); }
	.ui-head { margin-bottom: 24px; }
	.row { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 12px 16px; }
	.titles { min-width: 0; }
	/* Particle themes: a soft halo of the page colour keeps the drawing from running through the page title. */
	:global(:root[data-particles]:not([data-particles-off], [data-particles-idle], [data-motion='reduce'])) .titles { text-shadow: 0 0 6px var(--bg), 0 0 12px var(--bg), 0 0 18px var(--bg); }
	/* Main page title: 30px/700 on every page (Settings pages set their own 20px/600). */
	h1 { font: var(--t-large-title); font-size: 30px; letter-spacing: var(--t-large-title-track); text-wrap: balance; }
	.title1 h1 { font: var(--t-title1); letter-spacing: var(--t-title1-track); }
	p { margin-top: 4px; color: var(--text-muted); font: var(--t-body); max-width: 62ch; }
	.actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
</style>
