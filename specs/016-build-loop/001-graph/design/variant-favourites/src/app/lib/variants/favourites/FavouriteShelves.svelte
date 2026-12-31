<script lang="ts">
	// The two favourite shelves on /profile with the variant switch:
	// ?variant=A to E puts a variant's shelf form in both places, wired to the
	// same data and Download action. No parameter keeps the present shelves.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { session } from '#lib/core/session.svelte.ts';
	import ProfileFavourites from '#lib/profile/ProfileFavourites.svelte';
	import QuickAsk from '#lib/requests/QuickAsk.svelte';
	import type { FavouriteCard } from '#lib/profile/profile-favourites.ts';
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';
	import { loadFavourites, openDownload } from './view.ts';

	const variant = $derived(page.url.searchParams.get('variant') ?? '');
	const Variant = $derived(variant === 'A' ? A : variant === 'B' ? B : variant === 'C' ? C : variant === 'D' ? D : variant === 'E' ? E : null);

	let cards = $state<FavouriteCard[] | null>(null);
	let quickAsk: ReturnType<typeof QuickAsk> | undefined = $state();

	const canAct = $derived(session.can('manage_library') || session.can('ask'));
	const act = $derived<'add' | 'ask'>(session.can('manage_library') ? 'add' : 'ask');

	onMount(() => {
		if (!Variant) return;
		void loadFavourites().then(
			(list) => (cards = list),
			() => (cards = null)
		);
	});
</script>

{#if Variant}
	<QuickAsk bind:this={quickAsk} />
	<Variant form="shelf" kind="show" {cards} {canAct} ondownload={(c) => openDownload(quickAsk, c, act)} />
	<Variant form="shelf" kind="movie" {cards} {canAct} ondownload={(c) => openDownload(quickAsk, c, act)} />
{:else}
	<ProfileFavourites variant="shelf" kind="show" />
	<ProfileFavourites variant="shelf" kind="movie" />
{/if}
