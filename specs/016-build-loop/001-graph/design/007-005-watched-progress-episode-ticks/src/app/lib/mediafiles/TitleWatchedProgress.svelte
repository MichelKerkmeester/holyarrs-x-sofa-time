<script lang="ts">
	// The watched part of the title page progress panel: "Watched {seen} of
	// {aired}" with the app's own bar and, while an episode is left,
	// "Next S2 E4". It counts aired episodes outside the specials. The card
	// around it decides when this part shows: only when the per-title answer
	// holds at least one watched episode. A movie never shows it.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';

	let {
		seen,
		aired,
		next = null,
		loading = false
	}: {
		seen: number;
		aired: number;
		next?: { season: number; episode: number } | null;
		loading?: boolean;
	} = $props();

	const line = $derived(t('mediafiles.titleWatched.watchedOf', { seen, aired }));
	const pct = $derived(aired > 0 ? (seen / aired) * 100 : 0);
</script>

{#if loading}
	<div class="wp" data-testid="watched-progress-loading"><Skeleton lines={1} /></div>
{:else if seen > 0}
	<div class="wp" data-testid="watched-progress">
		<div class="wp-line">
			<span class="wp-word">{line}</span>
			{#if next}<span class="wp-next">{t('mediafiles.titleWatched.next', { season: next.season, episode: next.episode })}</span>{/if}
		</div>
		<!-- The bar is the app's own part. On art its green is the on-art green. -->
		<div class="wp-bar"><ProgressBar value={pct} label={line} on="art" tone="ok" /></div>
	</div>
{/if}

<style>
	.wp { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	.wp-line { display: flex; align-items: baseline; justify-content: space-between; gap: var(--s-1) var(--s-3); flex-wrap: wrap; }
	.wp-word { color: var(--on-art); font: var(--t-headline); white-space: nowrap; }
	.wp-next { flex: none; color: var(--on-art-soft); font: var(--t-callout); font-weight: var(--weight-medium); font-variant-numeric: tabular-nums; }
	.wp-bar { --ok: var(--ok-on-art); }
</style>
