<script lang="ts">
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import Poster from '#lib/ui/Poster.svelte';

	let { src, name, wide = false }: { src: string; name: string; wide?: boolean } = $props();
	const still = $derived(wide ? src.replace(/([-_])p\.jpg$/, '$1b.jpg') : src);
	let failed = $state('');
	const image = $derived(failed === still ? src : still);
</script>

<span class:wide aria-hidden="true">
	{#if !src || failed === src}
		<ArtPlaceholder {name} shape={wide ? 'wide' : 'poster'} />
	{:else if !wide && !src.startsWith('http:')}
		<Poster {src} {name} />
	{:else}
		<!-- The mock image service uses plain HTTP, which Poster excludes. -->
		<img src={image} alt="" loading="lazy" decoding="async" onerror={() => (failed = image)} />
	{/if}
</span>

<style>
	span {
		display: block;
		position: relative;
		inline-size: 100%;
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--art-radius, var(--r-sm));
		background: var(--surface-2);
		overflow: hidden;
	}
	.wide { aspect-ratio: var(--wide-ratio); block-size: 100%; }
	img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
</style>
