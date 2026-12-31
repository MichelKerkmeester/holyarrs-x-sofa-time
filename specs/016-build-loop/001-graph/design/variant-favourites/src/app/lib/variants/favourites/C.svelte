<script lang="ts">
	// Variant C: no tab control. TV shows and Movies stand as two headed
	// sections with their counts, each a plain poster grid in one scroll, so
	// both kinds are seen together. The heart sits small on the art. On the
	// profile each shelf is a capped one-row grid, no scroll row.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import type { FavouriteCard } from '#lib/profile/profile-favourites.ts';
	import HeartButton from './HeartButton.svelte';
	import MarkLine from './MarkLine.svelte';
	import ShelfHead from './ShelfHead.svelte';
	import { splitKinds, type FavouritesProps } from './types.ts';

	let { form, kind, cards, failed = false, canAct = false, onretry, onremove, ondownload }: FavouritesProps = $props();

	const kinds = $derived(splitKinds(cards));
	const list = $derived(kind === 'show' ? kinds.shows : kinds.movies);
</script>

{#snippet tile(card: FavouriteCard, heart: boolean)}
	<li class="fv-card">
		<svelte:element this={card.href ? 'a' : 'div'} class="hit" href={card.href ? to(card.href) : undefined}>
			<span class="art"><Poster src={card.poster} name={card.title} /></span>
			<span class="name">{card.title}</span>
			{#if card.year}<span class="year">{card.year}</span>{/if}
		</svelte:element>
		{#if heart}
			<span class="act-layer">
				<span class="heart"><HeartButton {card} {onremove} variant="glass" size="sm" /></span>
			</span>
		{/if}
		<span class="mark"><MarkLine {card} {canAct} {ondownload} /></span>
	</li>
{/snippet}

{#snippet section(title: string, items: FavouriteCard[], emptyWord: string)}
	<section class="kind">
		<h2 class="kind-head">{title}</h2>
		{#if items.length === 0}
			<EmptyState compact icon="heart" title={emptyWord} />
		{:else}
			<ul class="grid">
				{#each items as card (card.key)}
					{@render tile(card, true)}
				{/each}
			</ul>
		{/if}
	</section>
{/snippet}

{#if form === 'shelf'}
	{#if cards && list.length > 0}
		<section class="shelf">
			<ShelfHead {kind} count={list.length} />
			<ul class="grid shelf-grid">
				{#each list as card (card.key)}
					{@render tile(card, false)}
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
					<li class="fv-card">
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
			{@render section(t('profile.favourites.tabShows', { count: kinds.shows.length }), kinds.shows, t('profile.favourites.emptyShows'))}
			{@render section(t('profile.favourites.tabMovies', { count: kinds.movies.length }), kinds.movies, t('profile.favourites.emptyMovies'))}
		{/if}
	</div>
{/if}

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
	}
	.fv-hint {
		color: var(--text-muted);
		font: var(--t-callout);
		display: none;
	}
	.kind {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	.kind-head {
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--s-3);
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.fv-card {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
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
	/* The layer matches the art box, so the heart sits on the art's bottom
	   corner without nesting a button inside the link. */
	.act-layer {
		position: absolute;
		inset: 0 0 auto;
		aspect-ratio: var(--poster-ratio);
		pointer-events: none;
	}
	.heart {
		position: absolute;
		bottom: var(--s-1);
		inset-inline-end: var(--s-1);
		pointer-events: auto;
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
	.back-link {
		color: var(--accent-text);
		font: var(--t-callout);
	}
	/* The profile shelf: one capped row of the same cards, no scroll row. */
	.shelf-grid > li:nth-child(n + 4) {
		display: none;
	}
	@media (min-width: 768px) {
		.fv-hint {
			display: block;
		}
		.grid {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		.shelf-grid > li:nth-child(n + 4) {
			display: flex;
		}
		.shelf-grid > li:nth-child(n + 7) {
			display: none;
		}
	}
	@media (min-width: 768px) and (max-width: 1100px) {
		.grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.shelf-grid > li:nth-child(n + 5) {
			display: none;
		}
	}
</style>
