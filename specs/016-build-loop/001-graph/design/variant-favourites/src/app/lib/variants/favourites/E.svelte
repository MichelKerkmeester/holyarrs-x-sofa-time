<script lang="ts">
	// Variant E: each favourite is a small card with the poster at the start
	// and the name, year and mark stacked beside it, in a two-column grid on
	// desktop. The heart sits in the card's top corner, off the art. On the
	// profile the same wide cards form a scroll row.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import FilterChips from '#lib/ui/FilterChips.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Shelf from '#lib/ui/Shelf.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import type { FavouriteCard } from '#lib/profile/profile-favourites.ts';
	import HeartButton from './HeartButton.svelte';
	import MarkLine from './MarkLine.svelte';
	import { splitKinds, type FavouritesProps } from './types.ts';

	let { form, kind, cards, failed = false, canAct = false, onretry, onremove, ondownload }: FavouritesProps = $props();

	let tab = $state<'show' | 'movie'>(kind);
	const kinds = $derived(splitKinds(cards));
	const shown = $derived(tab === 'show' ? kinds.shows : kinds.movies);
	const list = $derived(kind === 'show' ? kinds.shows : kinds.movies);
	const shelfTitle = $derived(kind === 'show' ? t('profile.favourites.shelfShows') : t('profile.favourites.shelfMovies'));
</script>

{#snippet tile(card: FavouriteCard, heart: boolean)}
	<div class="fv-card">
		<svelte:element this={card.href ? 'a' : 'div'} class="hit" href={card.href ? to(card.href) : undefined}>
			<span class="art"><Poster src={card.poster} name={card.title} /></span>
			<span class="text">
				<span class="name">{card.title}</span>
				{#if card.year}<span class="year">{card.year}</span>{/if}
			</span>
		</svelte:element>
		{#if heart}<span class="heart"><HeartButton {card} {onremove} variant="plain" size="sm" /></span>{/if}
		<span class="mark"><MarkLine {card} {canAct} {ondownload} /></span>
	</div>
{/snippet}

{#if form === 'shelf'}
	{#if cards && list.length > 0}
		<Shelf title={shelfTitle} href={to(`/profile/favourites?kind=${kind}`)} seeAll={t('profile.favourites.viewAll', { count: list.length })} item="280px">
			{#each list as card (card.key)}
				<div class="cell">
					{@render tile(card, false)}
				</div>
			{/each}
		</Shelf>
	{/if}
{:else}
	<div class="page" data-testid="favourites-page">
		<p class="fv-hint">{t('profile.favourites.hint')}</p>
		{#if cards === null && !failed}
			<div class="grid" aria-hidden="true">
				{#each Array(4) as _}
					<div class="fv-card">
						<span class="hit">
							<span class="art"><Skeleton shape="poster" /></span>
							<span class="text"><Skeleton shape="line" width="60%" /><Skeleton shape="line" width="35%" /></span>
						</span>
					</div>
				{/each}
			</div>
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
				<div class="grid">
					{#each shown as card (card.key)}
						{@render tile(card, true)}
					{/each}
				</div>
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
		grid-template-columns: minmax(0, 1fr);
		gap: var(--s-3);
	}
	.fv-card {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
		padding: var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.hit {
		display: flex;
		align-items: flex-start;
		gap: var(--s-3);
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
		width: var(--s-16);
		flex: none;
	}
	.text {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	/* Only a card with a heart keeps room for it in the top corner. */
	.fv-card:has(.heart) .text {
		padding-inline-end: calc(var(--s-12) + var(--s-1));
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
	/* The mark stands outside the link and lines up under the name column. */
	.mark {
		padding-inline-start: calc(var(--s-16) + var(--s-3));
	}
	.heart {
		position: absolute;
		top: var(--s-1);
		inset-inline-end: var(--s-1);
	}
	.cell {
		min-width: 0;
	}
	.cell .fv-card {
		height: 100%;
	}
	.back-link {
		color: var(--accent-text);
		font: var(--t-callout);
	}
	@media (min-width: 768px) {
		.fv-hint {
			display: block;
		}
		.grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.art {
			width: calc(var(--s-16) * 1.5);
		}
		.mark {
			padding-inline-start: calc(var(--s-16) * 1.5 + var(--s-3));
		}
	}
</style>
