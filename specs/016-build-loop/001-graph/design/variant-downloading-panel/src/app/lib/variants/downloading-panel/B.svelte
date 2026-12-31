<script lang="ts">
	// Variant B: quiet lines. No card and no bar widget: each row is one
	// wrapping line of facts with a hairline progress line at its bottom edge,
	// so the page stays the subject. The pill is a plain word button that shows
	// the app's spinner while the sheet opens.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import { percentOf, phaseTone, posterOf, progressWord, seasonLine, toneVar } from './row-facts.ts';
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
		</div>
		{#each panel.rows as row (row.id)}
			{@const pct = percentOf(row)}
			<div class="p-row">
				<span class="p-pic"><Poster src={posterOf(row, panel.shows)} name={row.title} /></span>
				<p class="p-flow">
					<span class="p-name">{row.title}</span>
					<span class="p-season">{seasonLine(row)}</span>
					<span class="p-word" class:broken={row.phase === 'stalled'}>{progressWord(row)}</span>
				</p>
				<span
					class="p-line"
					role="progressbar"
					aria-label={t('watch.panel.progress', { name: row.title, percent: pct })}
					aria-valuemin={0}
					aria-valuemax={100}
					aria-valuenow={pct}
				>
					<span class="p-fill" style="width: {pct}%; background: {toneVar(phaseTone(row))};"></span>
				</span>
			</div>
		{/each}
		<a class="p-open" href={to('/downloads')}>{t('watch.panel.open')}</a>
	</aside>
{:else if pill}
	<Button size="sm" variant="plain" icon="download" {busy} onclick={open} aria-label={t('profile.favourites.downloadName', { name: pill.name })}>
		{t('profile.favourites.download')}
	</Button>
{/if}

<style>
	.panel { display: flex; flex-direction: column; }
	.p-head { display: flex; align-items: baseline; gap: var(--s-2); padding: var(--s-4) var(--s-4) var(--s-2); }
	.p-title { font: var(--t-headline); font-weight: 600; }
	.n { color: var(--text-muted); font: var(--t-footnote); }
	.p-row { position: relative; display: flex; gap: var(--s-3); align-items: center; padding: var(--s-3) var(--s-4) var(--s-4); }
	.p-pic { flex: none; width: 32px; }
	/* One wrapping line: the facts sit side by side and wrap as the room ends. */
	.p-flow { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--s-1) var(--s-3); }
	.p-name { font: var(--t-subhead); font-weight: 600; overflow-wrap: break-word; }
	.p-season { color: var(--text-muted); font: var(--t-footnote); }
	.p-word { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.p-word.broken { color: var(--fail-text); }
	/* The progress line sits at the row's bottom edge, full width. */
	.p-line { position: absolute; inset-inline: 0; bottom: 0; height: 2px; background: var(--surface-3); }
	.p-fill { position: absolute; inset-block: 0; inset-inline-start: 0; border-radius: var(--r-pill); transition: width var(--dur-slow) var(--ease-out); }
	.p-open {
		display: inline-flex;
		align-items: center;
		align-self: flex-start;
		margin: var(--s-2) var(--s-4) var(--s-3);
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
		text-decoration: none;
	}
	.p-open:hover { text-decoration: underline; color: var(--text); }
	.p-open:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
	@media (pointer: coarse) {
		.p-open { min-height: var(--tap); }
	}
</style>
