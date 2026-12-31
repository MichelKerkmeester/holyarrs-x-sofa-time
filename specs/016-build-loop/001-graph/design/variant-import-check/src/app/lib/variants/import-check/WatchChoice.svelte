<script lang="ts">
	// The Watchlist choice, the same words in every form: keep it as a list, or
	// download what is missing. form rows stacks two quiet radio rows, form cards
	// stands two wide cards. The second choice is disabled while its switch is off
	// or nothing is missing, and the choice then falls back to the first.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { Check } from './check.svelte.ts';

	let { c, form = 'rows' }: { c: Check; form?: 'rows' | 'cards' } = $props();
	const row = $derived(c.watchRow);
</script>

{#if c.watchOn && row}
	<section class="wl" aria-label={t('historyimport.watchlist.title')}>
		<div class="wlhead">
			<h2>{t('historyimport.watchlist.title')}</h2>
			<span class="wlcount">{c.counted('historyimport.watchlist.count', row.count)}</span>
		</div>
		<p class="wlnote">{t('historyimport.watchlist.note')}</p>
		<div class="opts" class:cards={form === 'cards'} role="radiogroup" aria-label={t('historyimport.watchlist.title')}>
			<label class="opt" class:picked={!c.sendDownload}>
				<input type="radio" name="hi-download-missing" checked={!c.sendDownload} onchange={() => (c.ui.download = false)} />
				<span class="dot" aria-hidden="true"></span>
				<span class="txt">
					<span class="title">{t('historyimport.watchlist.keep')}</span>
					<span class="sub"><span class="wide">{c.counted('historyimport.watchlist.keepSub', row.count)}</span><span class="short">{t('historyimport.watchlist.keepSubShort')}</span></span>
				</span>
			</label>
			<label class="opt" class:picked={c.sendDownload} class:off={c.secondOff}>
				<input type="radio" name="hi-download-missing" disabled={c.secondOff} checked={c.sendDownload} onchange={() => (c.ui.download = true)} />
				<span class="dot" aria-hidden="true"></span>
				<span class="txt">
					<span class="title">{t('historyimport.watchlist.download')}</span>
					{#if !c.secondOff || row.missing}
						<span class="sub">{c.canManage ? c.counted('historyimport.watchlist.downloadSub', row.missing ?? 0) : c.counted('historyimport.watchlist.askSub', row.missing ?? 0)}</span>
					{/if}
				</span>
			</label>
		</div>
	</section>
{/if}

<style>
	.wlhead { display: flex; align-items: baseline; justify-content: space-between; gap: var(--s-3); }
	.wlhead h2 { margin: 0; font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.wlcount { display: none; color: var(--text-muted); font: var(--t-callout); font-variant-numeric: tabular-nums; }
	.wlnote { margin: var(--s-2) 0 0; max-width: 62ch; color: var(--text-muted); font: var(--t-body); }
	.opts { display: grid; gap: var(--s-2); margin: var(--s-3) 0 0; }
	.opts.cards { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s-3); }
	.opt { position: relative; display: flex; align-items: flex-start; gap: var(--s-3); min-height: var(--tap); padding: var(--s-3); border-radius: var(--r-btn); cursor: pointer; transition: background var(--dur-fast) var(--ease-out); }
	.opt:hover { background: var(--surface-2); }
	.opt.picked { background: var(--accent-soft); }
	.opt.off { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.cards .opt { border: var(--border-w) solid var(--line); background: var(--surface-1); padding: var(--s-4); }
	.cards .opt:hover { border-color: var(--line-strong); }
	.cards .opt.picked { border-color: var(--accent); background: var(--accent-soft); }
	.opt input { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
	.opt.off input { cursor: not-allowed; }
	.opt:has(input:focus-visible) { box-shadow: var(--focus-ring); }
	.dot { flex: none; width: 20px; height: 20px; margin-top: calc(var(--s-1) / 4); border: 2px solid var(--text-muted); border-radius: 50%; box-sizing: border-box; }
	.opt.picked .dot { border-color: var(--accent); background: radial-gradient(circle, var(--accent) 0 45%, transparent 50%); }
	.txt { min-width: 0; }
	.title { display: block; color: var(--text); font: var(--t-headline); }
	.sub { display: block; margin-top: var(--s-1); color: var(--text-muted); font: var(--t-subhead); }
	.short { display: none; }
	@media (max-width: 767px) {
		.opts.cards { grid-template-columns: minmax(0, 1fr); }
		.wlcount { display: inline; }
		.wlnote { display: none; }
		.wide { display: none; }
		.short { display: inline; }
	}
</style>
