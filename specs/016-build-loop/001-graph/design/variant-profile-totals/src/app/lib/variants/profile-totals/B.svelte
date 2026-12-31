<script lang="ts">
	// Variant B, time leads: the total time stands alone as one large figure
	// over its label and the estimate, a hairline, then the two counts small
	// on one inline line. The eye feels the stretch of watching first.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { totalTimeWords } from '#lib/profile/profile-totals.ts';
	import Shell from './Shell.svelte';
	import type { ProfileTotalsProps } from './types.ts';

	let { totals, failed = false, onretry, empty = null }: ProfileTotalsProps = $props();
</script>

<Shell {totals} {failed} {onretry} {empty}>
	{#snippet loaded(data)}
		<div class="hero">
			<b class="time">{totalTimeWords(data.minutes)}</b>
			<span class="time-label">{t('profile.stats.time')} <em>{t('profile.stats.estimate')}</em></span>
		</div>
		<p class="counts">
			<span><b>{data.episodes.toLocaleString()}</b> {t('profile.stats.episodes')}</span>
			<span><b>{data.movies.toLocaleString()}</b> {t('profile.stats.movies')}</span>
		</p>
	{/snippet}
	{#snippet skeleton()}
		<div class="hero" aria-hidden="true">
			<Skeleton width="var(--s-16)" height="var(--s-10)" />
			<Skeleton width="var(--s-12)" />
		</div>
		<p class="counts" aria-hidden="true"><Skeleton width="var(--s-16)" /></p>
	{/snippet}
</Shell>

<style>
	.hero {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-1);
		padding-block: var(--s-2) var(--s-3);
		text-align: center;
	}
	.time {
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
		font-variant-numeric: tabular-nums;
	}
	.time-label {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.time-label em {
		font-style: normal;
	}
	.counts {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--s-2) var(--s-5);
		margin: 0;
		padding-top: var(--s-3);
		border-top: var(--border-w) solid var(--line);
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.counts b {
		color: var(--text);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
</style>
