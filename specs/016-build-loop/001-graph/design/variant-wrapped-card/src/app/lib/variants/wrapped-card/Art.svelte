<script lang="ts">
	// The card art, shared by the five forms. It fills the positioned box the form
	// puts it in. The form draws the plain ground behind it, so a missing or failed
	// picture leaves that ground, like a card without art.
	import { sized } from '#lib/core/tmdb-image.ts';

	let { src }: { src: string } = $props();
	let broken = $state(false);
</script>

{#if src && !broken}
	<img src={sized(src, 'backdrop')} alt="" onerror={() => (broken = true)} />
{/if}

<style>
	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
</style>
