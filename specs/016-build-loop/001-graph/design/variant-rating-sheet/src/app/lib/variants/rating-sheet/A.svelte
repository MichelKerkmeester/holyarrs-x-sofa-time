<script lang="ts">
	import Scale from './Scale.svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import RatingShell from './RatingShell.svelte';
	import SeasonMenu from './SeasonMenu.svelte';
	import SeasonPills from './SeasonPills.svelte';
	import NoteField from './NoteField.svelte';
	import type { RatingSheetProps, SheetView } from './types.ts';

	let { open = $bindable(false), ...rest }: RatingSheetProps = $props();

</script>

<RatingShell bind:open {...rest}>
	{#snippet children(view: SheetView)}
		{#if view.seasonRows.length > 2}
			<SeasonMenu {view} />
		{:else}
			<SeasonPills {view} />
		{/if}

		<p class="readout">
			{#if view.score}
				<span class="num">{view.score}</span>
				<span class="word">{t(`requests.ratingSheet.word${view.score}`)}</span>
			{:else}
				<span class="hintline">{t('requests.ratingSheet.pickScore')}</span>
			{/if}
		</p>

		<Scale {view}>
			{#each view.scores as n (n)}
				<span class="step" class:filled={n <= (view.score ?? 0)} class:current={n === view.score} aria-hidden="true">
					<span class="bar" style:block-size="calc(var(--s-3) + var(--s-1) * {n})"></span>
					{n}
				</span>
			{/each}
		</Scale>

		<div class="note"><NoteField {view} /></div>
	{/snippet}

	{#snippet loading()}
		<div class="wait" role="status" aria-label={t('ui.pageLoader.loading')}>
			<Skeleton shape="line" width="38%" />
			<Skeleton shape="block" height="var(--tap)" />
			<Skeleton shape="line" width="24%" />
			<Skeleton shape="block" height="var(--s-16)" />
		</div>
	{/snippet}
</RatingShell>

<style>
	.readout { display: flex; align-items: center; justify-content: center; gap: var(--s-2); min-block-size: var(--s-10); margin: 0 0 var(--s-2); text-align: center; }
	.num { color: var(--text); font: var(--t-title1); letter-spacing: var(--t-title1-track); font-variant-numeric: tabular-nums; }
	.word { color: var(--accent-text); font: var(--t-headline); font-weight: var(--weight-semibold); }
	.hintline { color: var(--text-muted); font: var(--t-callout); }
	.step { display: grid; justify-items: center; gap: var(--s-2); color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.bar { inline-size: 72%; background: var(--surface-3); border-radius: var(--r-sm); }
	.filled .bar { background: var(--accent); }
	.current { color: var(--accent-text); font-weight: var(--weight-bold); }
	.current .bar { outline: var(--border-w) solid var(--accent); outline-offset: calc(2 * var(--border-w)); }
	.note { margin-block-start: var(--s-5); }
	.wait { display: grid; gap: var(--s-3); }
</style>
