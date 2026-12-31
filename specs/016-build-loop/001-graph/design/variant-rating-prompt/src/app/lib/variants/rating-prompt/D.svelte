<script lang="ts">
	// Form D, word scale. The ten scores become ten word rows in two columns,
	// the number small beside each word, so the answer is picked by its word
	// rather than by its number. The chosen row fills soft red and the readback
	// line keeps the number and the word together.
	import Sheet from '#lib/ui/Sheet.svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Panel from './Panel.svelte';
	import PromptHead from './PromptHead.svelte';
	import NoteField from './NoteField.svelte';
	import PromptActions from './PromptActions.svelte';
	import WaitShapes from './WaitShapes.svelte';
	import FormError from './FormError.svelte';
	import type { RatingPromptProps } from './types.ts';

	let { open = $bindable(true), ...p }: RatingPromptProps = $props();

	const quiet = $derived(!p.inline);
	const word = (n: number) => t(`requests.ratingSheet.word${n}`);
</script>

{#snippet body()}
	<PromptHead poster={p.poster} name={p.name} finished={p.finished} question={p.question} quiet={quiet} onclose={p.onclose} />
	{#if p.readFailed}
		<FormError text={t('requests.ratingSheet.loadFailed')} />
	{:else if p.reading}
		<WaitShapes phone={p.phone} />
	{:else}
		<div class="scoreline">
			<span class="lbl" id="d-score-label">{t('requests.ratingSheet.pickScore')}</span>
			{#if p.score}<span class="chosen">{t('requests.ratingSheet.chosen', { n: p.score, word: word(p.score) })}</span>{/if}
		</div>
		<div class="words" role="group" aria-labelledby="d-score-label">
			{#each [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as n (n)}
				<button type="button" class="word" class:on={p.score === n} aria-pressed={p.score === n} onclick={() => p.onpick(n)} data-testid="score-{n}">
					<span class="w">{word(n)}</span>
					<span class="n">{n}</span>
				</button>
			{/each}
		</div>
		<NoteField id="d-note" note={p.note} onnote={p.onnote} />
		<FormError text={p.saveFailed ? t('requests.ratingSheet.saveFailed') : ''} detail={p.detail} />
	{/if}
{/snippet}

{#snippet actions()}
	<PromptActions reading={p.reading} readFailed={p.readFailed} score={p.score} busy={p.busy} onsave={p.onsave} onretry={p.onretry} onclose={p.onclose} />
{/snippet}

{#if p.inline}
	<Panel>
		<div class="dwrap" data-testid="rating-prompt">{@render body()}</div>
		<div class="dacts">{@render actions()}</div>
	</Panel>
{:else}
	<Sheet bind:open title={p.question} description={p.finished} size="sm" placement="auto" keepTyped hideTitle onclose={() => p.onclose()}>
		<div class="dwrap" data-testid="rating-prompt">{@render body()}</div>
		{#snippet footer()}{@render actions()}{/snippet}
	</Sheet>
{/if}

<style>
	.dwrap { display: grid; gap: var(--s-4); min-width: 0; }
	.dacts { margin-block-start: var(--s-4); }
	.scoreline { display: flex; align-items: baseline; justify-content: space-between; gap: var(--s-3); }
	.lbl { color: var(--text); font: var(--t-callout); font-weight: 600; }
	.chosen { color: var(--accent-text); font: var(--t-callout); font-weight: 700; }
	.words { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s-2); }
	.word {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-2);
		min-height: var(--tap);
		padding: var(--s-2) var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-btn);
		background: var(--surface-2);
		color: var(--text);
		font: var(--t-callout);
		font-weight: 600;
		text-align: start;
		cursor: pointer;
	}
	.word:hover:not(.on) { background: var(--surface-3); }
	.word.on { border-color: var(--accent); background: var(--accent-soft); color: var(--accent-text); }
	.w { min-width: 0; overflow-wrap: anywhere; }
	.n { flex: none; color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.word.on .n { color: var(--accent-text); font-weight: 700; }
</style>
