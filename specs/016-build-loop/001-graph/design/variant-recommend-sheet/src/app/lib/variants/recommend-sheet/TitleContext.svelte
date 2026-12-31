<!--
	The title context of the sheet: the poster and the line that says who the
	people are. Shared by the forms that keep the title small at the top, so
	the title stays recognisable without taking over the sheet.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';

	let { poster, size = 40 }: { poster: string | null; /** Poster width in px; the height follows the poster ratio. */ size?: number } = $props();
</script>

<div class="ctx">
	{#if poster}<img class="poster" src={poster} alt="" style="width: {size}px; height: {Math.round((size * 3) / 2)}px" />{/if}
	<p>{t('profiles.recommend.toWho')}</p>
</div>

<style>
	.ctx {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		margin-bottom: var(--s-4);
	}
	.poster {
		flex: none;
		object-fit: cover;
		border-radius: var(--r-sm);
	}
	p {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
</style>
