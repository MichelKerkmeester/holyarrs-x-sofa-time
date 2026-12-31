<script lang="ts">
	// Form E, art takeover. The question wears the title's poster as a banner
	// with the finished line and the question over the art, full screen on a
	// phone and a wide window on desktop, so the moment feels like the title
	// itself asking. The scale below the art is ten round number buttons.
	import Sheet from '#lib/ui/Sheet.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Panel from './Panel.svelte';
	import NoteField from './NoteField.svelte';
	import PromptActions from './PromptActions.svelte';
	import WaitShapes from './WaitShapes.svelte';
	import FormError from './FormError.svelte';
	import type { RatingPromptProps } from './types.ts';

	let { open = $bindable(true), ...p }: RatingPromptProps = $props();

	const quiet = $derived(!p.inline);
	const word = (n: number) => t(`requests.ratingSheet.word${n}`);
	// Poster draws only https or root-relative sources; the banner guards the same way.
	const art = $derived(!!p.poster && (p.poster.startsWith('https://') || p.poster.startsWith('/')));
	// The banner fills with the poster blurred and darkened and sits the sharp
	// copy whole inside it, so a tall poster never ends in a cut banner.
</script>

{#snippet head()}
	<div class="eart">
		{#if art}
			<img class="efill" src={p.poster} alt="" aria-hidden="true" />
			<img class="esharp" src={p.poster} alt="" />
		{:else}
			<ArtPlaceholder name={p.name} shape="wide" />
		{/if}
		<div class="escrim" aria-hidden="true"></div>
		<span class="ex"><IconButton icon="x" label={t('ui.sheet.close')} variant="glass" size="sm" tooltip={false} onclick={() => p.onclose()} data-testid="prompt-close" /></span>
		<div class="elines" aria-hidden={quiet ? 'true' : undefined}>
			<span class="edone"><Icon name="check" size={16} />{p.finished}</span>
			<h2 class="equestion">{p.question}</h2>
		</div>
	</div>
{/snippet}

{#snippet body()}
	{@render head()}
	{#if p.readFailed}
		<FormError text={t('requests.ratingSheet.loadFailed')} />
	{:else if p.reading}
		<WaitShapes phone={p.phone} />
	{:else}
		<div class="scoreline">
			<span class="lbl" id="e-score-label">{t('requests.ratingSheet.pickScore')}</span>
			{#if p.score}<span class="chosen">{t('requests.ratingSheet.chosen', { n: p.score, word: word(p.score) })}</span>{/if}
		</div>
		<div class="rounds" class:phone={p.phone} role="group" aria-labelledby="e-score-label">
			{#each [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as n (n)}
				<button type="button" class="round" class:on={p.score === n} aria-pressed={p.score === n} onclick={() => p.onpick(n)} data-testid="score-{n}">{n}</button>
			{/each}
		</div>
		<NoteField id="e-note" note={p.note} onnote={p.onnote} />
		<FormError text={p.saveFailed ? t('requests.ratingSheet.saveFailed') : ''} detail={p.detail} />
	{/if}
{/snippet}

{#snippet actions()}
	<PromptActions reading={p.reading} readFailed={p.readFailed} score={p.score} busy={p.busy} onsave={p.onsave} onretry={p.onretry} onclose={p.onclose} />
{/snippet}

{#if p.inline}
	<Panel>
		<div class="ewrap" data-testid="rating-prompt">{@render body()}</div>
		<div class="eacts">{@render actions()}</div>
	</Panel>
{:else}
	<Sheet bind:open title={p.question} description={p.finished} size={p.phone ? 'sm' : 'md'} placement={p.phone ? 'full' : 'center'} keepTyped hideTitle onclose={() => p.onclose()}>
		<div class="ewrap" class:full={!p.inline && p.phone} data-testid="rating-prompt">{@render body()}</div>
		{#snippet footer()}{@render actions()}{/snippet}
	</Sheet>
{/if}

<style>
	.ewrap { display: grid; gap: var(--s-4); min-width: 0; }
	/* Full screen on a phone: the banner takes the height the form does not
	   need, so no empty half of the screen stands beside the art. */
	.ewrap.full { display: flex; flex-direction: column; flex: 1; }
	.ewrap.full .eart { flex: 1; aspect-ratio: auto; min-height: calc(var(--s-16) * 5); }
	.eacts { margin-block-start: var(--s-4); }
	.eart { position: relative; aspect-ratio: var(--wide-ratio); border-radius: var(--r-card); overflow: hidden; background: var(--surface-2); }
	.efill { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: blur(28px) saturate(1.2) brightness(0.72); transform: scale(1.15); }
	.esharp { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
	.escrim { position: absolute; inset: 0; background: linear-gradient(to top, var(--on-art-scrim) 0%, var(--on-art-scrim-mid) 55%, var(--on-art-scrim-none) 100%); }
	.ex { position: absolute; top: var(--s-2); inset-inline-end: var(--s-2); }
	.elines { position: absolute; inset-inline: 0; bottom: 0; display: grid; gap: var(--s-1); padding: var(--s-4); }
	.edone { display: inline-flex; align-items: center; gap: var(--s-1); color: var(--ok-on-art); font: var(--t-callout); }
	.equestion { margin: 0; color: var(--on-art); font: var(--t-title3); letter-spacing: var(--t-title3-track); overflow-wrap: anywhere; }
	.scoreline { display: flex; align-items: baseline; justify-content: space-between; gap: var(--s-3); }
	.lbl { color: var(--text); font: var(--t-callout); font-weight: 600; }
	.chosen { color: var(--accent-text); font: var(--t-callout); font-weight: 700; }
	.rounds { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: var(--s-2); }
	.rounds.phone { grid-template-columns: repeat(5, minmax(0, 1fr)); }
	.round {
		width: var(--tap);
		height: var(--tap);
		justify-self: center;
		padding: 0;
		border: var(--border-w) solid var(--line);
		border-radius: 50%;
		background: var(--surface-2);
		color: var(--text);
		font: var(--t-headline);
		font-variant-numeric: tabular-nums;
		cursor: pointer;
	}
	.round:hover:not(.on) { background: var(--surface-3); }
	.round.on { border-color: var(--accent-fill); background: var(--accent-fill); color: var(--text-on-red); font-weight: 700; }
</style>
