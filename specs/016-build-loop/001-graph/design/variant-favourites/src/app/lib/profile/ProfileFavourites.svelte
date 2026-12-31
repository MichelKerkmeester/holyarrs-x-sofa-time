<script lang="ts">
	// Favourite shelves on /profile and the /profile/favourites page with tabs and hearts.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { api } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import PosterCard from '#lib/ui/PosterCard.svelte';
	import Shelf from '#lib/ui/Shelf.svelte';
	import FilterChips from '#lib/ui/FilterChips.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import QuickAsk from '#lib/requests/QuickAsk.svelte';
	import { onMount } from 'svelte';
	import { favouriteCard, type Favourite, type FavouriteCard } from './profile-favourites.ts';
	import ProfileDownload from './ProfileDownload.svelte';

	let {
		variant = 'page',
		kind,
		// Optional overrides so the variant-part page draws the present form with
		// the same data and states as the variants. The app never passes them, so
		// the form here stays exactly what ships today.
		cards: cardsOverride,
		failed: failedOverride,
		canAct: canActOverride
	}: {
		variant?: 'page' | 'shelf';
		kind?: 'show' | 'movie';
		cards?: FavouriteCard[] | null;
		failed?: boolean;
		canAct?: boolean;
	} = $props();

	let favourites = $state<Favourite[] | null>(null);
	let failed = $state(false);
	let tab = $state<'show' | 'movie'>(kind ?? 'show');
	// One QuickAsk for the whole grid, not one per card.
	let quickAsk: ReturnType<typeof QuickAsk> | undefined = $state();

	const cards = $derived(cardsOverride !== undefined ? (cardsOverride ?? []) : (favourites ?? []).map(favouriteCard));
	const failedNow = $derived(failedOverride ?? failed);
	// Loading is the first paint before data arrives, or an explicit null override.
	const loading = $derived(cardsOverride !== undefined ? cardsOverride === null && !failedNow : favourites === null && !failedNow);
	const shows = $derived(cards.filter((c) => c.kind === 'show'));
	const movies = $derived(cards.filter((c) => c.kind === 'movie'));
	const shown = $derived(tab === 'show' ? shows : movies);
	const mayDownload = $derived(canActOverride ?? (session.can('manage_library') || session.can('ask')));
	// A manager adds, a member who may ask asks.
	const act = $derived<'add' | 'ask'>(session.can('manage_library') ? 'add' : 'ask');

	async function load() {
		failed = false;
		try {
			const r = await api.get<{ favourites: Favourite[] }>('/my/favourites');
			favourites = r.favourites ?? [];
		} catch {
			failed = true;
		}
	}

	async function remove(card: FavouriteCard) {
		try {
			await api.del(`/my/favourites/${card.kind}/${card.tmdbId}`);
			favourites = (favourites ?? []).filter((f) => !(f.kind === card.kind && f.tmdb_id === card.tmdbId));
			toasts.push(t('profile.favourites.removed', { name: card.title }), 'info', {
				action: {
					label: t('profile.favourites.undo'),
					run: () => void undo(card)
				}
			});
		} catch {
			toasts.push(t('profile.favourites.removeFailed'), 'fail');
		}
	}

	async function undo(card: FavouriteCard) {
		try {
			await api.put(`/my/favourites/${card.kind}/${card.tmdbId}`, {});
			void load();
		} catch {
			toasts.push(t('profile.favourites.removeFailed'), 'fail');
		}
	}

	onMount(() => {
		void load();
	});
</script>

