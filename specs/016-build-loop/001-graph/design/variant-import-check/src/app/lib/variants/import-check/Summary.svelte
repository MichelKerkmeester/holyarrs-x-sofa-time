<script lang="ts">
	// The summary of the check step, the same words in every form: what is ready
	// to bring in, the shield line, the one action and the keeps-checking line.
	// form bar names the chosen parts beside the action, form line says it in one
	// line for the top of the step, form list stands vertical with the counts.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import type { Check } from './check.svelte.ts';
	import type { CheckRow } from '#lib/historyimport/historyimport.ts';

	let { c, form = 'bar' }: { c: Check; form?: 'bar' | 'line' | 'list' } = $props();

	const chosenName = (r: CheckRow) => (r.part === 'watchlist' ? t('historyimport.watchlistAsList') : c.label(r.part));
	// The chosen parts by name only: their counts already stand on the parts.
	const names = $derived(c.chosen.map(chosenName).join(' · '));
	const shield = $derived(c.sendDownload ? t('historyimport.check.downloadsAfter') : t('historyimport.nothingDownloads'));
</script>

{#snippet action()}
	<div class="action">
		<Button variant="primary" size="lg" icon="download" full busy={c.ui.busy} disabled={!c.anyOn} onclick={c.start}>{t('historyimport.bringIn')}</Button>
	</div>
{/snippet}

{#snippet small()}
	<p class="shield"><Icon name="shield" size={16} />{shield}</p>
	{#if !c.isFile}<p class="keeps">{t('historyimport.keepsChecking', { source: c.name })}</p>{/if}
{/snippet}

<section class="sum {form}" aria-label={t('historyimport.readyTitle')}>
	{#if form === 'list'}
		<h2>{t('historyimport.readyTitle')}</h2>
		<ul>
			{#each c.chosen as r (r.part)}
				<li><Icon name="check" size={16} /><span class="name">{chosenName(r)}</span><span class="count">{c.num(r.count)}</span></li>
			{/each}
		</ul>
		{@render small()}
		{#if c.ui.error}<p class="fail" role="alert">{c.ui.error}</p>{/if}
		{@render action()}
	{:else}
		<div class="sumrow">
			<div class="words">
				{#if form === 'line'}
					<p class="one"><strong>{t('historyimport.readyTitle')}</strong> <span>{names}</span></p>
				{:else}
					<h2>{t('historyimport.readyTitle')}</h2>
					<p class="names">{names}</p>
					{@render small()}
				{/if}
				{#if c.ui.error}<p class="fail" role="alert">{c.ui.error}</p>{/if}
			</div>
			{@render action()}
		</div>
		{#if form === 'line'}<div class="under">{@render small()}</div>{/if}
	{/if}
</section>

<style>
	h2 { margin: 0; font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.sumrow { display: flex; flex-direction: column; gap: var(--s-4); }
	.words { flex: 1; min-width: 0; }
	.names { margin: var(--s-1) 0 0; color: var(--text); font: var(--t-callout); }
	.action { flex: none; }
	.shield { display: flex; align-items: flex-start; gap: var(--s-2); margin: var(--s-3) 0 0; color: var(--text-muted); font: var(--t-callout); }
	.shield :global(.icon) { flex: none; margin-top: calc(var(--s-1) / 2); }
	.keeps { margin: var(--s-2) 0 0; color: var(--text-muted); font: var(--t-subhead); }
	.fail { margin: var(--s-3) 0 0; color: var(--fail-text); font: var(--t-callout); }

	.line .sumrow { padding: var(--s-3); border: var(--border-w) solid var(--line-strong); border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--shadow-card); }
	.one { margin: 0; color: var(--text-muted); font: var(--t-callout); }
	.one strong { color: var(--text); font: var(--t-headline); margin-inline-end: var(--s-2); }
	.under { padding-inline: var(--s-3); }

	ul { margin: var(--s-3) 0 0; padding: 0; list-style: none; display: grid; gap: var(--s-2); }
	li { display: flex; align-items: center; gap: var(--s-2); color: var(--ok-text); font: var(--t-callout); }
	.name { color: var(--text); }
	.count { margin-inline-start: auto; color: var(--text); font-variant-numeric: tabular-nums; }
	.list .shield { padding-top: var(--s-3); box-shadow: inset 0 1px 0 var(--line); }
	.list .action { margin-top: var(--s-4); }

	@container (min-width: 620px) {
		.sumrow { flex-direction: row; align-items: center; gap: var(--s-5); }
		.line .sumrow { padding-inline-start: var(--s-4); }
	}
</style>
