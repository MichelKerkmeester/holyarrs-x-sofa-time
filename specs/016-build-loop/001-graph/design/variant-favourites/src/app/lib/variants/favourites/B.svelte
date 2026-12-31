<script lang="ts">
	// Variant B: favourites sit in equal framed slots, like a small picked set.
	// The profile shows a bounded strip that never scrolls; the page opens the
	// same slots as a wrapping grid. Each slot carries its own small heart on
	// the art corner and its mark inside the frame.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import FilterChips from '#lib/ui/FilterChips.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import type { FavouriteCard } from '#lib/profile/profile-favourites.ts';
	import HeartButton from './HeartButton.svelte';
	import MarkLine from './MarkLine.svelte';
	import ShelfHead from './ShelfHead.svelte';
	import { splitKinds, type FavouritesProps } from './types.ts';

	let { form, kind, cards, failed = false, canAct = false, onretry, onremove, ondownload }: FavouritesProps = $props();

	let tab = $state<'show' | 'movie'>(kind);
	const kinds = $derived(splitKinds(cards));
	const shown = $derived(tab === 'show' ? kinds.shows : kinds.movies);
	const list = $derived(kind === 'show' ? kinds.shows : kinds.movies);
</script>

{#snippet slot(card: FavouriteCard, heart: boolean)}
	<li class="slot">
		<svelte:element this={card.href ? 'a' : 'div'} class="hit" href={card.href ? to(card.href) : undefined}>
			<span class="art"><Poster src={card.poster} name={card.title} /></span>
			<span class="name">{card.title}</span>
			{#if card.year}<span class="year">{card.year}</span>{/if}
		</svelte:element>
		{#if heart}<span class="heart"><HeartButton {card} {onremove} variant="glass" size="sm" /></span>{/if}
		<span class="mark"><MarkLine {card} {canAct} {ondownload} /></span>
	</li>
{/snippet}

{#if form === 'shelf'}
	{#if cards && list.length > 0}
		<section class="shelf">
			<ShelfHead {kind} count={list.length} />
			<ul class="strip">
				{#each list as card (card.key)}
					{@render slot(card, false)}
				{/each}
			</ul>
		</section>
	{/if}
{:else}
	<div class="page" data-testid="favourites-page">
		<p class="fv-hint">{t('profile.favourites.hint')}</p>
		{#if cards === null && !failed}
			<ul class="grid" aria-hidden="true">
				{#each Array(6) as _}
					<li class="slot">
						<span class="art"><Skeleton shape="poster" /></span>
						<Skeleton shape="line" width="70%" />
						<Skeleton shape="line" width="40%" />
					</li>
				{/each}
			</ul>
		{:else if failed}
			<LoadError hasData={false} {onretry} />
		{:else if cards.length === 0}
			<EmptyState
				icon="heart"
				title={t('profile.favourites.emptyTitle')}
				text={t('profile.favourites.emptyText')}
				action={{ label: t('profile.favourites.emptyLibrary'), href: to('/library') }}
			>
				<a class="back-link" href={to('/profile')}>{t('profile.favourites.emptyProfile')}</a>
			</EmptyState>
		{:else}
			<div class="tabs">
				<FilterChips
					label={t('profile.favourites.title')}
					value={tab}
					options={[
						{ value: 'show' as const, label: t('profile.favourites.tabShows', { count: kinds.shows.length }) },
						{ value: 'movie' as const, label: t('profile.favourites.tabMovies', { count: kinds.movies.length }) }
					]}
					onchange={(v) => (tab = v)}
				/>
			</div>
			{#if shown.length === 0}
				<EmptyState compact icon="heart" title={tab === 'show' ? t('profile.favourites.emptyShows') : t('profile.favourites.emptyMovies')} />
			{:else}
				<ul class="grid">
					{#each shown as card (card.key)}
						{@render slot(card, true)}
					{/each}
				</ul>
			{/if}
		{/if}
	</div>
{/if}

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
	}
	.fv-hint {
		color: var(--text-muted);
		font: var(--t-callout);
		display: none;
	}
	.tabs {
		display: flex;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--s-3);
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.slot {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
		padding: var(--s-2);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.hit {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
		color: var(--text);
		text-decoration: none;
		border-radius: var(--r-sm);
	}
	.hit:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.art {
		display: block;
		margin-bottom: var(--s-1);
	}
	.heart {
		position: absolute;
		top: calc(var(--s-2) + var(--s-1));
		inset-inline-end: calc(var(--s-2) + var(--s-1));
	}
	.name {
		font: var(--t-subhead);
		font-weight: 600;
		overflow-wrap: break-word;
	}
	.hit:hover .name {
		text-decoration: underline;
	}
	.year {
		color: var(--text-muted);
		font: var(--t-footnote);
		font-variant-numeric: tabular-nums;
	}
	.mark {
		margin-top: var(--s-1);
	}
	.back-link {
		color: var(--accent-text);
		font: var(--t-callout);
	}
	/* The profile strip: equal slots in one bounded row, never scrolling.
	   Fluid columns keep the row inside the page at every width. */
	.strip {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: calc((100% - var(--s-3) * 2) / 3);
		gap: var(--s-3);
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.strip > li:nth-child(n + 4) {
		display: none;
	}
	/* A phone slot is narrow, so the frame and the row give way a little:
	   the mark word must still fit whole inside the slot. */
	@media (max-width: 767px) {
		.slot {
			padding: var(--s-1);
		}
		.strip {
			gap: var(--s-2);
			grid-auto-columns: calc((100% - var(--s-2) * 2) / 3);
		}
	}
	@media (min-width: 768px) {
		.fv-hint {
			display: block;
		}
		.grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.strip {
			grid-auto-columns: calc((100% - var(--s-3) * 5) / 6);
		}
		.strip > li:nth-child(n + 4) {
			display: flex;
		}
		.strip > li:nth-child(n + 7) {
			display: none;
		}
	}
</style>
