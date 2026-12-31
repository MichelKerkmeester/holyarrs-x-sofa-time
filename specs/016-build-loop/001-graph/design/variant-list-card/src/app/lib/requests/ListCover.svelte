<!-- The cover of a list: the backdrop of its cover title, or a plain block when it has none. -->
<script lang="ts">
	import type { ListDisplayItem } from './personal-lists.ts';

	let {
		display,
		shape = 'wide'
	}: {
		/** The resolved cover title, when the page has read it. */
		display?: ListDisplayItem;
		shape?: 'wide' | 'square';
	} = $props();

	const src = $derived(display?.backdrop || display?.poster || '');
</script>

<span class="cover {shape}" class:empty={!src} aria-hidden="true">
	{#if src}<img {src} alt="" loading="lazy" decoding="async" />{/if}
</span>

<style>
	.cover { position: relative; display: block; overflow: hidden; border-radius: var(--r-card); background: var(--surface-2); box-shadow: var(--shadow-card); }
	.wide { aspect-ratio: var(--wide-ratio); }
	.square { aspect-ratio: 1; }
	img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
</style>
