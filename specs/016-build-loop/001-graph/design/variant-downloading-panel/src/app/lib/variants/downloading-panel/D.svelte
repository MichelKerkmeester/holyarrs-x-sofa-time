<script lang="ts">
	// Variant D: the poster strip. Each row is a small poster card in a
	// wrapping strip, with the progress bar directly under the artwork so the
	// eye links the show and its progress. The facts sit under the bar. The
	// pill home is a button as wide as the card above it.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { percentOf, posterOf, progressWord, seasonLine } from './row-facts.ts';
	import type { DownloadingPanelProps } from './types.ts';

	let props: DownloadingPanelProps = $props();
	const panel = $derived(props.home === 'panel' ? props : null);
	const pill = $derived(props.home === 'pill' ? props : null);

	let opening = $state(false);
	const busy = $derived(pill ? (pill.busy ?? false) || opening : false);

	async function open() {
		if (!pill || busy) return;
		opening = true;
		try {
			await pill.onopen();
		} finally {
			opening = false;
		}
	}
</script>

{#if panel}
	<aside class="panel" aria-label={t('watch.panel.title')} data-testid="watch-downloads-panel">
		<div class="p-head">
			<h2 class="p-title">{t('watch.panel.title')}</h2>
			<span class="n">{t('watch.panel.running', { n: panel.rows.length })}</span>
			<a class="p-open" href={to('/downloads')}>{t('watch.panel.open')}</a>
		</div>
		<div class="p-strip">
			{#each panel.rows as row (row.id)}
				{@const pct = percentOf(row)}
				<div class="p-card">
					<Poster src={posterOf(row, panel.shows)} name={row.title} />
					<div class="p-bar">
						<ProgressBar value={pct} label={t('watch.panel.progress', { name: row.title, percent: pct })} size="sm" tone="info" />
					</div>
					<p class="p-name">{row.title}</p>
					<p class="p-season">{seasonLine(row)}</p>
					<p class="p-word" class:broken={row.phase === 'stalled'}>{progressWord(row)}</p>
				</div>
			{/each}
		</div>
	</aside>
{:else if pill}
	<Button size="sm" variant="secondary" icon="download" full {busy} onclick={open} aria-label={t('profile.favourites.downloadName', { name: pill.name })}>
		{t('profile.favourites.download')}
	</Button>
{/if}

<style>
	.panel {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		padding: var(--s-4);
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.p-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--s-2); }
	.p-title { font: var(--t-headline); font-weight: 600; }
	.n { color: var(--text-muted); font: var(--t-footnote); }
	.p-open { margin-inline-start: auto; color: var(--text-muted); font: var(--t-footnote); font-weight: 600; text-decoration: none; }
	.p-open:hover { text-decoration: underline; color: var(--text); }
	.p-open:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
	/* The strip wraps as the room ends: three small cards to a row, so one
	   download never stands as a tall poster beside an empty half. The track
	   stays under 88px so three cards fit the narrow side column too. */
	.p-strip { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: var(--s-4) var(--s-3); align-items: start; }
	.p-card { min-width: 0; display: flex; flex-direction: column; gap: var(--s-1); }
	.p-bar { margin-block-start: var(--s-1); }
	.p-name { font: var(--t-footnote); font-weight: 600; overflow-wrap: break-word; }
	.p-season { color: var(--text-muted); font: var(--t-caption); font-weight: 500; }
	.p-word { color: var(--text-muted); font: var(--t-caption); font-weight: 500; font-variant-numeric: tabular-nums; }
	.p-word.broken { color: var(--fail-text); }
	@media (pointer: coarse) {
		.p-open { display: inline-flex; align-items: center; min-height: var(--tap); }
	}
</style>
