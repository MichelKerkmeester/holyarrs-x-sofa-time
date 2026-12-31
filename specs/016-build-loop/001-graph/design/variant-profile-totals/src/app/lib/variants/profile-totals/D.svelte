<script lang="ts">
	// Variant D, hairline grid: the two counts stand side by side as large
	// figures divided by a thin rule, and the time spans a band under a second
	// rule with its label beside the figure. Each kind of number keeps its own
	// place, and all three read at the same strength.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { totalTimeWords } from '#lib/profile/profile-totals.ts';
	import Shell from './Shell.svelte';
	import type { ProfileTotalsProps } from './types.ts';

	let { totals, failed = false, onretry, empty = null }: ProfileTotalsProps = $props();
</script>

<Shell {totals} {failed} {onretry} {empty}>
	{#snippet loaded(data)}
		<div class="grid">
			<div class="pair">
				<div class="cell"><b>{data.episodes.toLocaleString()}</b><span>{t('profile.stats.episodes')}</span></div>
				<div class="cell"><b>{data.movies.toLocaleString()}</b><span>{t('profile.stats.movies')}</span></div>
			</div>
			<div class="band">
				<b>{totalTimeWords(data.minutes)}</b>
				<span>{t('profile.stats.time')} <em>{t('profile.stats.estimate')}</em></span>
			</div>
		</div>
	{/snippet}
	{#snippet skeleton()}
		<div class="grid" aria-hidden="true">
			<div class="pair">
				<div class="cell"><Skeleton width="var(--s-10)" height="var(--s-8)" /><Skeleton width="var(--s-12)" /></div>
				<div class="cell"><Skeleton width="var(--s-10)" height="var(--s-8)" /><Skeleton width="var(--s-12)" /></div>
			</div>
			<div class="band"><Skeleton width="var(--s-16)" height="var(--s-8)" /><Skeleton width="var(--s-12)" /></div>
		</div>
	{/snippet}
</Shell>

<style>
	.grid {
		display: flex;
		flex-direction: column;
	}
	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
	}
	.cell {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
		padding-block: var(--s-2);
	}
	.cell + .cell {
		border-inline-start: var(--border-w) solid var(--line);
		padding-inline-start: var(--s-3);
	}
	.cell b {
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
		font-variant-numeric: tabular-nums;
	}
	.cell span {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.band {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: var(--s-1) var(--s-3);
		border-top: var(--border-w) solid var(--line);
		padding-block: var(--s-3) var(--s-2);
	}
	.band b {
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
		font-variant-numeric: tabular-nums;
	}
	.band span {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.band em {
		font-style: normal;
	}
</style>
