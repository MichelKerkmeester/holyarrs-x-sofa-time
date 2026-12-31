<script lang="ts">
	// Variant D: the step line. The guided flow stays visible as a line of steps
	// with ticks above the arrival, so a person who came back after leaving sees
	// where the flow ended. The counts stand as one inline row of stats with
	// hairline dividers, and the next action sits under them.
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
	const tiles = $derived(stopped ? stoppedTilesOf(run) : tilesOf(run));
	const partErrors = $derived(partErrorsOf(run));
	const undated = $derived(undatedOf(run));
	const incoming = $derived(somethingIn(run));

	// The steps of the guided flow, in their own words. A stopped run left the
	// last step unfinished, so it stands without its tick.
	const steps = $derived([
		{ word: t('historyimport.title'), done: true },
		{ word: t('historyimport.readyTitle'), done: true },
		{ word: t('historyimport.runTitle'), done: !stopped }
	]);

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

{#snippet stats()}
	<ul class="stats">
		{#each tiles as p (p.part)}
			<li class="stat">
				<strong>{partCount(p)}</strong>
				<span>{partWords(p)}</span>
			</li>
		{/each}
	</ul>
{/snippet}

{#if undone}
	<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.undoneTitle')}</h1>
	<p class="line">{t('historyimport.undoneLine')}</p>
	<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
{:else if stopped}
	<ol class="steps">
		{#each steps as s, i (i)}
			<li class="step" class:open={!s.done}>
				<span class="mark" aria-hidden="true">{#if s.done}<Icon name="check" size={13} />{/if}</span>
				<span class="word">{s.word}</span>
			</li>
		{/each}
	</ol>
	<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.done.stopped')}</h1>
	<p class="line">{t('historyimport.done.stoppedNote')}</p>
	{#if tiles.length}{@render stats()}{/if}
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
	{#if tiles.length}{@render stats()}{/if}
	{#each partErrors as p (p.part)}<p class="err" role="alert">{t('historyimport.partError', { part: partLabel(p), error: p.error })}</p>{/each}
	<div class="actions">
		<Button variant="primary" size="lg" icon="refresh" onclick={() => onretry?.()}>{t('historyimport.tryAgain')}</Button>
		{#if incoming}<Button variant="secondary" size="lg" busy={busy} onclick={undo}>{t('historyimport.undoImport')}</Button>{/if}
	</div>
	<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
{:else}
	<ol class="steps">
		{#each steps as s, i (i)}
			<li class="step">
				<span class="mark" aria-hidden="true"><Icon name="check" size={13} /></span>
				<span class="word">{s.word}</span>
			</li>
		{/each}
	</ol>
	<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.doneTitle')}</h1>
	<p class="line">{doneSentence(run, canManage)}</p>
	{@render stats()}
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
	.steps {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--s-2) var(--s-3);
		margin: var(--s-4) 0 0;
		padding: 0;
		list-style: none;
	}
	.step {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		min-width: 0;
	}
	.step + .step::before {
		content: '';
		flex: none;
		width: var(--s-5);
		height: var(--border-w);
		margin-inline-end: var(--s-1);
		background: var(--line);
	}
	.mark {
		flex: none;
		display: grid;
		place-items: center;
		width: var(--s-5);
		height: var(--s-5);
		border-radius: 50%;
		background: color-mix(in srgb, var(--ok) 15%, transparent);
		color: var(--ok-text);
	}
	.step.open .mark {
		background: var(--surface-2);
		color: var(--text-faint);
	}
	.word {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.title {
		margin: var(--s-3) 0 0;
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
	.stats {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--s-3) var(--s-5);
		margin: var(--s-4) 0 0;
		padding: 0;
		list-style: none;
	}
	.stat {
		display: flex;
		align-items: baseline;
		gap: var(--s-2);
		min-width: 0;
	}
	.stat strong {
		font: var(--t-title2);
		letter-spacing: var(--t-title2-track);
		font-variant-numeric: tabular-nums;
	}
	.stat span {
		color: var(--text-muted);
		font: var(--t-callout);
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
	@media (min-width: 768px) {
		.stat + .stat {
			padding-inline-start: var(--s-5);
			border-inline-start: var(--border-w) solid var(--line);
		}
	}
	@media (max-width: 767px) {
		.step + .step::before {
			display: none;
		}
		.actions :global(.ui-btn) {
			flex: 1;
		}
	}
</style>
