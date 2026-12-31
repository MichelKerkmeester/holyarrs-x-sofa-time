<!--
	The poster of an entry, or the generated placeholder when the poster is
	missing or fails to load. The caller sizes the box around it and positions
	it, so the placeholder fills the same box as the picture.
-->
<script lang="ts">
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';

	let { src, name }: { src: string; name: string } = $props();

	let broken = $state(false);
</script>

{#if src && !broken}
	<img {src} alt="" loading="lazy" onerror={() => (broken = true)} />
{:else}
	<ArtPlaceholder {name} shape="poster" />
{/if}

<style>
	img {
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
		display: block;
	}
</style>
