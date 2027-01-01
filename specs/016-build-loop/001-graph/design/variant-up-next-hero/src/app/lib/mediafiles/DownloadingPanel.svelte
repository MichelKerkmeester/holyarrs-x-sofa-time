<script lang="ts">
	// The running downloads of the Watch page shows. The row's title is the show
	// name; its name is the release name and never shows. The poster comes from
	// the page's own shows, because the download row carries no artwork.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import SidePanel from '#lib/ui/SidePanel.svelte';
	import SidePanelRow from '#lib/ui/SidePanelRow.svelte';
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

<SidePanel title={t('watch.panel.title')} note={t('watch.panel.running', { n: rows.length })} more={t('watch.panel.open')} href={to('/downloads')} beside={compact} testid="watch-downloads-panel">
	{#each shown as row (row.id)}
		{@const pct = percentOf(row)}
		<SidePanelRow name={row.title} poster={posterOf(row)} lines={[countOf(row) > 0 ? seasonLine(row) : row.label]}>
			<div class="p-bar">
				<ProgressBar value={pct} label={t('watch.panel.progress', { name: row.title, percent: pct })} size="sm" tone="info" />
				<span class="p-pct">{row.phase === 'downloading' ? `${pct}%` : row.label}</span>
			</div>
		</SidePanelRow>
	{/each}
</SidePanel>

<style>
	.p-bar { display: flex; align-items: center; gap: .75rem; margin-block-start: .25rem; }
	.p-bar :global(.ui-progress) { flex: 1; min-width: 0; }
	.p-pct { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
</style>
