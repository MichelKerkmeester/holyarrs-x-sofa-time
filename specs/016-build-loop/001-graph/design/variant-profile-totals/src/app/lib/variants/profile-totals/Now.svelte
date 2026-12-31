<script lang="ts">
	// The present form: three equal columns, a number over its label, all at
	// the same weight, with the estimate tucked into the time label.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { totalTimeWords } from '#lib/profile/profile-totals.ts';
	import Shell from './Shell.svelte';
	import type { ProfileTotalsProps } from './types.ts';

	let { totals, failed = false, onretry, empty = null }: ProfileTotalsProps = $props();
</script>

<Shell {totals} {failed} {onretry} {empty}>
	{#snippet loaded(data)}
		<ul class="tiles">
			<li><b>{data.episodes.toLocaleString()}</b><span>{t('profile.stats.episodes')}</span></li>
			<li><b>{data.movies.toLocaleString()}</b><span>{t('profile.stats.movies')}</span></li>
			<li><b>{totalTimeWords(data.minutes)}</b><span>{t('profile.stats.time')} <em>{t('profile.stats.estimate')}</em></span></li>
		</ul>
	{/snippet}
	{#snippet skeleton()}
		<ul class="tiles" aria-hidden="true">
			<li><Skeleton width="var(--s-16)" height="var(--s-6)" /><Skeleton width="var(--s-12)" height="var(--s-4)" /></li>
			<li><Skeleton width="var(--s-16)" height="var(--s-6)" /><Skeleton width="var(--s-12)" height="var(--s-4)" /></li>
			<li><Skeleton width="var(--s-16)" height="var(--s-6)" /><Skeleton width="var(--s-16)" height="var(--s-8)" /></li>
		</ul>
	{/snippet}
</Shell>

<style>
	.tiles {
		display: flex;
		gap: var(--s-4);
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.tiles li {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		align-items: center;
		text-align: center;
	}
	.tiles b {
		font: var(--t-title2);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.tiles span {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.tiles em {
		font-style: normal;
	}
</style>
