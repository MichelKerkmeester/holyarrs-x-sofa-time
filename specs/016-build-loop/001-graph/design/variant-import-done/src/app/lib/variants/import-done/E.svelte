<script lang="ts">
	// Variant E: the statement bar. One quiet bar holds the tick, the title, the
	// done sentence and Undo import on one line, so the undo stands right beside
	// the statement of what changed. The counts stand as a wrapping row of pills
	// under the bar, and Go to Up next is the one primary button below them.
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

{#snippet pills()}
	<ul class="pills">
		{#each tiles as p (p.part)}
			<li class="pill"><strong>{partCount(p)}</strong>{' '}{partWords(p)}</li>
		{/each}
	</ul>
{/snippet}

{#if undone}
	<div class="statement">
		<div class="say">
			<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.undoneTitle')}</h1>
			<p class="line">{t('historyimport.undoneLine')}</p>
		</div>
	</div>
	<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
{:else if stopped}
	<div class="statement">
		<div class="say">
			<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.done.stopped')}</h1>
			<p class="line">{t('historyimport.done.stoppedNote')}</p>
		</div>
		{#if incoming}<Button variant="secondary" size="md" busy={busy} onclick={undo}>{t('historyimport.undoImport')}</Button>{/if}
	</div>
	{#if tiles.length}{@render pills()}{/if}
	{#if run.missing_failed > 0}<p class="err" role="alert">{counted('historyimport.done.missingFailed', run.missing_failed)}</p>{/if}
	<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
{:else if failed}
	<div class="statement">
		<div class="say">
			<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.failedTitle')}</h1>
			{#if run.error}<p class="line fail">{run.error}</p>{/if}
		</div>
		{#if incoming}<Button variant="secondary" size="md" busy={busy} onclick={undo}>{t('historyimport.undoImport')}</Button>{/if}
	</div>
	{#if tiles.length}{@render pills()}{/if}
	{#each partErrors as p (p.part)}<p class="err" role="alert">{t('historyimport.partError', { part: partLabel(p), error: p.error })}</p>{/each}
	<div class="actions">
		<Button variant="primary" size="lg" icon="refresh" onclick={() => onretry?.()}>{t('historyimport.tryAgain')}</Button>
	</div>
	<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
{:else}
	<div class="statement">
		<span class="tick" aria-hidden="true"><Icon name="check" size={18} /></span>
		<div class="say">
			<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.doneTitle')}</h1>
			<p class="line">{doneSentence(run, canManage)}</p>
		</div>
		<Button variant="secondary" size="md" busy={busy} onclick={undo}>{t('historyimport.undoImport')}</Button>
	</div>
	{@render pills()}
	{#if undated > 0}<p class="note">{counted('historyimport.undated', undated)}</p>{/if}
	{#if run.missing_failed > 0}<p class="err" role="alert">{counted('historyimport.done.missingFailed', run.missing_failed)}</p>{/if}
	{#each partErrors as p (p.part)}<p class="err" role="alert">{t('historyimport.partError', { part: partLabel(p), error: p.error })}</p>{/each}
	{#if openMatches > 0}<HelpCard {openMatches} {onchoose} />{/if}
	<div class="actions">
		<Button variant="primary" size="lg" href="/watch">{t('historyimport.goUpNext')}</Button>
	</div>
	<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
{/if}

<style>
	.statement {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--s-3);
		max-width: 80ch;
		margin: var(--s-4) 0 0;
		padding: var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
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
	.say {
		flex: 1 1 auto;
		min-width: 0;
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
		margin: var(--s-1) 0 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.line.fail {
		color: var(--fail-text);
	}
	.statement :global(.ui-btn) {
		flex: none;
		margin-inline-start: auto;
	}
	.pills {
		display: flex;
		flex-wrap: wrap;
		gap: var(--s-2);
		max-width: 80ch;
		margin: var(--s-4) 0 0;
		padding: 0;
		list-style: none;
	}
	.pill {
		display: inline-flex;
		align-items: baseline;
		gap: var(--s-1);
		max-width: 100%;
		padding: var(--s-1) var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-pill);
		background: var(--surface-1);
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.pill strong {
		color: var(--text);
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
		/* The tick and the statement share the first line, the undo takes the next. */
		.statement {
			align-items: flex-start;
		}
		.say {
			flex: 1 1 calc(100% - var(--s-8) - var(--s-3));
		}
		.statement :global(.ui-btn) {
			flex: 1 1 100%;
			margin-inline-start: 0;
		}
		.actions :global(.ui-btn) {
			flex: 1;
		}
	}
</style>
