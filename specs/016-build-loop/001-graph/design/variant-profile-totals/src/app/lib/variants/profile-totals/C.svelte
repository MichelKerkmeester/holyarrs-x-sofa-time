<script lang="ts">
	// Variant C, count tiles: each figure sits in its own quiet filled tile
	// with its label above the number, so the three stand apart as three
	// things. The time tile takes more room, because its value is a phrase.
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
			<li><span>{t('profile.stats.episodes')}</span><b>{data.episodes.toLocaleString()}</b></li>
			<li><span>{t('profile.stats.movies')}</span><b>{data.movies.toLocaleString()}</b></li>
			<li class="wide">
				<span>{t('profile.stats.time')} <em>{t('profile.stats.estimate')}</em></span>
				<b>{totalTimeWords(data.minutes)}</b>
			</li>
		</ul>
	{/snippet}
	{#snippet skeleton()}
		<ul class="tiles ghost" aria-hidden="true">
			<li><Skeleton shape="block" height="var(--s-16)" /></li>
			<li><Skeleton shape="block" height="var(--s-16)" /></li>
			<li class="wide"><Skeleton shape="block" height="var(--s-16)" /></li>
		</ul>
	{/snippet}
</Shell>

<style>
	.tiles {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		gap: var(--s-2);
	}
	.tiles li {
		flex: 1 1 auto;
		min-width: min-content;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		padding: var(--s-3);
		border-radius: var(--r-card);
		background: var(--surface-2);
	}
	.tiles .wide {
		flex-grow: 1.6;
	}
	.tiles span {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.tiles em {
		font-style: normal;
	}
	.tiles b {
		font: var(--t-headline);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	/* The loading tiles keep the row shape but let the skeleton draw the fill. */
	.tiles.ghost li {
		flex: 1 1 0;
		min-width: 0;
		padding: 0;
		background: none;
	}
	.tiles.ghost .wide {
		flex-grow: 1.6;
	}
</style>
