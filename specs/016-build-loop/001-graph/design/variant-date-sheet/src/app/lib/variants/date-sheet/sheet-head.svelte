<!--
	The head every form of the date sheet shares: the poster when there is one,
	the question, the name and its line, and the close button. In a real sheet
	the question stays hidden from assistive tech because the sheet's own title
	carries it; drawn inline it is the heading of the drawing. The poster is a
	plain image like the present sheet draws it: the shared Poster part refuses
	the plain http art addresses the demo server gives, so it would show only
	its placeholder here.
-->
<script lang="ts">
	import { sized } from '#lib/core/tmdb-image.ts';
	import IconButton from '#lib/ui/IconButton.svelte';

	let {
		poster,
		title,
		sub,
		onclose,
		closeLabel,
		heading = 'h3',
		hidden = false
	}: {
		poster?: string | null;
		title: string;
		sub: string;
		onclose: () => void;
		closeLabel: string;
		heading?: 'h2' | 'h3';
		hidden?: boolean;
	} = $props();
</script>

<div class="head">
	{#if poster}
		<span class="art"><img src={sized(poster, 'poster', 88)} alt="" onerror={(e) => (e.currentTarget.style.display = 'none')} /></span>
	{/if}
	<div class="titles">
		{#if heading === 'h2'}
			<h2>{title}</h2>
		{:else}
			<h3 aria-hidden={hidden ? 'true' : undefined}>{title}</h3>
		{/if}
		<p>{sub}</p>
	</div>
	<IconButton icon="x" label={closeLabel} variant="tinted" size="sm" tooltip={false} onclick={onclose} />
</div>

<style>
	.head {
		display: flex;
		align-items: center;
		gap: var(--s-3);
	}
	.art {
		flex: none;
		width: var(--tap);
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-2);
	}
	.art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.titles {
		flex: 1;
		min-width: 0;
	}
	.titles h2,
	.titles h3 {
		margin: 0;
		padding: 0;
		color: var(--text);
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.titles p {
		margin: var(--s-1) 0 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
</style>
