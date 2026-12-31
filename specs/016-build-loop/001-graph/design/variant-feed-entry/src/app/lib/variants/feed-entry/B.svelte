<script lang="ts">
	import { to } from '#lib/core/paths.ts';
	import type { FeedEntryProps } from './types.ts';
	import Artwork from './Artwork.svelte';
	import Byline from './Byline.svelte';

	let item: FeedEntryProps = $props();
</script>

<article>
	<a href={to(`/title/${item.kind}/${item.tmdb_id}`)}>
		<div><Artwork src={item.poster_path} name={item.name} /></div>
		<span>{item.name}</span>
	</a>
	<Byline {item} size={24} />
</article>

<style>
	article {
		--person-font: var(--t-subhead);
		--cover: calc(var(--s-12) + var(--s-3));
		position: relative;
		display: grid;
		align-content: center;
		padding-inline-start: calc(var(--cover) + var(--s-3));
		min-block-size: calc(2 * var(--s-12) + var(--s-2));
	}
	:global(article) + article { border-block-start: 1px solid var(--line); }
	a {
		display: flex;
		align-items: end;
		padding-block-end: var(--s-1);
		min-block-size: var(--tap);
		font: var(--t-headline);
		color: var(--text);
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	div {
		position: absolute;
		inset-inline-start: 0;
		inset-block: 0;
		margin-block: auto;
		inline-size: var(--cover);
		block-size: fit-content;
	}
	a:hover span { text-decoration: underline; }
	a:focus-visible, a:focus-visible div { box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
</style>
