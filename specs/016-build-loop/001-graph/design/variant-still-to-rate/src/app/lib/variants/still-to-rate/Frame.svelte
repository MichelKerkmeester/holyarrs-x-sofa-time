<script lang="ts">
	// The state chrome every still-to-rate form shares: the loading mark, the
	// failed read, the count line, the checking line and the failed check, Show
	// more, and the three empty states. The variant draws only its list as the
	// children, between the count and Show more.
	import type { Snippet } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import PageLoader from '#lib/ui/PageLoader.svelte';
	import { countTextOf, type StillView } from './types.ts';

	let { view, onretry, onmore, children }: { view: StillView; onretry: () => void; onmore: () => void; children: Snippet } = $props();

	const rest = $derived(Math.max(0, view.total - view.items.length));
</script>

{#if view.state === 'loading'}
	<PageLoader loading={true} immediate status={t('requests.ratings.stillChecking')} label={t('requests.ratings.stillTitle')} />
{:else if view.state === 'failed'}
	<LoadError hasData={false} message={t('requests.ratings.stillError')} {onretry} busy={false} />
{:else}
	{#if view.items.length > 0}
		<p class="count" data-count tabindex="-1" aria-live="polite">{countTextOf(view.total)}<span class="only-wide">. {t('requests.ratings.stillOnePress')}</span></p>
	{/if}
	{#if !view.complete}
		{#if view.checkFailed}
			<div class="checkfail" role="alert">
				<p>{t('requests.ratings.stillCheckFailed')}</p>
				<Button variant="secondary" size="sm" icon="refresh" onclick={onretry} busy={false}>{t('requests.ratingSheet.retry')}</Button>
			</div>
		{:else}
			<p class="checking" role="status">{t('requests.ratings.stillChecking')}</p>
		{/if}
	{/if}
	{#if view.items.length > 0}
		{@render children()}
		{#if rest > 0}
			<div class="more">
				<Button variant="secondary" data-more onclick={onmore} busy={view.moreBusy}>{t('requests.ratings.stillShowMore', { n: Math.min(rest, 200) })}</Button>
			</div>
		{/if}
	{:else if view.complete}
		{#if !view.enabled}
			<EmptyState icon="clock" title={t('requests.ratings.stillWatchOffTitle')} text={t('requests.ratings.stillWatchOffBody')} />
		{:else if !view.linked}
			<EmptyState icon="info" title={t('requests.ratings.stillUnlinkedTitle')} text={t('requests.ratings.stillUnlinkedBody')} />
		{:else}
			<EmptyState icon="check" title={t('requests.ratings.stillEmptyTitle')} text={t('requests.ratings.stillEmptyBody')} />
		{/if}
	{/if}
{/if}

<style>
	.count {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.count:focus {
		outline: none;
	}
	.checking {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.checkfail {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		flex-wrap: wrap;
		padding: var(--s-3) var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-2);
	}
	.checkfail p {
		margin: 0;
		color: var(--text);
		font: var(--t-callout);
	}
	.more {
		display: flex;
		justify-content: center;
	}
	.only-narrow {
		display: none;
	}
	@container (max-width: 819px) {
		.only-wide {
			display: none;
		}
		.only-narrow {
			display: inline;
		}
	}
</style>
