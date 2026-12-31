<script lang="ts">
	// The server part of the title page progress panel: "On your server {have}
	// of {aired}" with one bar segment per regular season. A segment is full
	// when every aired episode of its season is on the server, amber while the
	// season downloads, else empty. Desktop labels the segments S1 to S6.
	// While a season downloads the line also reads "Season {n} {percent}%".
	// It reads no watched answer. The real part lets the downloading segment
	// move; a still picture cannot show that, so it stays amber here.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';

	export type ServerSeason = {
		number: number;
		aired?: number;
		aired_in_library?: number;
		in_library?: number;
		downloading?: number;
	};

	let { seasons, percent }: { seasons: ServerSeason[]; percent: (n: number) => number | null } = $props();

	const regular = $derived(seasons.filter((s) => s.number > 0));
	// Aired episodes on the server. The answer carries the count; a season
	// without it counts no more aired episodes than it has.
	const inLib = (s: ServerSeason) => s.aired_in_library ?? Math.min(s.in_library ?? 0, s.aired ?? 0);
	const aired = $derived(regular.reduce((n, s) => n + (s.aired ?? 0), 0));
	const have = $derived(regular.reduce((n, s) => n + inLib(s), 0));
	// The lowest downloading season carries the percentage line.
	const downloading = $derived(regular.filter((s) => (s.downloading ?? 0) > 0).sort((a, b) => a.number - b.number)[0]);
	const pct = $derived(downloading ? percent(downloading.number) : null);
	const line = $derived(t('discover.serverProgress.onServer', { have, aired }));

	function state(s: ServerSeason): 'full' | 'downloading' | 'empty' {
		if ((s.downloading ?? 0) > 0) return 'downloading';
		if ((s.aired ?? 0) > 0 && inLib(s) >= (s.aired ?? 0)) return 'full';
		return 'empty';
	}
	const stateWord = (s: ServerSeason) =>
		state(s) === 'full'
			? t('discover.serverProgress.segFull')
			: state(s) === 'downloading'
				? t('discover.serverProgress.segDownloading')
				: t('discover.serverProgress.segEmpty');
	// The hidden line names the segments for screen readers, labels included.
	const heard = $derived(regular.map((s) => `${t('discover.serverProgress.seasonLabel', { n: s.number })} ${stateWord(s)}`).join(', '));
</script>

{#if regular.length && aired > 0}
	<div class="sp" data-testid="server-progress">
		<div class="sp-line">
			<span class="sp-word">{line}</span>
			{#if downloading && pct !== null}<span class="sp-dl">{t('discover.serverProgress.seasonDownloading', { n: downloading.number, percent: pct })}</span>{/if}
		</div>
		<div class="sp-segs" aria-hidden="true">
			{#each regular as s (s.number)}
				<span class="seg">
					<span class="seg-bar {state(s)}"></span>
					<span class="seg-n">{t('discover.serverProgress.seasonLabel', { n: s.number })}</span>
				</span>
			{/each}
		</div>
		<span class="sr-only">{t('discover.serverProgress.seasonsHeard', { list: heard })}</span>
	</div>
{/if}

<style>
	.sp { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	.sp-line { display: flex; align-items: baseline; justify-content: space-between; gap: var(--s-1) var(--s-3); flex-wrap: wrap; }
	.sp-word { color: var(--on-art); font: var(--t-headline); white-space: nowrap; }
	.sp-dl { flex: none; color: var(--wait-on-art); font: var(--t-callout); font-weight: var(--weight-medium); font-variant-numeric: tabular-nums; }
	.sp-segs { display: flex; gap: var(--s-1); }
	.seg { flex: 1; display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	/* The segment height mirrors the track of the app's own ProgressBar, so
	   both bars of the panel line up. */
	.seg-bar { display: block; height: 6px; border-radius: calc(3px * var(--radius-scale, 1)); background: var(--on-art-ring); }
	.seg-bar.full { background: var(--ok-on-art); }
	.seg-bar.downloading { background: var(--wait-on-art); }
	/* The season labels sit under the segments on wide screens only. */
	.seg-n { display: none; color: var(--on-art-muted); font: var(--t-caption); text-align: center; font-variant-numeric: tabular-nums; }
	@media (min-width: 768px) {
		.seg-n { display: block; }
	}
</style>
