<script lang="ts">
	// Form A: the watched story as one ring gauge with its words beside it, the
	// server story as a row of season dots. No bars anywhere; the circle carries
	// the watched fraction and each dot carries one season.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import type { TitleProgressProps } from './types.ts';
	import { regularSeasons, seasonState, seasonsHeard, watchedPct } from './shared.ts';

	let { watched, loading, server }: TitleProgressProps = $props();

	const watchedShow = $derived(!!watched);
	const serverShow = $derived(!!server);
	const card = $derived(watchedShow || serverShow || loading);
	const pct = $derived(watched ? watchedPct(watched) : 0);
	const done = $derived(!!watched && watched.aired > 0 && watched.seen >= watched.aired);
	const regular = $derived(server ? regularSeasons(server) : []);
</script>

{#if card}
	<div class="a" data-testid="title-progress">
		{#if watchedShow || loading}
			<div class="a-watched">
				{#if loading && !watchedShow}
					<Skeleton shape="circle" width="var(--tap)" height="var(--tap)" />
					<span class="a-words"><Skeleton lines={2} /></span>
				{:else if watched}
					<span class="a-ring" class:done aria-hidden="true">
						<svg viewBox="0 0 44 44">
							<circle class="track" cx="22" cy="22" r="19" pathLength="100" />
							<circle class="fill" cx="22" cy="22" r="19" pathLength="100" stroke-dasharray="{pct} 100" />
						</svg>
						{#if done}<span class="a-tick"><Icon name="check" size={18} /></span>{/if}
					</span>
					<span class="a-words">
						<span class="a-line">{t('mediafiles.titleWatched.watchedOf', { seen: watched.seen, aired: watched.aired })}</span>
						{#if watched.next}<span class="a-next">{t('mediafiles.titleWatched.next', { season: watched.next.season, episode: watched.next.episode })}</span>{/if}
					</span>
				{/if}
			</div>
		{/if}
		{#if serverShow && server}
			<div class="a-server">
				<div class="a-sline">
					<span class="a-word">{t('discover.serverProgress.onServer', { have: server.have, aired: server.aired })}</span>
					{#if server.downloading}<span class="a-dl">{t('discover.serverProgress.seasonDownloading', { n: server.downloading.season, percent: server.downloading.percent })}</span>{/if}
				</div>
				<div class="a-dots" aria-hidden="true">
					{#each regular as s (s.number)}
						<span class="a-dot">
							<span class="a-mark {seasonState(s)}"></span>
							<span class="a-n">{t('discover.serverProgress.seasonLabel', { n: s.number })}</span>
						</span>
					{/each}
				</div>
				<span class="sr-only">{seasonsHeard(server)}</span>
			</div>
		{/if}
	</div>
{/if}

<style>
	/* The card sits on the hero art, so it keeps the on-art tokens in both themes. */
	.a {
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
	.a-watched { display: flex; align-items: center; gap: var(--s-3); min-width: 0; }
	.a-words { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; flex: 1; }
	.a-line { color: var(--on-art); font: var(--t-headline); }
	.a-next { color: var(--on-art-soft); font: var(--t-callout); font-weight: var(--weight-medium); font-variant-numeric: tabular-nums; }
	/* The ring starts at the top and fills clockwise; right to left it mirrors. */
	.a-ring { position: relative; flex: none; width: var(--tap); height: var(--tap); }
	.a-ring svg { width: 100%; height: 100%; transform: rotate(-90deg); }
	:global([dir='rtl']) .a-ring svg { transform: rotate(-90deg) scaleX(-1); }
	.a-ring circle { fill: none; stroke-width: 5; }
	.track { stroke: var(--on-art-ring); }
	.fill { stroke: var(--ok-on-art); stroke-linecap: round; transition: stroke-dasharray var(--dur-slow) var(--ease-out); }
	.a-tick { position: absolute; inset: 0; display: grid; place-items: center; color: var(--ok-on-art); }
	.a-server { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	.a-sline { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--s-3); }
	.a-word { color: var(--on-art); font: var(--t-headline); }
	.a-dl { flex: none; color: var(--wait-on-art); font: var(--t-callout); font-weight: var(--weight-medium); font-variant-numeric: tabular-nums; }
	.a-dots { display: flex; gap: var(--s-2); }
	.a-dot { flex: 1; display: flex; flex-direction: column; align-items: center; gap: var(--s-1); min-width: 0; }
	.a-mark { width: var(--s-3); height: var(--s-3); border-radius: 50%; background: var(--on-art-ring); }
	.a-mark.full { background: var(--ok-on-art); }
	.a-mark.downloading { background: var(--wait-on-art); }
	@media (prefers-reduced-motion: no-preference) {
		.a-mark.downloading { animation: a-pulse var(--dur-slow) var(--ease-in-out) infinite; }
	}
	@keyframes a-pulse { 50% { opacity: 0.55; } }
	.a-n { display: none; color: var(--on-art-muted); font: var(--t-caption); font-variant-numeric: tabular-nums; }
	@media (min-width: 768px) {
		.a-n { display: block; }
	}
</style>
