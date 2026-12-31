<script lang="ts">
	// Form A, star scale. The ten scores become ten stars that fill up to the
	// picked one, the chosen word sits centered under them, and the poster
	// sits centered above the question, so the whole answer is one glance.
	// The sheet that serves both moments stays, only the scale changes.
	import Sheet from '#lib/ui/Sheet.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Panel from './Panel.svelte';
	import NoteField from './NoteField.svelte';
	import PromptActions from './PromptActions.svelte';
	import WaitShapes from './WaitShapes.svelte';
	import FormError from './FormError.svelte';
	import type { RatingPromptProps } from './types.ts';

	let { open = $bindable(true), ...p }: RatingPromptProps = $props();

	// A sheet announces the question and the finished line itself; the drawn
	// lines stay hidden from screen readers there, not on the part page.
	const quiet = $derived(!p.inline);
	const word = (n: number) => t(`requests.ratingSheet.word${n}`);
</script>

{#snippet head()}
	<div class="ahead">
		<span class="ax"><IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="sm" tooltip={false} onclick={() => p.onclose()} data-testid="prompt-close" /></span>
		<span class="aposter"><Poster src={p.poster} name={p.name} /></span>
		<span class="adone" aria-hidden={quiet ? 'true' : undefined}><Icon name="check" size={16} />{p.finished}</span>
		<h2 class="aquestion" aria-hidden={quiet ? 'true' : undefined}>{p.question}</h2>
	</div>
{/snippet}

{#snippet scale()}
	<p class="alabel" id="a-score-label">{t('requests.ratingSheet.pickScore')}</p>
	<div class="astars" class:phone={p.phone} role="group" aria-labelledby="a-score-label">
		{#each [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as n (n)}
			<button
				type="button"
				class="star"
				class:on={p.score !== undefined && n <= p.score}
				aria-pressed={p.score === n}
				aria-label={t('requests.ratingSheet.chosen', { n, word: word(n) })}
				onclick={() => p.onpick(n)}
				data-testid="score-{n}"
			>
				<Icon name="star" size={26} />
			</button>
		{/each}
	</div>
	<p class="areadback">{#if p.score}{t('requests.ratingSheet.chosen', { n: p.score, word: word(p.score) })}{/if}</p>
{/snippet}

{#snippet body()}
	{@render head()}
	{#if p.readFailed}
		<FormError text={t('requests.ratingSheet.loadFailed')} />
	{:else if p.reading}
		<WaitShapes phone={p.phone} />
	{:else}
		{@render scale()}
		<NoteField id="a-note" note={p.note} onnote={p.onnote} />
		<FormError text={p.saveFailed ? t('requests.ratingSheet.saveFailed') : ''} detail={p.detail} />
	{/if}
{/snippet}

{#snippet actions()}
	<PromptActions reading={p.reading} readFailed={p.readFailed} score={p.score} busy={p.busy} onsave={p.onsave} onretry={p.onretry} onclose={p.onclose} />
{/snippet}

{#if p.inline}
	<Panel>
		<div class="abody" data-testid="rating-prompt">{@render body()}</div>
		<div class="aacts">{@render actions()}</div>
	</Panel>
{:else}
	<Sheet bind:open title={p.question} description={p.finished} size="sm" placement="auto" keepTyped hideTitle onclose={() => p.onclose()}>
		<div class="abody" data-testid="rating-prompt">{@render body()}</div>
		{#snippet footer()}{@render actions()}{/snippet}
	</Sheet>
{/if}

<style>
	.abody { display: grid; gap: var(--s-4); min-width: 0; }
	.aacts { margin-block-start: var(--s-4); }
	.ahead { position: relative; display: grid; justify-items: center; gap: var(--s-2); text-align: center; padding-block-start: var(--s-2); }
	.ax { position: absolute; top: 0; inset-inline-end: 0; }
	.aposter { width: 96px; }
	.adone { display: inline-flex; align-items: center; gap: var(--s-1); color: var(--ok-text); font: var(--t-callout); }
	.aquestion { margin: 0; max-width: 30ch; color: var(--text); font: var(--t-title3); letter-spacing: var(--t-title3-track); overflow-wrap: anywhere; }
	.alabel { margin: 0; text-align: center; color: var(--text-muted); font: var(--t-callout); font-weight: 600; }
	.astars { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: var(--s-1); }
	.astars.phone { grid-template-columns: repeat(5, minmax(0, 1fr)); }
	.star {
		display: grid;
		place-items: center;
		min-height: var(--tap);
		padding: 0;
		border: 0;
		background: none;
		color: var(--text-faint);
		cursor: pointer;
	}
	.star:hover { color: var(--text-muted); }
	.star.on { color: var(--accent-text); }
	.star.on :global(svg) { fill: currentColor; }
	.areadback { margin: 0; min-height: 1.5em; text-align: center; color: var(--accent-text); font: var(--t-headline); font-weight: 700; }
</style>
