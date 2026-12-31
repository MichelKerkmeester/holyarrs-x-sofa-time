<script lang="ts">
	// Variant A: the ring. Each row ends with a part-filled ring that carries
	// how far along the download is, coloured by its phase. A word phase shows
	// its icon inside the ring. The name wraps instead of cutting. The pill
	// keeps its word and grows a turning ring around its icon while the sheet
	// opens.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Ring from './Ring.svelte';
	import { percentOf, phaseTone, posterOf, progressWord, seasonLine } from './row-facts.ts';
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

	// The icon a word phase shows inside its ring.
	const phaseIcon = (phase: string): 'clock' | 'alert' | 'refresh' | null =>
		phase === 'stalled' ? 'alert' : phase === 'importing' ? 'refresh' : phase === 'downloading' ? null : 'clock';
</script>

{#if panel}
	<aside class="panel" aria-label={t('watch.panel.title')} data-testid="watch-downloads-panel">
		<div class="p-head">
			<h2 class="p-title">{t('watch.panel.title')}</h2>
			<span class="n">{t('watch.panel.running', { n: panel.rows.length })}</span>
		</div>
		{#each panel.rows as row (row.id)}
			{@const pct = percentOf(row)}
			{@const icon = phaseIcon(row.phase)}
			<div class="p-row">
				<span class="p-pic"><Poster src={posterOf(row, panel.shows)} name={row.title} /></span>
				<div class="p-main">
					<p class="p-name">{row.title}</p>
					<p class="p-meta">
						<span class="season">{seasonLine(row)}</span>
						<span class="word" class:broken={row.phase === 'stalled'}>{progressWord(row)}</span>
					</p>
				</div>
				<Ring value={pct} size={40} stroke={3} tone={phaseTone(row)} label={t('watch.panel.progress', { name: row.title, percent: pct })}>
					{#if icon}<Icon name={icon} size={14} />{/if}
				</Ring>
			</div>
		{/each}
		<a class="p-open" href={to('/downloads')}>{t('watch.panel.open')}</a>
	</aside>
{:else if pill}
	<button
		type="button"
		class="pill"
		onclick={open}
		disabled={busy}
		aria-busy={busy || undefined}
		aria-label={t('profile.favourites.downloadName', { name: pill.name })}
	>
		<span class="ico" class:turning={busy}>
			{#if busy}<Ring value={75} size={24} stroke={5} tone="info" />{/if}
			<Icon name="download" size={15} />
		</span>
		<span>{t('profile.favourites.download')}</span>
	</button>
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
	.p-head { display: flex; align-items: baseline; gap: var(--s-2); }
	.p-title { font: var(--t-headline); font-weight: 600; }
	.n { color: var(--text-muted); font: var(--t-footnote); }
	.p-row { display: flex; gap: var(--s-3); align-items: center; }
	.p-pic { flex: none; width: 44px; }
	.p-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--s-1); }
	/* The name wraps on the room it has. Nothing cuts beside free space. */
	.p-name { font: var(--t-subhead); font-weight: 600; overflow-wrap: break-word; }
	.p-meta { display: flex; flex-wrap: wrap; gap: var(--s-1) var(--s-2); color: var(--text-muted); font: var(--t-footnote); }
	.word { font-variant-numeric: tabular-nums; }
	.word.broken { color: var(--fail-text); }
	.p-open { color: var(--text-muted); font: var(--t-footnote); font-weight: 600; text-decoration: none; align-self: flex-start; }
	.p-open:hover { text-decoration: underline; color: var(--text); }
	.p-open:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }

	.pill {
		display: inline-flex;
		align-items: center;
		gap: var(--s-2);
		min-height: var(--s-8);
		padding: 0 var(--s-3);
		border: 1px solid transparent;
		border-radius: var(--r-btn);
		background: var(--surface-2);
		color: var(--text);
		font: var(--t-subhead);
		font-weight: 600;
		cursor: pointer;
	}
	.pill:hover:not(:disabled) { background: var(--surface-3); }
	.pill:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.pill:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.ico { position: relative; display: inline-grid; place-items: center; width: 24px; height: 24px; }
	.ico > :global(*) { grid-area: 1 / 1; }
	/* Only the ring turns. The arrow inside it stays put. */
	.ico.turning :global(.ring) { animation: turn 1.2s linear infinite; }
	@keyframes turn { to { transform: rotate(1turn); } }
	@media (pointer: coarse) {
		.pill { min-height: var(--tap); }
		.p-open { display: inline-flex; align-items: center; min-height: var(--tap); }
	}
</style>
