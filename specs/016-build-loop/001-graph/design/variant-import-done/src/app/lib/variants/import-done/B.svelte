<script lang="ts">
	// Variant B: one ledger card. A row per kind, the name on the start edge and
	// the count on the end edge, a hairline between the rows, so the counts read
	// like the settings lists of the app. The undone state keeps the card and
	// replaces its rows with one calm line.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { stepUrl, type ImportRunPart } from '#lib/historyimport/historyimport.ts';
	import Button from '#lib/ui/Button.svelte';
	import HelpCard from './HelpCard.svelte';
	import { counted, doneSentence, isFailed, isUndone, num, partCount, partErrorsOf, partLabel, somethingIn, stoppedTilesOf, tilesOf, undatedOf } from './facts.ts';
	import { askUndo, postUndo } from './undo.ts';
	import type { ImportDoneProps } from './types.ts';

	let { run, openMatches = 0, canManage, onchoose, onretry, onundone }: ImportDoneProps = $props();

	const failed = $derived(isFailed(run));
	const undone = $derived(isUndone(run));
	const stopped = $derived(!!run.stopped_at && !failed && !undone);
	const tiles = $derived(stopped ? stoppedTilesOf(run) : tilesOf(run));
	const partErrors = $derived(partErrorsOf(run));
	const undated = $derived(undatedOf(run));
	const incoming = $derived(somethingIn(run));

	// The count at the row end: episodes and movies keep their of-total grammar,
	// the rest stand as the number the row name already describes.
	const rowValue = (p: ImportRunPart) => (p.part === 'episodes' || p.part === 'movies' ? `${partCount(p)} ${t('historyimport.ofTotal', { total: num(p.total) })}` : partCount(p));

	let busy = $state(false);

	async function undo() {
		if (busy) return;
		if (!(await askUndo())) return;
		busy = true;
		try {
			onundone(await postUndo(run));
		} finally {
			busy = false;
		}
	}
</script>

{#snippet rows()}
	<ul class="ledger">
		{#each tiles as p (p.part)}
			<li class="entry">
				<span class="name">{partLabel(p)}</span>
				<span class="value">{rowValue(p)}</span>
			</li>
		{/each}
	</ul>
{/snippet}

{#if undone}
	<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.undoneTitle')}</h1>
	<div class="ledger">
		<p class="calm">{t('historyimport.undoneLine')}</p>
	</div>
	<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
{:else if stopped}
	<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.done.stopped')}</h1>
	<p class="line">{t('historyimport.done.stoppedNote')}</p>
	{#if tiles.length}{@render rows()}{/if}
	{#if run.missing_failed > 0}<p class="err" role="alert">{counted('historyimport.done.missingFailed', run.missing_failed)}</p>{/if}
	{#if incoming}
		<div class="actions">
			<Button variant="secondary" size="lg" busy={busy} onclick={undo}>{t('historyimport.undoImport')}</Button>
		</div>
	{/if}
	<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
{:else if failed}
	<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.failedTitle')}</h1>
	{#if run.error}<p class="line fail">{run.error}</p>{/if}
	{#if tiles.length}{@render rows()}{/if}
	{#each partErrors as p (p.part)}<p class="err" role="alert">{t('historyimport.partError', { part: partLabel(p), error: p.error })}</p>{/each}
	<div class="actions">
		<Button variant="primary" size="lg" icon="refresh" onclick={() => onretry?.()}>{t('historyimport.tryAgain')}</Button>
		{#if incoming}<Button variant="secondary" size="lg" busy={busy} onclick={undo}>{t('historyimport.undoImport')}</Button>{/if}
	</div>
	<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
{:else}
	<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.doneTitle')}</h1>
	<p class="line">{doneSentence(run, canManage)}</p>
	{@render rows()}
	{#if undated > 0}<p class="note">{counted('historyimport.undated', undated)}</p>{/if}
	{#if run.missing_failed > 0}<p class="err" role="alert">{counted('historyimport.done.missingFailed', run.missing_failed)}</p>{/if}
	{#each partErrors as p (p.part)}<p class="err" role="alert">{t('historyimport.partError', { part: partLabel(p), error: p.error })}</p>{/each}
	{#if openMatches > 0}<HelpCard {openMatches} {onchoose} />{/if}
	<div class="actions">
		<Button variant="primary" size="lg" href="/watch">{t('historyimport.goUpNext')}</Button>
		<Button variant="secondary" size="lg" busy={busy} onclick={undo}>{t('historyimport.undoImport')}</Button>
	</div>
	<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
{/if}

<style>
	.title {
		margin: var(--s-4) 0 0;
		font: var(--t-large-title);
		letter-spacing: var(--t-large-title-track);
	}
	.title:focus {
		outline: none;
	}
	.line {
		margin: var(--s-3) 0 0;
		max-width: 62ch;
		color: var(--text-muted);
		font: var(--t-body);
	}
	.line.fail {
		color: var(--fail-text);
	}
	.ledger {
		margin: var(--s-4) 0 0;
		max-width: 64ch;
		padding: var(--s-2) var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		list-style: none;
	}
	.entry {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--s-3);
		padding-block: var(--s-3);
	}
	.entry + .entry {
		border-block-start: var(--border-w) solid var(--line);
	}
	.name {
		min-width: 0;
		font: var(--t-body);
	}
	.value {
		flex: none;
		font: var(--t-headline);
		font-variant-numeric: tabular-nums;
		text-align: end;
	}
	.calm {
		margin: 0;
		padding-block: var(--s-3);
		color: var(--text-muted);
		font: var(--t-body);
	}
	.note {
		margin: var(--s-3) 0 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.err {
		margin: var(--s-3) 0 0;
		color: var(--fail-text);
		font: var(--t-callout);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--s-3);
		margin: var(--s-5) 0 0;
	}
	.else {
		margin: var(--s-4) 0 0;
		font: var(--t-callout);
	}
	.else a {
		color: var(--accent-text);
	}
	@media (max-width: 767px) {
		.actions :global(.ui-btn) {
			flex: 1;
		}
	}
</style>
