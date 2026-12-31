<script lang="ts">
	// Variant C: state words. No bar and no ring: each row ends with a word
	// pill whose dot carries the phase colour, so the state reads as a word.
	// Red stays for the one row that is broken. The pill home is a rounded
	// word button whose dot turns into a ring while the sheet opens.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Poster from '#lib/ui/Poster.svelte';
	import Ring from './Ring.svelte';
	import { phaseTone, posterOf, progressWord, seasonLine, toneVar } from './row-facts.ts';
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
		{#each panel.rows as row (row.id)}
			{@const tone = phaseTone(row)}
			<div class="p-row">
				<span class="p-pic"><Poster src={posterOf(row, panel.shows)} name={row.title} /></span>
				<div class="p-main">
					<p class="p-name">{row.title}</p>
					<p class="p-season">{seasonLine(row)}</p>
				</div>
				<span class="p-word" class:broken={tone === 'fail'}>
					<span class="dot" style="background: {toneVar(tone)};" aria-hidden="true"></span>
					{progressWord(row)}
				</span>
			</div>
		{/each}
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
		{#if busy}<Ring value={75} size={16} stroke={8} tone="info" />{:else}<span class="dot" aria-hidden="true"></span>{/if}
		<span>{t('profile.favourites.download')}</span>
	</button>
{/if}

<style>
	.panel {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		padding: var(--s-4);
		border-radius: var(--r-panel);
		background: var(--surface-2);
	}
	.p-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--s-2); }
	.p-title { font: var(--t-headline); font-weight: 600; }
	.n { color: var(--text-muted); font: var(--t-footnote); }
	.p-open { margin-inline-start: auto; color: var(--text-muted); font: var(--t-footnote); font-weight: 600; text-decoration: none; }
	.p-open:hover { text-decoration: underline; color: var(--text); }
	.p-open:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
	.p-row { display: flex; gap: var(--s-3); align-items: center; }
	.p-pic { flex: none; width: 40px; }
	.p-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--s-1); }
	.p-name { font: var(--t-subhead); font-weight: 600; overflow-wrap: break-word; }
	.p-season { color: var(--text-muted); font: var(--t-footnote); }
	/* The state as a word pill: a dot in the phase colour and the word. */
	.p-word {
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: var(--s-2);
		height: var(--pill-h);
		padding: var(--pill-pad);
		border-radius: var(--r-pill);
		background: var(--surface-1);
		color: var(--text-muted);
		font: var(--pill-font);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.p-word.broken { color: var(--fail-text); }
	.dot { width: 6px; height: 6px; border-radius: 50%; background: var(--text-faint); flex: none; }

	.pill {
		display: inline-flex;
		align-items: center;
		gap: var(--s-2);
		min-height: var(--s-8);
		padding: 0 var(--s-4);
		border: 1px solid transparent;
		border-radius: var(--r-pill);
		background: var(--surface-2);
		color: var(--text);
		font: var(--t-subhead);
		font-weight: 600;
		cursor: pointer;
	}
	.pill:hover:not(:disabled) { background: var(--surface-3); }
	.pill:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.pill:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.pill :global(.ring) { animation: turn 1.2s linear infinite; }
	@keyframes turn { to { transform: rotate(1turn); } }
	@media (pointer: coarse) {
		.pill { min-height: var(--tap); }
		.p-open { display: inline-flex; align-items: center; min-height: var(--tap); }
	}
</style>
