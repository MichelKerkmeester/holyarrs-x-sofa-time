<script lang="ts">
	import { to } from '#lib/core/paths.ts';
	import Facts from './Facts.svelte';
	import type { ListCardProps } from './types.ts';
	import './card.css';

	let { list, display, posters }: ListCardProps = $props();
	const src = $derived(display?.backdrop || display?.poster || posters?.find(Boolean));
</script>

<a class="list-choice panorama" href={to(`/lists/${list.id}`)}>
	{#if src}<img {src} alt="" loading="lazy" decoding="async" />{/if}
	<div class="caption"><Facts {list} layout="banner" /></div>
</a>

<style>
	a.panorama {
		position: relative;
		isolation: isolate;
		overflow: hidden;
		align-items: flex-end;
		padding: 0;
		min-block-size: calc(3 * var(--tap));
		border: 0;
		background: var(--on-art-ink);
	}
	.panorama img { position: absolute; inset: 0; z-index: -1; object-position: center 35%; }
	.caption {
		flex: 1;
		min-inline-size: 0;
		padding: var(--s-10) var(--s-4) var(--s-4);
		background: linear-gradient(to bottom, var(--on-art-scrim-none),
			var(--on-art-scrim-mid) var(--s-8), var(--on-art-scrim));
	}
</style>
