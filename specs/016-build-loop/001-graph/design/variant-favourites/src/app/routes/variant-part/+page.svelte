<script lang="ts">
	// The variant part page: one favourites variant alone, chosen by ?v=now or
	// ?v=A to ?v=E. The box with data-part holds the component as people meet
	// it: the page form with its tabs and marks, and the shelf form as it
	// stands on the profile, each with real titles. Under it, with a small
	// label above each, the other states that matter. The shoot tool crops to
	// data-part. now draws the present component with the same data.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import ProfileFavourites from '#lib/profile/ProfileFavourites.svelte';
	import type { FavouriteCard } from '#lib/profile/profile-favourites.ts';
	import A from '#lib/variants/favourites/A.svelte';
	import B from '#lib/variants/favourites/B.svelte';
	import C from '#lib/variants/favourites/C.svelte';
	import D from '#lib/variants/favourites/D.svelte';
	import E from '#lib/variants/favourites/E.svelte';
	import { splitKinds } from '#lib/variants/favourites/types.ts';
	import { loadFavourites } from '#lib/variants/favourites/view.ts';

	const variant = $derived(page.url.searchParams.get('v') ?? 'now');
	const Variant = $derived(variant === 'A' ? A : variant === 'B' ? B : variant === 'C' ? C : variant === 'D' ? D : variant === 'E' ? E : null);

	let cards = $state<FavouriteCard[] | null>(null);

	onMount(() => {
		// The variants take the cards as props; now draws the present component,
		// which loads its own data for the page and shelf forms and takes the
		// same cards as overrides for the states below.
		void loadFavourites().then(
			(list) => (cards = list),
			() => (cards = [])
		);
	});

	const kinds = $derived(splitKinds(cards));
	// The actions are no-ops here; the page only draws the forms.
	const noop = () => {};
	// A long name among ordinary ones: the second show carries it.
	const longCards = $derived(
		kinds.shows.length >= 2
			? [kinds.shows[0], { ...kinds.shows[1], title: 'The Extraordinarily Long Show Name That Keeps Going and Going' }, ...kinds.shows.slice(2, 4)]
			: kinds.shows
	);
</script>

<div class="box" data-part>
	{#if Variant}
		<section class="group">
			<h2 class="fv-label">{t('profile.favourites.variantPage')}</h2>
			<Variant form="page" kind="show" {cards} canAct={true} onremove={noop} ondownload={noop} onretry={noop} />
		</section>
		<section class="group">
			<h2 class="fv-label">{t('profile.favourites.variantShelf')}</h2>
			<Variant form="shelf" kind="show" {cards} canAct={true} ondownload={noop} />
			<Variant form="shelf" kind="movie" {cards} canAct={true} ondownload={noop} />
		</section>
		<section class="group">
			<h2 class="fv-label">{t('profile.favourites.stateEmpty')}</h2>
			<Variant form="page" kind="show" cards={[]} canAct={true} />
		</section>
		<section class="group">
			<h2 class="fv-label">{t('profile.favourites.stateEmptyKind')}</h2>
			<Variant form="page" kind="movie" cards={kinds.shows} canAct={true} />
		</section>
		<section class="group">
			<h2 class="fv-label">{t('profile.favourites.stateLoading')}</h2>
			<Variant form="page" kind="show" cards={null} canAct={true} />
		</section>
		<section class="group">
			<h2 class="fv-label">{t('profile.favourites.stateFailed')}</h2>
			<Variant form="page" kind="show" cards={null} failed={true} canAct={true} onretry={noop} />
		</section>
		<section class="group">
			<h2 class="fv-label">{t('profile.favourites.stateLongName')}</h2>
			<Variant form="page" kind="show" cards={longCards} canAct={true} onremove={noop} ondownload={noop} />
		</section>
		<section class="group">
			<h2 class="fv-label">{t('profile.favourites.stateNoAction')}</h2>
			<Variant form="page" kind="show" {cards} canAct={false} onremove={noop} ondownload={noop} />
		</section>
	{:else}
		<section class="group">
			<h2 class="fv-label">{t('profile.favourites.variantPage')}</h2>
			<ProfileFavourites variant="page" kind="show" />
		</section>
		<section class="group">
			<h2 class="fv-label">{t('profile.favourites.variantShelf')}</h2>
			<ProfileFavourites variant="shelf" kind="show" />
			<ProfileFavourites variant="shelf" kind="movie" />
		</section>
		{#if cards}
			<section class="group">
				<h2 class="fv-label">{t('profile.favourites.stateEmpty')}</h2>
				<ProfileFavourites variant="page" kind="show" cards={[]} />
			</section>
			<section class="group">
				<h2 class="fv-label">{t('profile.favourites.stateEmptyKind')}</h2>
				<ProfileFavourites variant="page" kind="movie" cards={kinds.shows} />
			</section>
			<section class="group">
				<h2 class="fv-label">{t('profile.favourites.stateLoading')}</h2>
				<ProfileFavourites variant="page" kind="show" cards={null} />
			</section>
			<section class="group">
				<h2 class="fv-label">{t('profile.favourites.stateFailed')}</h2>
				<ProfileFavourites variant="page" kind="show" cards={null} failed={true} />
			</section>
			<section class="group">
				<h2 class="fv-label">{t('profile.favourites.stateLongName')}</h2>
				<ProfileFavourites variant="page" kind="show" cards={longCards} />
			</section>
			<section class="group">
				<h2 class="fv-label">{t('profile.favourites.stateNoAction')}</h2>
				<ProfileFavourites variant="page" kind="show" {cards} canAct={false} />
			</section>
		{/if}
	{/if}
</div>

<style>
	.box {
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		min-width: 0;
	}
	.group {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		min-width: 0;
	}
	.fv-label {
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: var(--tracking-body);
	}
</style>
