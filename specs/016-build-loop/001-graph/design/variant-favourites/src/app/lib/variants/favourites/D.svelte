<script lang="ts">
	// Variant D: the newest favourite leads. It stands as one wide card with
	// the name, year and mark beside a larger poster and the heart at its end;
	// the rest follow as a compact grid under the chips. On the profile the
	// shelf is a bounded row led by one larger poster.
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
	const lead = $derived(shown[0]);
	const rest = $derived(shown.slice(1));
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

{#if form === 'shelf'}
	{#if cards && list.length > 0}
		<section class="shelf">
			<ShelfHead {kind} count={list.length} />
			<ul class="fv-row">
				{#each list as card, i (card.key)}
					<li class="item" class:lead={i === 0}>
						<svelte:element this={card.href ? 'a' : 'div'} class="hit" href={card.href ? to(card.href) : undefined}>
							<span class="art"><Poster src={card.poster} name={card.title} /></span>
							<span class="name">{card.title}</span>
							{#if card.year}<span class="year">{card.year}</span>{/if}
						</svelte:element>
						<span class="mark"><MarkLine {card} {canAct} {ondownload} /></span>
					</li>
				{/each}
			</ul>
		</section>
	{/if}
{:else}
	<div class="page" data-testid="favourites-page">
		<p class="fv-hint">{t('profile.favourites.hint')}</p>
		{#if cards === null && !failed}
			<div class="lead-sk" aria-hidden="true">
				<span class="lead-sk-art"><Skeleton shape="poster" /></span>
				<span class="lead-sk-text"><Skeleton shape="line" width="50%" /><Skeleton shape="line" width="30%" /></span>
			</div>
			<ul class="grid" aria-hidden="true">
				{#each Array(5) as _}
					<li class="fv-card">
						<span class="art"><Skeleton shape="poster" /></span>
						<Skeleton shape="line" width="70%" />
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
				<article class="lead">
					<svelte:element this={lead.href ? 'a' : 'div'} class="lead-hit" href={lead.href ? to(lead.href) : undefined}>
						<span class="lead-art"><Poster src={lead.poster} name={lead.title} /></span>
						<span class="lead-text">
							<span class="lead-name">{lead.title}</span>
							{#if lead.year}<span class="lead-year">{lead.year}</span>{/if}
						</span>
					</svelte:element>
					<span class="lead-side">
						<span class="lead-mark"><MarkLine card={lead} {canAct} {ondownload} /></span>
						<span class="lead-heart"><HeartButton card={lead} {onremove} variant="tinted" size="lg" /></span>
					</span>
				</article>
				{#if rest.length > 0}
					<ul class="grid">
						{#each rest as card (card.key)}
							{@render tile(card, true)}
						{/each}
					</ul>
				{/if}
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
	/* The lead card: one wide card for the newest favourite. The mark and the
	   heart stand outside the link, so a press on either never follows the
	   card. On a phone they take a second row under the name. */
	.lead {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-1);
	}
	.lead-hit {
		flex: 1 1 100%;
		display: flex;
		align-items: center;
		gap: var(--s-4);
		min-width: 0;
		color: var(--text);
		text-decoration: none;
		border-radius: var(--r-card);
	}
	.lead-hit:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.lead-art {
		width: 96px;
		flex: none;
	}
	.lead-text {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.lead-name {
		font: var(--t-headline);
		font-weight: 600;
		overflow-wrap: break-word;
	}
	.lead-year {
		color: var(--text-muted);
		font: var(--t-callout);
		font-variant-numeric: tabular-nums;
	}
	.lead-side {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-2);
		width: 100%;
	}
	.lead-mark {
		min-width: 0;
	}
	.lead-heart {
		flex: none;
	}
	.lead-sk {
		display: flex;
		align-items: center;
		gap: var(--s-4);
		padding: var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
	}
	.lead-sk-text {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	/* The skeleton art keeps the lead art's size, in tokens. */
	.lead-sk-art {
		width: calc(var(--s-16) * 1.5);
		flex: none;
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
	/* The profile shelf: a bounded row led by one larger poster. Fluid on a
	   phone so the row never overflows; fixed widths from tablet up. */
	.fv-row {
		display: flex;
		gap: var(--s-3);
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.item {
		flex: 1 1 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.item.lead {
		flex: 1.25 1 0;
	}
	.item:nth-child(n + 4) {
		display: none;
	}
	@media (min-width: 768px) {
		.fv-hint {
			display: block;
		}
		.lead-hit {
			flex: 1 1 auto;
		}
		.lead-side {
			width: auto;
			justify-content: flex-end;
		}
		.lead-art {
			width: 128px;
		}
		.lead-sk-art {
			width: calc(var(--s-16) * 2);
		}
		.grid {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		.item {
			flex: none;
			width: 110px;
		}
		.item.lead {
			flex: none;
			width: 160px;
		}
		.item:nth-child(n + 4) {
			display: flex;
		}
		.item:nth-child(n + 7) {
			display: none;
		}
	}
	@media (min-width: 768px) and (max-width: 1100px) {
		.grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
</style>
