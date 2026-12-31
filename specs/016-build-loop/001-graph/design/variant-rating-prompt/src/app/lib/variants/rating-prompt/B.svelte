<script lang="ts">
	// Form B, one drag. One slider with ten stops answers the whole scale, and
	// the picked score shows as a big number with its word under it, so a drag
	// beats ten taps on a phone held in one hand. The readout follows the thumb
	// and lights up once a score is picked; Save score stays off until then.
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
	// The thumb rests mid scale until the person moves it; a picked score from
	// the host (a drawn state) moves it too.
	let live = $state(p.score ?? 5);
	$effect(() => {
		if (p.score !== undefined && p.score !== live) live = p.score;
	});

	function moved(e: Event) {
		const n = Number((e.currentTarget as HTMLInputElement).value);
		live = n;
		p.onpick(n);
	}
</script>

{#snippet body()}
	<PromptHead poster={p.poster} name={p.name} finished={p.finished} question={p.question} quiet={quiet} onclose={p.onclose} />
	{#if p.readFailed}
		<FormError text={t('requests.ratingSheet.loadFailed')} />
	{:else if p.reading}
		<WaitShapes phone={p.phone} />
	{:else}
		<div class="bbody">
			<p class="blabel" id="b-score-label">{t('requests.ratingSheet.pickScore')}</p>
			<div class="breadout">
				<span class="bnum" class:picked={p.score !== undefined}>{live}</span>
				<span class="bword" class:picked={p.score !== undefined}>{word(live)}</span>
			</div>
			<input
				type="range"
				class="bslider"
				min={1}
				max={10}
				step={1}
				value={live}
				oninput={moved}
				aria-labelledby="b-score-label"
				aria-valuetext={t('requests.ratingSheet.chosen', { n: live, word: word(live) })}
				data-testid="score-slider"
			/>
			<div class="bends" aria-hidden="true"><span>1</span><span>10</span></div>
		</div>
		<NoteField id="b-note" note={p.note} onnote={p.onnote} />
		<FormError text={p.saveFailed ? t('requests.ratingSheet.saveFailed') : ''} detail={p.detail} />
	{/if}
{/snippet}

{#snippet actions()}
	<PromptActions reading={p.reading} readFailed={p.readFailed} score={p.score} busy={p.busy} onsave={p.onsave} onretry={p.onretry} onclose={p.onclose} />
{/snippet}

{#if p.inline}
	<Panel>
		<div class="bwrap" data-testid="rating-prompt">{@render body()}</div>
		<div class="bacts">{@render actions()}</div>
	</Panel>
{:else}
	<Sheet bind:open title={p.question} description={p.finished} size="sm" placement="auto" keepTyped hideTitle onclose={() => p.onclose()}>
		<div class="bwrap" data-testid="rating-prompt">{@render body()}</div>
		{#snippet footer()}{@render actions()}{/snippet}
	</Sheet>
{/if}

<style>
	.bwrap { display: grid; gap: var(--s-4); min-width: 0; }
	.bacts { margin-block-start: var(--s-4); }
	.bbody { display: grid; gap: var(--s-2); justify-items: center; }
	.blabel { margin: 0; justify-self: start; color: var(--text); font: var(--t-callout); font-weight: 600; }
	.breadout { display: grid; justify-items: center; gap: var(--s-1); }
	.bnum { color: var(--text-faint); font: var(--t-title1); letter-spacing: var(--t-title1-track); font-variant-numeric: tabular-nums; }
	.bnum.picked { color: var(--text); }
	.bword { color: var(--text-faint); font: var(--t-headline); }
	.bword.picked { color: var(--accent-text); font-weight: 700; }
	.bslider { width: 100%; min-height: var(--tap); margin: 0; accent-color: var(--accent); cursor: pointer; }
	.bends { display: flex; justify-content: space-between; width: 100%; color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
</style>
