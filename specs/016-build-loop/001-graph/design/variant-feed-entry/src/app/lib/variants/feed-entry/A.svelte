<script lang="ts">
	import { to } from '#lib/core/paths.ts';
	import type { FeedEntryProps } from './types.ts';
	import Artwork from './Artwork.svelte';
	import Byline from './Byline.svelte';

	let item: FeedEntryProps = $props();
</script>

<article>
	<Byline {item} size={32} />
	<a href={to(`/title/${item.kind}/${item.tmdb_id}`)}>
		<div><Artwork src={item.poster_path} name={item.name} wide /></div>
		<span>{item.name}</span>
	</a>
</article>

<style>
	article { display: grid; min-inline-size: 0; }
	article:not(:last-child) { margin-block-end: var(--s-4); }
	a {
		display: grid;
		align-items: end;
		position: relative;
		isolation: isolate;
		border-radius: var(--r-card);
		overflow: hidden;
		aspect-ratio: var(--wide-ratio);
		inline-size: 100%;
		color: var(--on-art);
		font: var(--t-title2);
		letter-spacing: var(--t-title2-track);
		text-decoration: none;
	}
	div { position: absolute; inset: 0; z-index: -1; }
	span {
		padding: var(--s-12) var(--s-4) var(--s-4);
		background: linear-gradient(to top, var(--on-art-scrim), var(--on-art-scrim-mid) calc(100% - var(--s-12)), var(--on-art-scrim-none));
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	a:hover span { text-decoration: underline; }
	a:focus-visible { box-shadow: var(--focus-ring); }
</style>
