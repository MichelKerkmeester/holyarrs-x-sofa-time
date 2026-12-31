<script lang="ts">
	// The wide picture of a list: the backdrop of its cover title, or a plain placeholder.
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';

	let { backdrop, name }: { backdrop?: string | null; name: string } = $props();
</script>

<span class="cover">
	{#if backdrop}
		<img src={backdrop} alt="" loading="lazy" />
	{:else}
		<ArtPlaceholder {name} shape="wide" />
	{/if}
</span>

<style>
	.cover {
		position: relative;
		display: block;
		width: 100%;
		aspect-ratio: var(--wide-ratio);
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-3);
	}
	.cover img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
</style>
