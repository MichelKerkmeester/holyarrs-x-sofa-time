<script lang="ts">
	import { to } from '#lib/core/paths.ts';
	import type { FeedEntryProps } from './types.ts';
	import Artwork from './Artwork.svelte';
	import Byline from './Byline.svelte';

	let item: FeedEntryProps = $props();
</script>

<article>
	<Byline {item} size={40} />
	<a href={to(`/title/${item.kind}/${item.tmdb_id}`)}>
		<Artwork src={item.poster_path} name={item.name} />
		<span>{item.name}</span>
	</a>
</article>

<style>
	article {
		--person-gap: var(--s-3);
		position: relative;
		display: grid;
		gap: var(--s-2);
		padding-block-end: var(--s-2);
	}
	article:not(:last-child)::after {
		content: '';
		position: absolute;
		inset-inline-start: var(--s-5);
		inset-block: var(--s-12) 0;
		border-inline-start: 2px solid var(--line);
	}
	a {
		margin-inline-start: calc(var(--s-10) + var(--s-3));
		display: grid;
		grid-template-columns: var(--s-12) minmax(0, 1fr);
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-2);
		padding-inline-end: var(--s-4);
		background: var(--surface-2);
		border-radius: var(--r-card);
		color: var(--text);
		font: var(--t-headline);
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	a:hover { background: var(--surface-3); }
	a:focus-visible { box-shadow: var(--focus-ring); }
</style>
