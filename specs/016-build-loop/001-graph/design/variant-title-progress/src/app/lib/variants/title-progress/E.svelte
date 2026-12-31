<script lang="ts">
	// Form E: no card. Two plain lines carry the words, each on a scrim that
	// hugs the text. The watched line keeps a thin rule under its words; the
	// server line keeps one dash per season. The words lead, the graphics follow.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import type { TitleProgressProps } from './types.ts';
	import { regularSeasons, seasonState, seasonsHeard, watchedPct } from './shared.ts';

	let { watched, loading, server }: TitleProgressProps = $props();

	const watchedShow = $derived(!!watched);
	const serverShow = $derived(!!server);
	const card = $derived(watchedShow || serverShow || loading);
	const pct = $derived(watched ? watchedPct(watched) : 0);
	const regular = $derived(server ? regularSeasons(server) : []);
</script>

{#if card}
	<div class="e" data-testid="title-progress">
		{#if watchedShow || loading}
			<span class="e-hug">
				{#if loading && !watchedShow}
					<span class="e-words"><Skeleton lines={1} width="calc(var(--s-16) * 3)" /></span>
				{:else if watched}
					<span class="e-words">
						<span class="e-word">{t('mediafiles.titleWatched.watchedOf', { seen: watched.seen, aired: watched.aired })}</span>
						{#if watched.next}<span class="e-next">{t('mediafiles.titleWatched.next', { season: watched.next.season, episode: watched.next.episode })}</span>{/if}
					</span>
					<span class="e-bar"><ProgressBar value={pct} label={t('mediafiles.titleWatched.watchedOf', { seen: watched.seen, aired: watched.aired })} size="sm" tone="ok" on="art" /></span>
				{/if}
			</span>
		{/if}
		{#if serverShow && server}
			<span class="e-hug">
				<span class="e-words">
					<span class="e-word">{t('discover.serverProgress.onServer', { have: server.have, aired: server.aired })}</span>
					{#if server.downloading}<span class="e-dl">{t('discover.serverProgress.seasonDownloading', { n: server.downloading.season, percent: server.downloading.percent })}</span>{/if}
				</span>
				<span class="e-dashes" aria-hidden="true">
					{#each regular as s (s.number)}
						<span class="e-dash {seasonState(s)}"></span>
					{/each}
				</span>
				<span class="e-labels" aria-hidden="true">
					{#each regular as s (s.number)}
						<span class="e-lab">{t('discover.serverProgress.seasonLabel', { n: s.number })}</span>
					{/each}
				</span>
				<span class="sr-only">{seasonsHeard(server)}</span>
			</span>
		{/if}
	</div>
{/if}

<style>
	.e { flex: 1 1 100%; display: flex; flex-direction: column; align-items: flex-start; gap: var(--s-2); min-width: 0; }
	/* The scrim hugs the words of one line, so no card wraps the panel. */
	.e-hug {
		display: inline-flex;
		flex-direction: column;
		gap: var(--s-1);
		max-width: 100%;
		min-width: 0;
		padding: var(--s-1) var(--s-2);
		border-radius: var(--r-sm);
		background: var(--on-art-scrim);
	}
	.e-words { display: flex; align-items: baseline; flex-wrap: wrap; gap: var(--s-2); min-width: 0; }
	.e-word { color: var(--on-art); font: var(--t-callout); font-weight: var(--weight-medium); }
	.e-next { color: var(--on-art-soft); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.e-dl { color: var(--wait-on-art); font: var(--t-footnote); font-weight: var(--weight-medium); font-variant-numeric: tabular-nums; }
	/* The app's own bar under the words, with its green turned to the on-art green. */
	.e-bar { --ok: var(--ok-on-art); display: block; }
	/* One dash per season tells full, downloading and missing apart. */
	.e-dashes { display: flex; gap: var(--s-1); }
	.e-dash { flex: 1; height: calc(var(--border-w) * 3); border-radius: var(--r-pill); background: var(--on-art-ring); min-width: var(--s-3); }
	.e-dash.full { background: var(--ok-on-art); }
	.e-dash.downloading { background: var(--wait-on-art); }
	.e-labels { display: none; gap: var(--s-1); }
	.e-lab { flex: 1; text-align: center; color: var(--on-art-muted); font: var(--t-caption); font-variant-numeric: tabular-nums; }
	@media (min-width: 768px) {
		.e-labels { display: flex; }
	}
</style>
