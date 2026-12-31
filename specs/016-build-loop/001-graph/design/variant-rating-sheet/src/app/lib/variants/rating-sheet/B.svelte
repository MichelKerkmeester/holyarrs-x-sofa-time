<script lang="ts">
	import Scale from './Scale.svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import RatingShell from './RatingShell.svelte';
	import SeasonMenu from './SeasonMenu.svelte';
	import NoteField from './NoteField.svelte';
	import type { RatingSheetProps, SheetView } from './types.ts';

	let { open = $bindable(false), inline = false, ...rest }: RatingSheetProps = $props();

	const STAR = 48;

	// Star k carries the scores 2k-1 and 2k; its fill is the share of those two picked.
	const fillOf = (score: number | undefined, k: number) => (score ? Math.min(1, Math.max(0, (score - 2 * (k - 1)) / 2)) : 0);

</script>

<RatingShell bind:open {inline} {...rest}>
	{#snippet head(view: SheetView)}
		{#if view.prompt}
			<div class="qhead">
				<span class="qposter"><Poster src={view.prompt.poster} name={view.prompt.question} /></span>
				<span class="qdone"><Icon name="check" size={16} />{view.prompt.finished}</span>
				<h2 class="qquestion">{view.prompt.question}</h2>
				{#if !inline}
					<span class="qclose"><IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="lg" tooltip={false} onclick={view.close} data-testid="prompt-close" /></span>
				{/if}
			</div>
		{/if}
	{/snippet}

	{#snippet children(view: SheetView)}
		<SeasonMenu {view} />

		<Scale {view}>
			{#each [1, 2, 3, 4, 5] as k (k)}
				{@const f = fillOf(view.score, k)}
				<span class="star" aria-hidden="true">
					<span class="base"><Icon name="star" size={STAR} /></span>
					{#if f > 0}
						<span class="fill" class:half={f < 1}><Icon name="star" size={STAR} /></span>
					{/if}
				</span>
			{/each}
		</Scale>

		<p class="readout">
			{#if view.score}
				<span class="chosen">{t('requests.ratingSheet.chosen', { n: view.score, word: t(`requests.ratingSheet.word${view.score}`) })}</span>
			{:else}
				<span class="hintline">{t('requests.ratingSheet.pickScore')}</span>
			{/if}
		</p>

		<NoteField {view} />
	{/snippet}

	{#snippet loading()}
		<div class="wait" role="status" aria-label={t('ui.pageLoader.loading')}>
			<div class="skstars" aria-hidden="true">
				{#each [1, 2, 3, 4, 5] as k (k)}<Skeleton shape="circle" width="var(--s-12)" height="var(--s-12)" />{/each}
			</div>
			<Skeleton shape="line" width="34%" />
			<Skeleton shape="block" height="var(--s-16)" />
		</div>
	{/snippet}
</RatingShell>

<style>
	.qhead { position: relative; display: grid; justify-items: center; gap: var(--s-2); margin-bottom: var(--s-4); text-align: center; }
	.qposter { width: var(--s-16); }
	.qdone { display: inline-flex; align-items: center; gap: var(--s-1); color: var(--ok-text); font: var(--t-callout); }
	.qquestion { margin: 0; color: var(--text); font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.qclose { position: absolute; inset-block-start: 0; inset-inline-end: 0; }
	.star { position: relative; grid-column: span 2; justify-self: center; inline-size: min(100%, var(--s-16)); aspect-ratio: 1; color: var(--text-faint); }
	.star :global(svg) { width: 100%; height: 100%; }
	.base { position: absolute; inset: 0; }
	.fill { position: absolute; inset: 0; color: var(--accent); }
	.fill.half { clip-path: inset(0 50% 0 0); }
	.fill.half:dir(rtl) { clip-path: inset(0 0 0 50%); }
	.fill :global(svg) { fill: currentColor; }
	.readout { display: flex; justify-content: center; min-block-size: var(--s-6); margin: var(--s-2) 0 var(--s-5); text-align: center; }
	.chosen { color: var(--accent-text); font: var(--t-headline); font-weight: var(--weight-bold); }
	.hintline { color: var(--text-muted); font: var(--t-callout); }
	.wait { display: grid; gap: var(--s-3); justify-items: center; }
	.skstars { display: flex; justify-content: space-between; inline-size: 100%; }
</style>
