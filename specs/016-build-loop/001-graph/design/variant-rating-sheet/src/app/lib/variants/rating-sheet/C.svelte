<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import RatingShell from './RatingShell.svelte';
	import SeasonMenu from './SeasonMenu.svelte';
	import NoteField from './NoteField.svelte';
	import type { RatingSheetProps, SheetView } from './types.ts';

	let { open = $bindable(false), ...rest }: RatingSheetProps = $props();
</script>

<RatingShell bind:open {...rest}>
	{#snippet children(view: SheetView)}
		<SeasonMenu {view} />

		<div class="choices" role="group" aria-label={t('requests.ratingSheet.pickScore')}>
			{#each view.scores as n (n)}
				<button
					type="button"
					class="wchip"
					class:on={view.score === n}
					aria-pressed={view.score === n}
					aria-label={t('requests.ratingSheet.chosen', { n, word: t(`requests.ratingSheet.word${n}`) })}
					onclick={() => view.choose(n)}
				>
					<span class="w">{t(`requests.ratingSheet.word${n}`)}</span>
					<span class="num" aria-hidden="true">{n}</span>
				</button>
			{/each}
		</div>

		{#if !view.score}
			<p class="hintline">{t('requests.ratingSheet.pickScore')}</p>
		{/if}

		<NoteField {view} />
	{/snippet}

	{#snippet loading()}
		<div class="wait" role="status" aria-label={t('ui.pageLoader.loading')}>
			<div class="choices" aria-hidden="true">
				{#each Array(10) as _, i (i)}<Skeleton shape="block" width="100%" height="var(--tap)" />{/each}
			</div>
			<Skeleton shape="block" height="var(--s-16)" />
		</div>
	{/snippet}
</RatingShell>

<style>
	.choices { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(5, 1fr); grid-auto-flow: column; gap: var(--s-1); margin-bottom: var(--s-4); }
	.wchip {
		display: flex; justify-content: space-between; text-align: start; overflow-wrap: anywhere;
		align-items: center;
		gap: var(--s-2);
		min-block-size: var(--tap);
		padding: var(--s-1) var(--s-2);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-btn);
		background: var(--surface-2);
		color: var(--text);
		cursor: pointer;
	}
	.wchip:hover { border-color: var(--line-strong); }
	.w { font: var(--t-subhead); font-weight: var(--weight-semibold); }
	.num { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.wchip.on { border-color: var(--accent); background: var(--accent-fill); color: var(--text-on-red); }
	.wchip.on .num { color: inherit; }
	.wchip.on .w { font-weight: var(--weight-bold); }
	.hintline { margin: calc(-1 * var(--s-2)) 0 var(--s-4); text-align: center; color: var(--text-muted); font: var(--t-callout); }
	.wait { display: grid; gap: var(--s-3); }
</style>
