<script lang="ts">
	// Variant E: episode marks. A row shows one small mark per episode of the
	// season, so how far along reads as episodes, not only a percent: a
	// part-filled ring for the episode downloading, an empty ring for one
	// waiting. The season line and the percent or phase word stay beside them.
	// The pill home keeps its word, and a soft fill sweeps inside it while the
	// sheet opens.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Ring from './Ring.svelte';
	import { countOf, percentOf, posterOf, progressWord, seasonLine } from './row-facts.ts';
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
				<div class="p-main">
					<p class="p-name">{row.title}</p>
					<p class="p-season">{seasonLine(row)}</p>
					{#if countOf(row) > 0}
						<p class="p-marks">
							<span class="p-episodes" aria-hidden="true">
								{#each row.episodes ?? [] as ep (ep.slot_id)}
									{#if ep.state === 'downloading'}
										<Ring value={pct} size={16} stroke={8} tone="info" />
									{:else if ep.state === 'waiting'}
										<Ring value={0} size={16} stroke={8} tone="muted" />
									{:else}
										<span class="p-done"></span>
									{/if}
								{/each}
							</span>
							<span class="p-word" class:broken={row.phase === 'stalled'}>{progressWord(row)}</span>
						</p>
					{:else}
						<p class="p-marks"><span class="p-word" class:broken={row.phase === 'stalled'}>{progressWord(row)}</span></p>
					{/if}
				</div>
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
		{#if busy}<span class="fill" aria-hidden="true"></span>{/if}
		<span class="label">{t('profile.favourites.download')}</span>
		<Icon name="download" size={15} />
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
	.p-row { display: flex; gap: var(--s-3); align-items: flex-start; }
	.p-pic { flex: none; width: 44px; }
	.p-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--s-1); }
	.p-name { font: var(--t-subhead); font-weight: 600; overflow-wrap: break-word; }
	.p-season { color: var(--text-muted); font: var(--t-footnote); }
	/* One mark per episode, then the word. The marks wrap as the room ends. */
	.p-marks { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-1) var(--s-2); }
	.p-episodes { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--s-1); }
	.p-done { width: 16px; height: 16px; border-radius: 50%; background: var(--ok); flex: none; }
	.p-word { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; margin-inline-start: var(--s-1); }
	.p-word.broken { color: var(--fail-text); }
	.p-open { color: var(--text-muted); font: var(--t-footnote); font-weight: 600; text-decoration: none; align-self: flex-start; }
	.p-open:hover { text-decoration: underline; color: var(--text); }
	.p-open:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }

	.pill {
		position: relative;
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
		overflow: hidden;
	}
	.pill:hover:not(:disabled) { background: var(--surface-3); }
	.pill:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.pill:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.label { position: relative; }
	.pill :global(.icon) { position: relative; }
	/* The fill sweeps in from the start edge while the sheet opens. Reduced
	   motion freezes it part-filled, which still reads as working. Right to
	   left it sweeps in from the right. */
	.fill {
		position: absolute;
		inset-block: 0;
		inset-inline-start: 0;
		width: 45%;
		background: var(--accent-soft);
		animation: sweep 1.2s var(--ease-in-out) infinite;
	}
	:global([dir='rtl']) .fill { animation-name: sweep-rtl; }
	@keyframes sweep {
		from { transform: translateX(-120%); }
		to { transform: translateX(0); }
	}
	@keyframes sweep-rtl {
		from { transform: translateX(120%); }
		to { transform: translateX(0); }
	}
	@media (pointer: coarse) {
		.pill { min-height: var(--tap); }
		.p-open { display: inline-flex; align-items: center; min-height: var(--tap); }
	}
</style>
