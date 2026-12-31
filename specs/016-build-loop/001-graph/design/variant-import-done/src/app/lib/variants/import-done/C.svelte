<script lang="ts">
	// Variant C: one small card. The whole arrival stands in a single compact
	// card of limited width: the tick and the title, the done sentence, one quiet
	// count line, the notes, the help for open matches and both actions, all
	// inside the one card.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { stepUrl } from '#lib/historyimport/historyimport.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { counted, doneSentence, isFailed, isUndone, partCount, partErrorsOf, partLabel, partWords, somethingIn, stoppedTilesOf, tilesOf, undatedOf } from './facts.ts';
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

{#snippet counts()}
	<p class="counts">{#each tiles as p, i (p.part)}{#if i > 0}{' · '}{/if}<span class="seg"><strong>{partCount(p)}</strong>{' '}{partWords(p)}</span>{/each}</p>
{/snippet}

{#snippet notes()}
	{#if undated > 0}<p class="note">{counted('historyimport.undated', undated)}</p>{/if}
	{#if run.missing_failed > 0}<p class="err" role="alert">{counted('historyimport.done.missingFailed', run.missing_failed)}</p>{/if}
	{#each partErrors as p (p.part)}<p class="err" role="alert">{t('historyimport.partError', { part: partLabel(p), error: p.error })}</p>{/each}
{/snippet}

{#if undone}
	<div class="panel">
		<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.undoneTitle')}</h1>
		<p class="line">{t('historyimport.undoneLine')}</p>
		<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
	</div>
{:else if stopped}
	<div class="panel">
		<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.done.stopped')}</h1>
		<p class="line">{t('historyimport.done.stoppedNote')}</p>
		{#if tiles.length}{@render counts()}{/if}
		{#if run.missing_failed > 0}<p class="err" role="alert">{counted('historyimport.done.missingFailed', run.missing_failed)}</p>{/if}
		{#if incoming}
			<div class="actions">
				<Button variant="secondary" size="lg" busy={busy} onclick={undo}>{t('historyimport.undoImport')}</Button>
			</div>
		{/if}
		<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
	</div>
{:else if failed}
	<div class="panel">
		<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.failedTitle')}</h1>
		{#if run.error}<p class="line fail">{run.error}</p>{/if}
		{#if tiles.length}{@render counts()}{/if}
		{#each partErrors as p (p.part)}<p class="err" role="alert">{t('historyimport.partError', { part: partLabel(p), error: p.error })}</p>{/each}
		<div class="actions">
			<Button variant="primary" size="lg" icon="refresh" onclick={() => onretry?.()}>{t('historyimport.tryAgain')}</Button>
			{#if incoming}<Button variant="secondary" size="lg" busy={busy} onclick={undo}>{t('historyimport.undoImport')}</Button>{/if}
		</div>
		<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
	</div>
{:else}
	<div class="panel">
		<div class="head">
			<span class="tick" aria-hidden="true"><Icon name="check" size={18} /></span>
			<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.doneTitle')}</h1>
		</div>
		<p class="line">{doneSentence(run, canManage)}</p>
		{@render counts()}
		{@render notes()}
		{#if openMatches > 0}
			<section class="help">
				<h2>{counted('historyimport.needHelp', openMatches)}</h2>
				<p>{t('historyimport.moreThanOne')}</p>
				<Button variant="primary" size="md" onclick={() => onchoose?.()}>{t('historyimport.chooseMatches')}</Button>
			</section>
		{/if}
		<div class="actions">
			<Button variant="primary" size="lg" href="/watch">{t('historyimport.goUpNext')}</Button>
			<Button variant="secondary" size="lg" busy={busy} onclick={undo}>{t('historyimport.undoImport')}</Button>
		</div>
		<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
	</div>
{/if}

<style>
	.panel {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		max-width: 54ch;
		margin: var(--s-4) 0 0;
		padding: var(--s-5);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.head {
		display: flex;
		align-items: center;
		gap: var(--s-3);
	}
	.tick {
		flex: none;
		display: grid;
		place-items: center;
		width: var(--s-8);
		height: var(--s-8);
		border-radius: 50%;
		background: color-mix(in srgb, var(--ok) 15%, transparent);
		color: var(--ok-text);
	}
	.title {
		margin: 0;
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
	}
	.title:focus {
		outline: none;
	}
	.line {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-body);
	}
	.line.fail {
		color: var(--fail-text);
	}
	.counts {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-callout);
		line-height: var(--leading);
	}
	.counts strong {
		color: var(--text);
		font-weight: var(--weight-semibold);
		font-variant-numeric: tabular-nums;
	}
	/* A count phrase stays whole, so a line never breaks inside it. */
	.seg {
		display: inline-block;
	}
	.note {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.err {
		margin: 0;
		color: var(--fail-text);
		font: var(--t-callout);
	}
	.help {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--s-2);
		padding-block-start: var(--s-3);
		border-block-start: var(--border-w) solid var(--line);
	}
	.help h2 {
		margin: 0;
		font: var(--t-headline);
	}
	.help p {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--s-3);
		padding-block-start: var(--s-3);
		border-block-start: var(--border-w) solid var(--line);
	}
	.actions :global(.ui-btn) {
		flex: 1 1 auto;
	}
	.else {
		margin: 0;
		font: var(--t-callout);
	}
	.else a {
		color: var(--accent-text);
	}
</style>
