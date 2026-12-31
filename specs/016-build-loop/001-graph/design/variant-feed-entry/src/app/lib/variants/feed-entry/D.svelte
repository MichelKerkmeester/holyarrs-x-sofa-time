<script lang="ts">
	import { to } from '#lib/core/paths.ts';
	import type { FeedEntryProps } from './types.ts';
	import Artwork from './Artwork.svelte';
	import Byline from './Byline.svelte';

	let item: FeedEntryProps = $props();
</script>

<article>
	<a href={to(`/title/${item.kind}/${item.tmdb_id}`)}>
		<Artwork src={item.poster_path} name={item.name} />
		<span>{item.name}</span>
	</a>
	<Byline {item} size={20} stacked />
</article>

<style>
	article {
		--art-radius: var(--r-btn);
		--person-font: var(--t-subhead);
		--person-gap: var(--s-1);
		gap: var(--s-1);
		display: flex;
		flex-direction: column;
		min-inline-size: 0;
		max-inline-size: calc(4 * var(--s-16));
	}
	a {
		display: grid;
		gap: var(--s-2);
		color: var(--text);
		font: var(--t-headline);
		text-decoration: none;
		overflow-wrap: anywhere;
		border-radius: var(--art-radius);
	}
	a:hover span { text-decoration: underline; }
	a:focus-visible { box-shadow: var(--focus-ring); }
</style>
