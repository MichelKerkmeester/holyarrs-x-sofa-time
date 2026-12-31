<script lang="ts">
	// Form C, inline card with one score bar. The question joins the page as a
	// closable card in the flow under the hero instead of covering it with a
	// scrim, and the ten scores sit in one joined bar with hairline dividers,
	// so the answer reads as a single scale and not as ten separate buttons.
	// Skip and the close button leave at once; Escape and a press outside
	// leave too, and a typed note asks first, the same rule the sheet keeps.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { ask, asking } from '#lib/ui/ask.svelte.ts';
	import PromptHead from './PromptHead.svelte';
	import NoteField from './NoteField.svelte';
	import PromptActions from './PromptActions.svelte';
	import WaitShapes from './WaitShapes.svelte';
	import FormError from './FormError.svelte';
	import type { RatingPromptProps } from './types.ts';

	let p: RatingPromptProps = $props();

	let root = $state<HTMLElement | null>(null);
	const word = (n: number) => t(`requests.ratingSheet.word${n}`);

	// Escape and a press outside ask first once a note is typed, like the
	// sheet does; while the leave question itself is open they leave it alone.
	async function leave() {
		if (asking.now) return;
		if (p.note) {
			const yes = await ask(t('ui.saveBar.leaveWithoutSaving'), { yes: t('ui.saveBar.leaveWithoutSaving2'), no: t('ui.saveBar.stay'), danger: true });
			if (!yes) return;
		}
		p.onclose();
	}

	function keydown(e: KeyboardEvent) {
		if (p.inline || e.key !== 'Escape') return;
		e.preventDefault();
		void leave();
	}

	function pointerdown(e: PointerEvent) {
		if (p.inline || asking.now) return;
		if (root && !root.contains(e.target as Node)) void leave();
	}
</script>

<svelte:window onkeydown={keydown} onpointerdown={pointerdown} />

<section class="ccard" bind:this={root} data-testid="rating-prompt">
	<div class="cbody">
		<PromptHead poster={p.poster} name={p.name} finished={p.finished} question={p.question} onclose={p.onclose} />
		{#if p.readFailed}
			<FormError text={t('requests.ratingSheet.loadFailed')} />
		{:else if p.reading}
			<WaitShapes phone={p.phone} />
		{:else}
			<div class="scoreline">
				<span class="lbl" id="c-score-label">{t('requests.ratingSheet.pickScore')}</span>
				{#if p.score}<span class="chosen">{t('requests.ratingSheet.chosen', { n: p.score, word: word(p.score) })}</span>{/if}
			</div>
			<div class="scorebar" class:phone={p.phone} role="group" aria-labelledby="c-score-label">
				{#each [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as n (n)}
					<button type="button" class="cell" class:on={p.score === n} aria-pressed={p.score === n} onclick={() => p.onpick(n)} data-testid="score-{n}">{n}</button>
				{/each}
			</div>
			<NoteField id="c-note" note={p.note} onnote={p.onnote} />
			<FormError text={p.saveFailed ? t('requests.ratingSheet.saveFailed') : ''} detail={p.detail} />
		{/if}
	</div>
	<div class="cacts">
		<PromptActions reading={p.reading} readFailed={p.readFailed} score={p.score} busy={p.busy} onsave={p.onsave} onretry={p.onretry} onclose={p.onclose} />
	</div>
</section>

<style>
	.ccard {
		background: var(--surface-1);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		padding: var(--s-4);
		color: var(--text);
		min-width: 0;
	}
	.cbody { display: grid; gap: var(--s-4); min-width: 0; }
	.cacts { margin-block-start: var(--s-4); }
	.scoreline { display: flex; align-items: baseline; justify-content: space-between; gap: var(--s-3); }
	.lbl { color: var(--text); font: var(--t-callout); font-weight: 600; }
	.chosen { color: var(--accent-text); font: var(--t-callout); font-weight: 700; }
	/* One strip: the frame and the dividers are the same hairline colour showing
		between the cells, so the scale reads as a single control. */
	.scorebar {
		display: grid;
		grid-template-columns: repeat(10, minmax(0, 1fr));
		gap: var(--border-w);
		padding: var(--border-w);
		border-radius: var(--r-btn);
		background: var(--line);
	}
	.scorebar.phone { grid-template-columns: repeat(5, minmax(0, 1fr)); }
	.cell {
		min-height: var(--tap);
		padding: 0;
		border: 0;
		background: var(--surface-2);
		color: var(--text);
		font: var(--t-headline);
		font-variant-numeric: tabular-nums;
		cursor: pointer;
	}
	/* The corner cells follow the frame curve, so no square corner pokes out
		and the focus ring still paints outside the bar. */
	.cell:first-child {
		border-start-start-radius: calc(var(--r-btn) - var(--border-w));
		border-end-start-radius: calc(var(--r-btn) - var(--border-w));
	}
	.cell:last-child {
		border-start-end-radius: calc(var(--r-btn) - var(--border-w));
		border-end-end-radius: calc(var(--r-btn) - var(--border-w));
	}
	.scorebar.phone .cell:first-child { border-end-start-radius: 0; }
	.scorebar.phone .cell:nth-child(5) { border-start-end-radius: calc(var(--r-btn) - var(--border-w)); }
	.scorebar.phone .cell:nth-child(6) { border-end-start-radius: calc(var(--r-btn) - var(--border-w)); }
	.scorebar.phone .cell:last-child { border-start-end-radius: 0; }
	.cell:hover:not(.on) { background: var(--surface-3); }
	.cell.on { background: var(--accent-fill); color: var(--text-on-red); font-weight: 700; }
</style>
