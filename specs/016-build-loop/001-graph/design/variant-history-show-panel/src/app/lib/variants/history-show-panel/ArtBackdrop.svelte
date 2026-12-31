<!--
	The full-bleed art block two variants share: the backdrop behind, a bottom
	scrim and the overlay content over it. Without a backdrop the block keeps
	its surface fill and the overlay reads in the plain text colours, so no
	empty picture frame is left behind.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { backdrop, min = '180px', children }: { backdrop: string | null; min?: string; children: Snippet } = $props();
</script>

<div class="hsp-art" class:hsp-noart={!backdrop} style:min-block-size={min}>
	{#if backdrop}<img class="hsp-back" src={backdrop} alt="" />{/if}
	<div class="hsp-over">
		{@render children()}
	</div>
</div>

<style>
	.hsp-art {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		background: var(--surface-2);
	}
	.hsp-back {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.hsp-over {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		padding: var(--s-4);
		background: linear-gradient(to top, var(--on-art-scrim), var(--on-art-scrim-none));
		color: var(--on-art);
	}
	.hsp-noart .hsp-over {
		background: none;
		color: var(--text);
	}
</style>
