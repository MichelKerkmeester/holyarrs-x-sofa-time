<script lang="ts">
	// Variant E, one reading line: the numbers and their labels flow inline as
	// one wrapped line of text, numbers semibold and labels muted, so the
	// block reads like a sentence and not a panel. Each pair stays whole when
	// the line wraps.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { totalTimeWords } from '#lib/profile/profile-totals.ts';
	import Shell from './Shell.svelte';
	import type { ProfileTotalsProps } from './types.ts';

	let { totals, failed = false, onretry, empty = null }: ProfileTotalsProps = $props();
</script>

<Shell {totals} {failed} {onretry} {empty}>
	{#snippet loaded(data)}
		<p class="line">
			<span class="pair"><b>{data.episodes.toLocaleString()}</b> {t('profile.stats.episodes')}</span>
			<span class="pair"><b>{data.movies.toLocaleString()}</b> {t('profile.stats.movies')}</span>
			<span class="pair"><b>{totalTimeWords(data.minutes)}</b> {t('profile.stats.time')} <em>{t('profile.stats.estimate')}</em></span>
		</p>
	{/snippet}
	{#snippet skeleton()}
		<p class="line" aria-hidden="true"><Skeleton lines={2} /></p>
	{/snippet}
</Shell>

<style>
	.line {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.pair {
		display: inline-block;
		margin-inline-end: var(--s-4);
	}
	.pair:last-child {
		margin-inline-end: 0;
	}
	.line b {
		color: var(--text);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	.line em {
		font-style: normal;
	}
</style>
