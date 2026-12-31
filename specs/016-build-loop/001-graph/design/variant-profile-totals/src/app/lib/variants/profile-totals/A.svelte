<script lang="ts">
	// Variant A, calm rows: each total is one row with its label at the start
	// and its count at the end, hairlines between the rows. The block reads
	// like the lists around it instead of a dashboard panel. The estimate
	// stands beside the words it belongs to, quiet and readable.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { totalTimeWords } from '#lib/profile/profile-totals.ts';
	import Shell from './Shell.svelte';
	import type { ProfileTotalsProps } from './types.ts';

	let { totals, failed = false, onretry, empty = null }: ProfileTotalsProps = $props();
</script>

<Shell {totals} {failed} {onretry} {empty}>
	{#snippet loaded(data)}
		<ul class="ledger">
			<li><span>{t('profile.stats.episodes')}</span><b>{data.episodes.toLocaleString()}</b></li>
			<li><span>{t('profile.stats.movies')}</span><b>{data.movies.toLocaleString()}</b></li>
			<li>
				<span>{t('profile.stats.time')} <em>{t('profile.stats.estimate')}</em></span>
				<b>{totalTimeWords(data.minutes)}</b>
			</li>
		</ul>
	{/snippet}
	{#snippet skeleton()}
		<ul class="ledger" aria-hidden="true">
			<li><Skeleton width="var(--s-16)" height="var(--s-5)" /><Skeleton width="var(--s-10)" height="var(--s-5)" /></li>
			<li><Skeleton width="var(--s-16)" height="var(--s-5)" /><Skeleton width="var(--s-10)" height="var(--s-5)" /></li>
			<li><Skeleton width="var(--s-16)" height="var(--s-5)" /><Skeleton width="var(--s-16)" height="var(--s-5)" /></li>
		</ul>
	{/snippet}
</Shell>

<style>
	.ledger {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-direction: column;
	}
	.ledger li {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--s-4);
		padding-block: var(--s-2);
	}
	.ledger li + li {
		border-top: var(--border-w) solid var(--line);
	}
	.ledger span {
		min-width: 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.ledger span em {
		font-style: normal;
		font: var(--t-footnote);
		margin-inline-start: var(--s-1);
	}
	.ledger b {
		font: var(--t-headline);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
</style>