{#snippet heart(card: FavouriteCard)}
	<IconButton
		icon="heart"
		label={t('profile.favourites.remove', { name: card.title })}
		variant="glass"
		size="lg"
		aria-pressed="true"
		onclick={() => void remove(card)}
	/>
{/snippet}

{#snippet mark(card: FavouriteCard)}
	{#if card.onServer}
		<span class="mark">{t('profile.favourites.onServer')}</span>
	{:else if mayDownload && !card.href?.startsWith('/library/')}
		<ProfileDownload kind={card.kind} tmdbId={card.tmdbId} name={card.title} year={card.year} poster={card.poster} quick={quickAsk} {act} />
	{:else}
		<span class="mark muted">{t('profile.favourites.notOnServer')}</span>
	{/if}
{/snippet}

<QuickAsk bind:this={quickAsk} />

{#if variant === 'shelf'}
	{#if !loading && cards.filter((c) => c.kind === kind).length > 0}
		{@const list = cards.filter((c) => c.kind === kind)}
		<Shelf title={kind === 'show' ? t('profile.favourites.shelfShows') : t('profile.favourites.shelfMovies')} href={to(`/profile/favourites?kind=${kind}`)} seeAll={t('profile.favourites.viewAll', { count: list.length })} item="150px">
			{#each list as card (card.key)}
				<div class="shelf-card">
					<PosterCard title={card.title} href={card.href ? to(card.href) : undefined} image={card.poster} subtitle={card.year?.toString()} kind={card.kind} owned={card.onServer ? { state: 'available', label: t('profile.favourites.onServer') } : null} />
					{@render mark(card)}
				</div>
			{/each}
		</Shelf>
	{/if}
{:else}
	<div class="fav-page">
		<p class="hint">{t('profile.favourites.hint')}</p>
		{#if loading}
			<div class="grid" aria-hidden="true">
				{#each Array(6) as _}
					<Skeleton shape="poster" />
				{/each}
			</div>
		{:else if failedNow}
			<LoadError hasData={false} onretry={load} />
		{:else if cards.length === 0}
			<EmptyState icon="heart" title={t('profile.favourites.emptyTitle')} text={t('profile.favourites.emptyText')} action={{ label: t('profile.favourites.emptyLibrary'), href: to('/library') }}>
				<a class="back-link" href={to('/profile')}>{t('profile.favourites.emptyProfile')}</a>
			</EmptyState>
		{:else}
			<div class="chips-row">
				<FilterChips
					label={t('profile.favourites.title')}
					value={tab}
					options={[
						{ value: 'show' as const, label: t('profile.favourites.tabShows', { count: shows.length }) },
						{ value: 'movie' as const, label: t('profile.favourites.tabMovies', { count: movies.length }) }
					]}
					onchange={(v) => (tab = v)}
				/>
			</div>
			{#if shown.length === 0}
				<EmptyState compact icon="heart" title={tab === 'show' ? t('profile.favourites.emptyShows') : t('profile.favourites.emptyMovies')} />
			{:else}
				<div class="grid">
					{#each shown as card (card.key)}
						<div class="fav-card">
							<PosterCard title={card.title} href={card.href ? to(card.href) : undefined} image={card.poster} subtitle={card.year?.toString()} kind={card.kind} owned={card.onServer ? { state: 'available', label: t('profile.favourites.onServer') } : null}>
								{#snippet action()}
									{@render heart(card)}
								{/snippet}
							</PosterCard>
							{@render mark(card)}
						</div>
					{/each}
				</div>
			{/if}
		{/if}
	</div>
{/if}

<style>
	.fav-page { display: flex; flex-direction: column; gap: var(--s-4); }
	/* The chips hug the start edge, as the concept page shows, instead of stretching full width. */
	.chips-row { display: flex; }
	.hint { color: var(--text-muted); font: var(--t-callout); display: none; }
	.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--s-3); }
	.fav-card, .shelf-card { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	/* The shelf row centres its items, so a card with shorter words sits below
	   its neighbours. Start alignment puts every poster on one line. */
	.shelf-card { align-self: start; }
	.mark { font: var(--t-footnote); color: var(--text-muted); }
	.mark.muted { opacity: 0.7; }
	.back-link { color: var(--accent-text); font: var(--t-callout); }
	@media (min-width: 768px) {
		.hint { display: block; }
		.grid { grid-template-columns: repeat(6, 1fr); }
	}
	@media (min-width: 768px) and (max-width: 1100px) {
		.grid { grid-template-columns: repeat(4, 1fr); }
	}
</style>
