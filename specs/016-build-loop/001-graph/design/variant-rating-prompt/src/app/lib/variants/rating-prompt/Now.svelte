<script lang="ts">
	// The present form of the question, drawn from the same props as the five
	// variants so ?v=now shows today's design beside them: the head with the
	// poster, the finished line and the question, ten numbered pills, the note
	// and the actions. It draws inline on the part page; the real page keeps
	// the untouched RatingSheet for now.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Panel from './Panel.svelte';
	import PromptHead from './PromptHead.svelte';
	import NoteField from './NoteField.svelte';
	import PromptActions from './PromptActions.svelte';
	import WaitShapes from './WaitShapes.svelte';
	import FormError from './FormError.svelte';
	import type { RatingPromptProps } from './types.ts';

	let p: RatingPromptProps = $props();

	const word = (n: number) => t(`requests.ratingSheet.word${n}`);
</script>

<Panel>
	<div class="body" data-testid="rating-prompt">
		<PromptHead poster={p.poster} name={p.name} finished={p.finished} question={p.question} onclose={p.onclose} />
		{#if p.readFailed}
			<FormError text={t('requests.ratingSheet.loadFailed')} />
		{:else if p.reading}
			<WaitShapes phone={p.phone} />
		{:else}
			<div class="scoreline">
				<span class="lbl" id="now-score-label">{t('requests.ratingSheet.pickScore')}</span>
				{#if p.score}<span class="chosen">{t('requests.ratingSheet.chosen', { n: p.score, word: word(p.score) })}</span>{/if}
			</div>
			<div class="scores" class:phone={p.phone} role="group" aria-labelledby="now-score-label">
				{#each [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as n (n)}
					<button type="button" class="pick" class:on={p.score === n} aria-pressed={p.score === n} onclick={() => p.onpick(n)} data-testid="score-{n}">{n}</button>
				{/each}
			</div>
			<NoteField id="now-note" note={p.note} onnote={p.onnote} />
			<FormError text={p.saveFailed ? t('requests.ratingSheet.saveFailed') : ''} detail={p.detail} />
		{/if}
	</div>
	<div class="acts">
		<PromptActions reading={p.reading} readFailed={p.readFailed} score={p.score} busy={p.busy} onsave={p.onsave} onretry={p.onretry} onclose={p.onclose} />
	</div>
</Panel>

<style>
	.body { display: grid; gap: var(--s-4); min-width: 0; }
	.acts { margin-block-start: var(--s-4); }
	.scoreline { display: flex; align-items: baseline; justify-content: space-between; gap: var(--s-3); }
	.lbl { color: var(--text); font: var(--t-callout); font-weight: 600; }
	.chosen { color: var(--accent-text); font: var(--t-callout); font-weight: 700; }
	.scores { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: var(--s-2); }
	.scores.phone { grid-template-columns: repeat(5, minmax(0, 1fr)); }
	.pick {
		min-height: var(--tap);
		padding: 0;
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-pill);
		background: var(--surface-2);
		color: var(--text);
		font: var(--t-headline);
		font-variant-numeric: tabular-nums;
		cursor: pointer;
	}
	.pick.on { border-color: var(--accent); background: var(--accent-soft); color: var(--accent-text); font-weight: 700; }
	.pick:hover:not(.on) { background: var(--surface-3); }
</style>
