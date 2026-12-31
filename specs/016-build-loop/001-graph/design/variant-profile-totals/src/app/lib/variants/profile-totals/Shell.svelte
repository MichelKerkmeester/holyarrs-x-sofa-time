<script lang="ts">
	// The shared shell of the totals block: the card, its title and the one
	// state switch every variant honors, so the failed read, the empty states
	// and the loading marks read the same in all of them. Each variant brings
	// its own loaded form and its own skeleton, so nothing jumps when the
	// numbers arrive.
	import type { Snippet } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import type { ProfileTotals } from '#lib/profile/profile-totals.ts';
	import type { ProfileTotalsProps } from './types.ts';

	let {
		totals,
		failed = false,
		onretry,
		empty = null,
		loaded,
		skeleton
	}: ProfileTotalsProps & { loaded: Snippet<[ProfileTotals]>; skeleton: Snippet } = $props();
</script>

<section class="totals" aria-label={t('profile.totals.title')}>
	<h2>{t('profile.totals.title')}</h2>
	{#if failed}
		<LoadError hasData={false} message={t('profile.loadFailed')} {onretry} />
	{:else if empty}
		<EmptyState compact icon={empty.icon} title={empty.title} text={empty.text} />
	{:else if totals}
		{@render loaded(totals)}
	{:else}
		{@render skeleton()}
	{/if}
</section>

<style>
	/* The same edge, fill and corner as the cards beside it in the row. */
	.totals {
		min-width: 0;
		padding: var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		box-shadow: var(--theme-card, 0 0 0 var(--border-w) var(--line));
	}
	.totals h2 {
		margin: 0 0 var(--s-3);
		font: var(--t-headline);
	}
</style>
