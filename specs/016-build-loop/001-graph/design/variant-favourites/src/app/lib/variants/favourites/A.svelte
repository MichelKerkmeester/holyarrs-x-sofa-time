<script lang="ts">
	// Variant A: every favourite is one quiet row. A small poster stands at the
	// start, the name and year beside it, the server mark in its own column and
	// the heart at the row end. The kinds switch with a segmented control. On
	// the profile the same rows stand in two columns, capped, with View all.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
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

{#snippet row(card: FavouriteCard, heart: boolean)}
	<li class="fv-row">
		<a class="hit" href={card.href ? to(card.href) : undefined}>
			<span class="thumb"><Poster src={card.poster} name={card.title} /></span>
			<span class="text">
				<span class="name">{card.title}</span>
				{#if card.year}<span class="year">{card.year}</span>{/if}
			</span>
		</a>
		<span class="mark"><MarkLine {card} {canAct} {ondownload} /></span>
		{#if heart}<span class="heart"><HeartButton {card} {onremove} variant="tinted" size="lg" /></span>{/if}
	</li>
{/snippet}

{#if form === 'shelf'}
	{#if cards && list.length > 0}
		<section class="shelf">
			<ShelfHead {kind} count={list.length} />
			<ul class="fv-rows fv-shelf-rows">
				{#each list as card (card.key)}
					{@render row(card, false)}
				{/each}
			</ul>
		</section>
	{/if}
{:else}
	<div class="page" data-testid="favourites-page">
		<p class="fv-hint">{t('profile.favourites.hint')}</p>
		{#if cards === null && !failed}
			<ul class="fv-rows loading" aria-hidden="true">
				{#each Array(6) as _}
					<li class="fv-row">
						<span class="hit">
							<span class="thumb"><Skeleton shape="poster" /></span>
							<span class="text"><Skeleton shape="line" width="45%" /><Skeleton shape="line" width="25%" /></span>
						</span>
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
				<SegmentedControl
					label={t('profile.favourites.title')}
					bind:value={tab}
					options={[
						{ value: 'show' as const, label: t('profile.favourites.tabShows', { count: kinds.shows.length }) },
						{ value: 'movie' as const, label: t('profile.favourites.tabMovies', { count: kinds.movies.length }) }
					]}
				/>
			</div>
			{#if shown.length === 0}
				<EmptyState compact icon="heart" title={tab === 'show' ? t('profile.favourites.emptyShows') : t('profile.favourites.emptyMovies')} />
			{:else}
				<ul class="fv-rows">
					{#each shown as card (card.key)}
						{@render row(card, true)}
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
	.fv-rows {
		display: flex;
		flex-direction: column;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.fv-rows > li + li {
		border-top: var(--border-w) solid var(--line);
	}
	.fv-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto auto;
		align-items: center;
		column-gap: var(--s-3);
		row-gap: var(--s-1);
		padding: var(--s-2);
		border-radius: var(--r-btn);
	}
	@media (hover: hover) {
		.fv-row:hover {
			background: var(--surface-2);
		}
	}
	.hit {
		grid-column: 1;
		grid-row: 1;
		display: flex;
		align-items: center;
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
	.thumb {
		width: var(--s-12);
		flex: none;
	}
	.text {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	/* A percentage width needs a definite parent, or the bars collapse. */
	.loading .text {
		flex: 1;
	}
	.name {
		font: var(--t-subhead);
		font-weight: 600;
		overflow-wrap: break-word;
	}
	.year {
		color: var(--text-muted);
		font: var(--t-footnote);
		font-variant-numeric: tabular-nums;
	}
	.mark {
		grid-column: 2;
		grid-row: 1;
		justify-self: end;
	}
	.heart {
		grid-column: 3;
		grid-row: 1;
	}
	.back-link {
		color: var(--accent-text);
		font: var(--t-callout);
	}
	/* The profile shelf: the same rows in two columns, capped, no heart. */
	.fv-shelf-rows {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--s-1);
	}
	.fv-shelf-rows > li + li {
		border-top: 0;
	}
	.fv-shelf-rows > li:nth-child(n + 4) {
		display: none;
	}
	@media (min-width: 768px) {
		.fv-hint {
			display: block;
		}
		.fv-shelf-rows {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: var(--s-4);
		}
		.fv-shelf-rows > li:nth-child(n + 4) {
			display: grid;
		}
		.fv-shelf-rows > li:nth-child(n + 7) {
			display: none;
		}
	}
	@media (max-width: 767px) {
		.fv-row {
			grid-template-columns: minmax(0, 1fr) auto;
		}
		.mark {
			grid-column: 1;
			grid-row: 2;
			justify-self: start;
			padding-inline-start: calc(var(--s-12) + var(--s-3));
		}
		.heart {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
	}
</style>
