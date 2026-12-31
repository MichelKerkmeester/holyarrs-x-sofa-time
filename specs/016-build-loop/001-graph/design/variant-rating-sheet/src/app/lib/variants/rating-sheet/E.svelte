<script lang="ts">
	import Scale from './Scale.svelte';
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

		<div class="hero" aria-live="polite">
			<div class="answer">
				<svg class="meter" viewBox="0 0 100 100" aria-hidden="true">
					{#each view.scores as n (n)}
						<circle cx="50" cy="50" r="45" pathLength="100" stroke-dasharray="8 92"
							transform="rotate({-90 + (n - 1) * 36 + 3.6} 50 50)" class:lit={n <= (view.score ?? 0)} />
					{/each}
				</svg>
				<span class="num" class:empty={!view.score}>{view.score ?? t('requests.ratingSheet.empty')}</span>
			</div>
			<div class="caption">
				<span>{t('requests.ratingSheet.pickScore')}</span>
				{#if view.score}
					<strong>{t(`requests.ratingSheet.word${view.score}`)}</strong>
				{/if}
			</div>
		</div>

		<Scale {view}>
			{#each view.scores as n (n)}
				<span class="mark" class:on={view.score === n} aria-hidden="true">{n}</span>
			{/each}
		</Scale>
		<div class="note"><NoteField {view} /></div>
	{/snippet}

	{#snippet loading()}
		<div class="wait" role="status" aria-label={t('ui.pageLoader.loading')}>
			<Skeleton shape="line" width="34%" />
			<Skeleton shape="block" height="var(--s-12)" />
			<Skeleton shape="line" height="var(--tap)" />
			<Skeleton shape="block" height="var(--s-16)" />
		</div>
	{/snippet}
</RatingShell>

<style>
	.hero { display: flex; align-items: center; justify-content: center; gap: var(--s-4); margin-block-end: var(--s-3); }
	.answer { position: relative; display: grid; place-items: center; flex: none; inline-size: calc(var(--s-10) * 2); aspect-ratio: 1; }
	.meter { position: absolute; inset: 0; width: 100%; fill: none; stroke: var(--surface-3); stroke-width: 6; }
	.meter:dir(rtl) { transform: scaleX(-1); }
	.lit { stroke: var(--accent); }
	.num { font: var(--t-large-title); letter-spacing: var(--t-large-title-track); font-variant-numeric: tabular-nums; }
	.empty { color: var(--text-muted); }
	.caption { display: grid; gap: var(--s-1); font: var(--t-callout); color: var(--text-muted); }
	.caption strong { color: var(--accent-text); font: var(--t-title3); }
	.mark { align-self: stretch; display: grid; place-items: center; color: var(--text-muted); font: var(--t-callout); font-weight: var(--weight-semibold); font-variant-numeric: tabular-nums; background: var(--surface-2); }
	.mark:first-child { border-start-start-radius: var(--r-btn); border-end-start-radius: var(--r-btn); }
	.mark:last-child { border-start-end-radius: var(--r-btn); border-end-end-radius: var(--r-btn); }
	.mark.on { color: var(--accent-text); background: var(--accent-soft); box-shadow: inset 0 calc(-1 * var(--s-1)) var(--accent); }
	.note { margin-block-start: var(--s-5); }
	.wait { display: grid; gap: var(--s-3); justify-items: center; }
</style>
