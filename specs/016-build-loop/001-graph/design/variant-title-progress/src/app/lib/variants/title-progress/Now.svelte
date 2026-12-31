<script lang="ts">
	// The present form of the panel, drawn from the shared props so the part
	// page can show it beside the five variants with the same data. It reuses
	// the real watched and server parts, composed as the present panel composes
	// them: one translucent card, two stacked lines with bars, a divider between.
	import TitleWatchedProgress from '#lib/mediafiles/TitleWatchedProgress.svelte';
	import TitleServerProgress from '#lib/discover/TitleServerProgress.svelte';
	import type { TitleProgressProps } from './types.ts';

	let { watched, loading, server }: TitleProgressProps = $props();

	const watchedShow = $derived(!!watched);
	const serverShow = $derived(!!server);
	const card = $derived(watchedShow || serverShow || loading);
	// The real server part asks for the percentage of one season.
	const percent = $derived((n: number) => (server?.downloading?.season === n ? server.downloading.percent : null));
</script>

{#if card}
	<div class="tp-progress" data-testid="title-progress">
		{#if watchedShow || loading}
			<TitleWatchedProgress seen={watched?.seen ?? 0} aired={watched?.aired ?? 0} next={watched?.next ?? null} loading={loading && !watchedShow} />
		{/if}
		{#if (watchedShow || loading) && serverShow}<div class="tp-div" role="separator"></div>{/if}
		{#if serverShow && server}
			<TitleServerProgress seasons={server.seasons} {percent} />
		{/if}
	</div>
{/if}

<style>
	/* The card sits on the hero art, so it keeps the on-art tokens in both themes. */
	.tp-progress {
		flex: 1 1 100%;
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		min-width: 0;
		padding: var(--s-3) var(--s-4);
		border-radius: var(--r-card);
		background: var(--on-art-scrim);
		-webkit-backdrop-filter: blur(20px) saturate(160%);
		backdrop-filter: blur(20px) saturate(160%);
	}
	.tp-div {
		height: var(--border-w);
		background: var(--on-art-ring);
	}
</style>
