<script lang="ts">
	// Form C: the watched story as a waffle of episode cells, one row per
	// season, and the server story as one state square at the end of each row.
	// Filled cell = watched, grey cell = aired and not watched, a bright ring =
	// the next episode; the end square tells full, downloading and missing.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import type { TitleProgressProps } from './types.ts';
	import { regularSeasons, seasonState, seasonsHeard } from './shared.ts';

	let { watched, loading, server }: TitleProgressProps = $props();

	const watchedShow = $derived(!!watched);
	const serverShow = $derived(!!server);
	const card = $derived(watchedShow || serverShow || loading);
	const regular = $derived(server ? regularSeasons(server) : []);
	// One row per regular season, merging the episode cells and the server mark.
	const rows = $derived.by(() => {
		const numbers = new Set<number>();
		watched?.seasons.forEach((s) => numbers.add(s.number));
		regular.forEach((s) => numbers.add(s.number));
		return [...numbers].sort((a, b) => a - b).map((number) => ({
			number,
			episodes: watched?.seasons.find((s) => s.number === number)?.episodes ?? [],
			season: regular.find((s) => s.number === number) ?? null
		}));
	});
	const isNext = (row: number, episode: number) =>
		!!watched?.next && watched.next.season === row && watched.next.episode === episode;
</script>

{#if card}
	<div class="c" data-testid="title-progress">
		{#if watchedShow || loading}
			{#if loading && !watchedShow}
				<Skeleton lines={1} />
			{:else if watched}
				<div class="c-line">
					<span class="c-word">{t('mediafiles.titleWatched.watchedOf', { seen: watched.seen, aired: watched.aired })}</span>
					{#if watched.next}<span class="c-next">{t('mediafiles.titleWatched.next', { season: watched.next.season, episode: watched.next.episode })}</span>{/if}
				</div>
			{/if}
		{/if}
		{#if watchedShow && rows.length}
			<div class="c-waffle" aria-hidden="true">
				{#each rows as row (row.number)}
					<div class="c-row">
						<span class="c-n">{t('discover.serverProgress.seasonLabel', { n: row.number })}</span>
						<span class="c-cells">
							{#each row.episodes as ep (ep.episode)}
								<span class="c-cell" class:on={ep.watched} class:next={isNext(row.number, ep.episode)}></span>
							{/each}
						</span>
						{#if row.season}<span class="c-mark {seasonState(row.season)}"></span>{/if}
					</div>
				{/each}
			</div>
		{:else if serverShow && server}
			<!-- Without a watched story the season marks stand in one row of their own. -->
			<div class="c-marks" aria-hidden="true">
				{#each regular as s (s.number)}
					<span class="c-markitem">
						<span class="c-mark {seasonState(s)}"></span>
						<span class="c-n">{t('discover.serverProgress.seasonLabel', { n: s.number })}</span>
					</span>
				{/each}
			</div>
		{/if}
		{#if serverShow && server}
			<div class="c-line">
				<span class="c-word">{t('discover.serverProgress.onServer', { have: server.have, aired: server.aired })}</span>
				{#if server.downloading}<span class="c-dl">{t('discover.serverProgress.seasonDownloading', { n: server.downloading.season, percent: server.downloading.percent })}</span>{/if}
			</div>
			<span class="sr-only">{seasonsHeard(server)}</span>
		{/if}
	</div>
{/if}

<style>
	/* The card sits on the hero art, so it keeps the on-art tokens in both themes. */
	.c {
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
	.c-line { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--s-3); }
	.c-word { color: var(--on-art); font: var(--t-headline); }
	.c-next { flex: none; color: var(--on-art-soft); font: var(--t-callout); font-weight: var(--weight-medium); font-variant-numeric: tabular-nums; }
	.c-dl { flex: none; color: var(--wait-on-art); font: var(--t-callout); font-weight: var(--weight-medium); font-variant-numeric: tabular-nums; }
	.c-waffle { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	.c-row { display: flex; align-items: center; gap: var(--s-2); min-width: 0; }
	/* The season label holds a fixed column so the cells of every row line up. */
	.c-n { display: none; flex: none; min-width: var(--s-8); color: var(--on-art-muted); font: var(--t-caption); font-variant-numeric: tabular-nums; }
	.c-cells { display: flex; flex-wrap: wrap; gap: var(--s-1); flex: 1; min-width: 0; }
	.c-cell { width: var(--s-2); height: var(--s-2); border-radius: calc(var(--r-sm) / 4); background: var(--on-art-ring); }
	.c-cell.on { background: var(--ok-on-art); }
	.c-cell.next { box-shadow: 0 0 0 calc(var(--border-w) * 2) var(--on-art); }
	/* The server mark closes each row, so the season states read as one column. */
	.c-mark { flex: none; width: var(--s-3); height: var(--s-3); margin-inline-start: auto; border-radius: calc(var(--r-sm) / 4); background: var(--on-art-ring); }
	.c-mark.full { background: var(--ok-on-art); }
	.c-mark.downloading { background: var(--wait-on-art); }
	/* Without episode cells the marks stand in one row, each with its label. */
	.c-marks { display: flex; gap: var(--s-3); }
	.c-markitem { display: flex; flex-direction: column; align-items: center; gap: var(--s-1); flex: 1; min-width: 0; }
	.c-markitem .c-mark { margin-inline-start: 0; }
	.c-markitem .c-n { text-align: center; }
	@media (prefers-reduced-motion: no-preference) {
		.c-mark.downloading { animation: c-pulse var(--dur-slow) var(--ease-in-out) infinite; }
	}
	@keyframes c-pulse { 50% { opacity: 0.55; } }
	@media (min-width: 768px) {
		.c-n { display: block; }
	}
</style>
