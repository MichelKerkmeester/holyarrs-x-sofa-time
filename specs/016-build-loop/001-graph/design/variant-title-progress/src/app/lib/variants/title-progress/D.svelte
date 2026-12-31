<script lang="ts">
	// Form D: the panel as a narrow list. The watched story is the top row with
	// its thin line, then the server summary, then one row per season where a
	// tick, a download mark or a dash and a thin line tell full, downloading
	// and missing apart without a legend.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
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
	const markOf = (s: (typeof regular)[number]) => {
		const state = seasonState(s);
		return state === 'full' ? 'check' : state === 'downloading' ? 'download' : 'dash';
	};
	const fillOf = (s: (typeof regular)[number]) => {
		const state = seasonState(s);
		if (state === 'full') return 100;
		if (state === 'downloading' && server?.downloading?.season === s.number) return server.downloading.percent;
		return 0;
	};
</script>

{#if card}
	<div class="d" data-testid="title-progress">
		{#if watchedShow || loading}
			{#if loading && !watchedShow}
				<div class="d-row"><span class="d-ico"><Skeleton shape="circle" width="var(--s-4)" height="var(--s-4)" /></span><span class="d-mid"><Skeleton lines={1} /></span></div>
			{:else if watched}
				<div class="d-row">
					<span class="d-ico"><Icon name="eye" size={14} /></span>
					<span class="d-mid">
						<span class="d-line">
							<span class="d-word">{t('mediafiles.titleWatched.watchedOf', { seen: watched.seen, aired: watched.aired })}</span>
							{#if watched.next}<span class="d-next">{t('mediafiles.titleWatched.next', { season: watched.next.season, episode: watched.next.episode })}</span>{/if}
						</span>
						<span class="d-bar"><ProgressBar value={pct} label={t('mediafiles.titleWatched.watchedOf', { seen: watched.seen, aired: watched.aired })} size="sm" tone="ok" on="art" /></span>
					</span>
				</div>
			{/if}
		{/if}
		{#if serverShow && server}
			<div class="d-row">
				<span class="d-ico"><Icon name="download" size={14} /></span>
				<span class="d-mid">
					<span class="d-line">
						<span class="d-word">{t('discover.serverProgress.onServer', { have: server.have, aired: server.aired })}</span>
						{#if server.downloading}<span class="d-dl">{t('discover.serverProgress.seasonDownloading', { n: server.downloading.season, percent: server.downloading.percent })}</span>{/if}
					</span>
				</span>
			</div>
			<div class="d-seasons" aria-hidden="true">
				{#each regular as s (s.number)}
					{@const state = seasonState(s)}
					<div class="d-row d-season">
						<span class="d-ico {state}"><Icon name={markOf(s)} size={14} /></span>
						<span class="d-n">{t('discover.serverProgress.seasonLabel', { n: s.number })}</span>
						<span class="d-track"><span class="d-fill {state === 'full' ? 'ok' : state === 'downloading' ? 'wait' : 'none'}" style="width: {fillOf(s)}%"></span></span>
					</div>
				{/each}
			</div>
			<span class="sr-only">{seasonsHeard(server)}</span>
		{/if}
	</div>
{/if}

<style>
	/* The card sits on the hero art, so it keeps the on-art tokens in both themes. */
	.d {
		flex: 1 1 100%;
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
		padding: var(--s-3) var(--s-4);
		border-radius: var(--r-card);
		background: var(--on-art-scrim);
		-webkit-backdrop-filter: blur(20px) saturate(160%);
		backdrop-filter: blur(20px) saturate(160%);
	}
	.d-row { display: flex; align-items: center; gap: var(--s-2); min-width: 0; }
	.d-ico { flex: none; display: grid; place-items: center; width: var(--s-4); height: var(--s-4); color: var(--on-art-muted); }
	.d-ico.full { color: var(--ok-on-art); }
	/* The app's own bar, with its green turned to the on-art green. */
	.d-bar { --ok: var(--ok-on-art); display: block; }
	.d-ico.downloading { color: var(--wait-on-art); }
	.d-mid { display: flex; flex-direction: column; gap: var(--s-1); flex: 1; min-width: 0; }
	.d-line { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--s-3); }
	.d-word { color: var(--on-art); font: var(--t-callout); font-weight: var(--weight-medium); }
	.d-next { flex: none; color: var(--on-art-soft); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.d-dl { flex: none; color: var(--wait-on-art); font: var(--t-footnote); font-weight: var(--weight-medium); font-variant-numeric: tabular-nums; }
	/* The thin line of a row; the fill grows from the inline start. In the
	   watched row it stretches under the words, in a season row it takes the
	   room the label leaves. */
	.d-track { position: relative; display: block; flex: none; align-self: stretch; height: calc(var(--border-w) * 4); border-radius: var(--r-pill); background: var(--on-art-ring); overflow: hidden; }
	.d-fill { position: absolute; inset-block: 0; inset-inline-start: 0; border-radius: inherit; }
	.d-fill.ok { background: var(--ok-on-art); }
	.d-fill.wait { background: var(--wait-on-art); }
	.d-seasons { display: flex; flex-direction: column; gap: var(--s-1); }
	.d-season .d-track { flex: 1; min-width: 0; }
	.d-n { flex: none; min-width: var(--s-6); color: var(--on-art-muted); font: var(--t-caption); font-variant-numeric: tabular-nums; }
</style>
