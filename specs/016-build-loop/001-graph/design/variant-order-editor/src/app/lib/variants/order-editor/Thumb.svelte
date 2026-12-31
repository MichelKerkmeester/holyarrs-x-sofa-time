<!-- The poster of a title, with the generated placeholder when the art is
     missing. The demo art is served over plain http, which the Poster part
     refuses, so the row forms draw the picture themselves over ArtPlaceholder,
     as the present list rows do. -->
<script lang="ts">
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';

	let { src, name }: { src?: string; name: string } = $props();
</script>

<span class="thumb">
	{#if src}
		<img {src} alt="" loading="lazy" />
	{:else}
		<ArtPlaceholder {name} shape="poster" />
	{/if}
</span>

<style>
	.thumb {
		position: relative;
		display: block;
		width: 100%;
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-3);
	}
	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
</style>
