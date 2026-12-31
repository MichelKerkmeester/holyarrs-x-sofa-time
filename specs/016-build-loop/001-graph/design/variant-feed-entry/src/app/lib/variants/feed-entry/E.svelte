<script lang="ts">
	import { placeholderHue } from '#lib/core/art-placeholder.ts';
	import { personName } from './types.ts';
	import { to } from '#lib/core/paths.ts';
	import type { FeedEntryProps } from './types.ts';
	import Artwork from './Artwork.svelte';
	import Byline from './Byline.svelte';

	let item: FeedEntryProps = $props();
</script>

<article style:--viewer-hue={placeholderHue(personName(item.person))}>
	<Byline {item} size={28} />
	<a href={to(`/title/${item.kind}/${item.tmdb_id}`)}>
		<div class="cover"><Artwork src={item.poster_path} name={item.name} /></div>
		<span>{item.name}</span>
	</a>
</article>

<style>
	article {
		--cover: min(30cqi, calc(2 * var(--s-16)));
		--person-font: var(--t-subhead);
		--activity: color-mix(in srgb, var(--text) 86%, transparent);
		position: relative;
		--tint: hsl(from var(--info) var(--viewer-hue) s l);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
		min-block-size: calc(var(--cover) * 1.5 + var(--s-8));
		padding: var(--s-4);
		padding-inline-start: calc(var(--cover) + var(--s-8));
		border-radius: var(--r-panel);
		background: var(--surface-1);
		background-image: radial-gradient(ellipse at var(--origin, 18%) 50%,
			color-mix(in srgb, var(--tint) 36%, transparent),
			color-mix(in srgb, var(--tint) 12%, transparent) 80%);
		box-shadow: 0 0 0 1px var(--line);
	}
	article:dir(rtl) { --origin: 82%; }
	a {
		display: flex;
		align-items: start;
		min-block-size: var(--tap);
		padding-block-start: var(--s-1);
		color: var(--text);
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
		text-decoration: none;
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	.cover {
		position: absolute;
		inset-inline-start: var(--s-4);
		inset-block: 0;
		margin-block: auto;
		block-size: fit-content;
		inline-size: var(--cover);
		border-radius: var(--r-sm);
		box-shadow: var(--shadow-lift);
	}
	a:hover span { text-decoration: underline; }
	a:focus-visible { box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
	@media (min-width: 768px) {
		article { --person-font: var(--t-callout); }
		a { font: var(--t-title2); letter-spacing: var(--t-title2-track); }
	}
</style>
