<script lang="ts">
	// Variant A: the counts as one sentence. No tiles and no cards: the numbers
	// stand in semibold inside one wrapping sentence under the done line, and
	// the actions share one row below it.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { stepUrl } from '#lib/historyimport/historyimport.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import HelpCard from './HelpCard.svelte';
	import { counted, doneSentence, isFailed, isUndone, partCount, partErrorsOf, partLabel, partWords, somethingIn, stoppedTilesOf, tilesOf, undatedOf } from './facts.ts';
	import { askUndo, postUndo } from './undo.ts';
	import type { ImportDoneProps } from './types.ts';

	let { run, openMatches = 0, canManage, onchoose, onretry, onundone }: ImportDoneProps = $props();

	const failed = $derived(isFailed(run));
	const undone = $derived(isUndone(run));
	const stopped = $derived(!!run.stopped_at && !failed && !undone);
	// The parts whose counts the sentence carries, per state, as the present view draws them.
	const tiles = $derived(stopped ? stoppedTilesOf(run) : tilesOf(run));
	const partErrors = $derived(partErrorsOf(run));
	const undated = $derived(undatedOf(run));
	const incoming = $derived(somethingIn(run));
	// The sentence: each count with its own words, joined the way a sentence joins.
	const segments = $derived(tiles.map((p, i) => ({ p, sep: i === 0 ? '' : i === tiles.length - 1 ? ` ${t('historyimport.and')} ` : ', ' })));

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

{#snippet sentence()}
	<p class="sentence">{#each segments as s (s.p.part)}<span>{s.sep}<strong>{partCount(s.p)}</strong>{' '}{partWords(s.p)}</span>{/each}</p>
{/snippet}

{#if undone}
	<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.undoneTitle')}</h1>
	<p class="line">{t('historyimport.undoneLine')}</p>
	<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
{:else if stopped}
	<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.done.stopped')}</h1>
	<p class="line">{t('historyimport.done.stoppedNote')}</p>
	{#if tiles.length}{@render sentence()}{/if}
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
	{#if tiles.length}{@render sentence()}{/if}
	{#each partErrors as p (p.part)}<p class="err" role="alert">{t('historyimport.partError', { part: partLabel(p), error: p.error })}</p>{/each}
	<div class="actions">
		<Button variant="primary" size="lg" icon="refresh" onclick={() => onretry?.()}>{t('historyimport.tryAgain')}</Button>
		{#if incoming}<Button variant="secondary" size="lg" busy={busy} onclick={undo}>{t('historyimport.undoImport')}</Button>{/if}
	</div>
	<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
{:else}
	<h1 class="title" tabindex="-1" data-step-heading><span class="tick" aria-hidden="true"><Icon name="check" size={20} /></span>{t('historyimport.doneTitle')}</h1>
	<p class="line">{doneSentence(run, canManage)}</p>
	{@render sentence()}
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
		display: flex;
		align-items: center;
		gap: var(--s-2);
		margin: var(--s-4) 0 0;
		font: var(--t-large-title);
		letter-spacing: var(--t-large-title-track);
	}
	.title:focus {
		outline: none;
	}
	.tick {
		flex: none;
		display: inline-flex;
		color: var(--ok-text);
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
	.sentence {
		margin: var(--s-4) 0 0;
		max-width: 62ch;
		font-family: var(--font-ui);
		font-size: var(--text-xl);
		font-weight: var(--weight-regular);
		line-height: var(--leading);
		letter-spacing: var(--tracking-body);
	}
	.sentence strong {
		font-weight: var(--weight-semibold);
		font-variant-numeric: tabular-nums;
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
