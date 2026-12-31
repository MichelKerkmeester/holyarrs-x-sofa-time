<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import SeasonMenu from './SeasonMenu.svelte';
	import RatingShell from './RatingShell.svelte';
	import NoteField from './NoteField.svelte';
	import type { RatingSheetProps, SheetView } from './types.ts';

	let { open = $bindable(false), ...rest }: RatingSheetProps = $props();
</script>

<RatingShell bind:open {...rest}>
	{#snippet children(view: SheetView)}
		{#if view.hasChoice && view.seasonRows.length <= 2}
			<p class="label">{t('requests.ratingSheet.scoreFor')}</p>
			<div class="seasons" role="group" aria-label={t('requests.ratingSheet.scoreFor')}>
				{#each [0, ...view.seasonRows.map(r => r.season)] as season (season)}
					<button type="button" class="season" aria-pressed={view.cur === season} onclick={() => view.pick(season)}>
						{season ? t('requests.ratingSheet.season', { n: season }) : t('requests.ratingSheet.wholeShow')}
						<span class="saved"><Icon name="heart" size={16} />{view.scoreAt(season) ?? t('requests.ratingSheet.empty')}</span>
					</button>
				{/each}
			</div>
		{:else}
			<SeasonMenu {view} />
		{/if}

		<div class="label" aria-live="polite">
			{t('requests.ratingSheet.pickScore')}
			{#if view.score}
				<strong>{t('requests.ratingSheet.chosen', { n: view.score, word: t(`requests.ratingSheet.word${view.score}`) })}</strong>
			{/if}
		</div>
		<div class="pad" role="group" aria-label={t('requests.ratingSheet.pickScore')}>
			{#each view.scores as n (n)}
				<button type="button" class="key" aria-pressed={view.score === n}
					aria-label={t('requests.ratingSheet.chosen', { n, word: t(`requests.ratingSheet.word${n}`) })}
					onclick={() => view.choose(n)}>{n}</button>
			{/each}
		</div>
		<NoteField {view} />
	{/snippet}
</RatingShell>

<style>
	.label { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--s-1); margin: 0 0 var(--s-2); font: var(--t-callout); font-weight: var(--weight-semibold); }
	strong { color: var(--accent-text); }
	.seasons, .pad { display: grid; margin-block-end: var(--s-5); }
	.seasons { grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); border-block-end: var(--border-w) solid var(--line); }
	button { min-block-size: var(--tap); cursor: pointer; color: var(--text); border: none; font-variant-numeric: tabular-nums; }
	.season { display: grid; grid-template-rows: 1fr auto; align-items: center; gap: var(--s-1); padding: var(--s-2) var(--s-1); background: transparent; font: var(--t-footnote); font-weight: var(--weight-semibold); overflow-wrap: anywhere; }
	.saved { display: flex; align-items: center; justify-content: center; gap: var(--s-1); color: var(--text-muted); }
	.season[aria-pressed=true] { box-shadow: inset 0 calc(-2 * var(--border-w)) var(--accent); }
	.season[aria-pressed=true] .saved { color: var(--accent-text); }
	.saved :global(svg) { fill: currentColor; }
	.pad { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: var(--border-w); background: var(--line); border: var(--border-w) solid var(--line); border-radius: var(--r-card); overflow: hidden; }
	.key { padding: 0; background: var(--surface-2); font: var(--t-title3); min-block-size: var(--s-12); }
	button:hover { background: var(--surface-3); }
	.key[aria-pressed=true] { color: var(--text-on-red); background: var(--accent-fill); }
	.key:focus-visible { outline: calc(2 * var(--border-w)) solid currentColor; outline-offset: calc(-1 * var(--s-1)); }
</style>
