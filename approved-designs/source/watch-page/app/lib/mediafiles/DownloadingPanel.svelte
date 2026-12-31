<script lang="ts">
	// The running downloads of the Watch page shows. The row's title is the show
	// name; its name is the release name and never shows. The poster comes from
	// the page's own shows, because the download row carries no artwork.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import type { DownloadRow } from '#lib/core/types.ts';
	import type { UpNextShow } from './watch-view.ts';

	let { rows, shows, compact = false }: { rows: DownloadRow[]; shows: UpNextShow[]; /** Above a list: two downloads at most, with the link beside the heading. The count still names them all. */ compact?: boolean } = $props();

	const shown = $derived(compact ? rows.slice(0, 2) : rows);

	const posterOf = (row: DownloadRow) => shows.find((s) => s.title_id === row.title_id)?.poster ?? null;
	const seasonOf = (row: DownloadRow) => row.episodes?.[0]?.season ?? 0;
	const countOf = (row: DownloadRow) => row.episodes?.length ?? 0;
	const percentOf = (row: DownloadRow) => Math.round(row.progress * 100);
	const seasonLine = (row: DownloadRow) => {
		const n = countOf(row);
		return t(n === 1 ? 'watch.panel.season.one' : 'watch.panel.season.other', { s: seasonOf(row), n });
	};
</script>

<aside class="panel" aria-label={t('watch.panel.title')} data-testid="watch-downloads-panel">
	<div class="p-head">
		<h2 class="p-title">{t('watch.panel.title')}</h2>
		<span class="n">{t('watch.panel.running', { n: rows.length })}</span>
		{#if compact}<a class="p-open end" href={to('/downloads')}>{t('watch.panel.open')}</a>{/if}
	</div>
	{#each shown as row (row.id)}
		{@const pct = percentOf(row)}
		<div class="p-row">
			<span class="p-pic"><Poster src={posterOf(row)} name={row.title} /></span>
			<div class="p-main">
				<p class="p-name">{row.title}</p>
				{#if countOf(row) > 0}<p class="p-season">{seasonLine(row)}</p>{:else}<p class="p-season">{row.label}</p>{/if}
				<div class="p-bar">
					<ProgressBar
						value={pct}
						label={t('watch.panel.progress', { name: row.title, percent: pct })}
						size="sm"
						tone="info"
					/>
					<span class="p-pct">{row.phase === 'downloading' ? `${pct}%` : row.label}</span>
				</div>
			</div>
		</div>
	{/each}
	{#if !compact}<a class="p-open" href={to('/downloads')}>{t('watch.panel.open')}</a>{/if}
</aside>

<style>
	.panel {
		display: flex;
		flex-direction: column;
		gap: .75rem;
		padding: 1rem;
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.p-head { display: flex; align-items: baseline; gap: .5rem; }
	.p-title { font: var(--t-headline); font-weight: 600; }
	.n { color: var(--text-muted); font: var(--t-footnote); }
	.p-row { display: flex; gap: .75rem; align-items: flex-start; }
	.p-pic { flex: none; width: 2.75rem; }
	.p-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: .25rem; }
	.p-name { font: var(--t-subhead); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.p-season { color: var(--text-muted); font: var(--t-footnote); }
	.p-bar { display: flex; align-items: center; gap: .75rem; }
	.p-bar :global(.ui-progress) { flex: 1; min-width: 0; }
	.p-pct { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.p-open { color: var(--text-muted); font: var(--t-footnote); font-weight: 600; text-decoration: none; }
	/* The tap area reaches 44px without a taller heading. */
	.end { margin-inline-start: auto; padding-block: .875rem; margin-block: -.875rem; }
	.p-open:hover { text-decoration: underline; color: var(--text); }
</style>
