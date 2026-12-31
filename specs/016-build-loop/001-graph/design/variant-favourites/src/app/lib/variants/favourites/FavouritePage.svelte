<script lang="ts">
	// The favourites page component with the variant switch: ?variant=A to E
	// puts a variant in the real place, wired to the same data and actions as
	// the present component. No parameter keeps the present component.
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
	import { loadFavourites, openDownload, removeFavourite } from './view.ts';

	let { kind }: { kind: 'show' | 'movie' } = $props();

	const variant = $derived(page.url.searchParams.get('variant') ?? '');
	const Variant = $derived(variant === 'A' ? A : variant === 'B' ? B : variant === 'C' ? C : variant === 'D' ? D : variant === 'E' ? E : null);

	let cards = $state<FavouriteCard[] | null>(null);
	let failed = $state(false);
	let quickAsk: ReturnType<typeof QuickAsk> | undefined = $state();

	// A manager adds, a member who may ask asks.
	const canAct = $derived(session.can('manage_library') || session.can('ask'));
	const act = $derived<'add' | 'ask'>(session.can('manage_library') ? 'add' : 'ask');

	async function load() {
		failed = false;
		try {
			cards = await loadFavourites();
		} catch {
			failed = true;
		}
	}

	async function remove(card: FavouriteCard) {
		if (!cards) return;
		cards = await removeFavourite(card, cards, load);
	}

	onMount(() => {
		if (Variant) void load();
	});
</script>

{#if Variant}
	<QuickAsk bind:this={quickAsk} />
	<Variant
		form="page"
		{kind}
		{cards}
		{failed}
		{canAct}
		onretry={() => void load()}
		onremove={(c) => void remove(c)}
		ondownload={(c) => openDownload(quickAsk, c, act)}
	/>
{:else}
	<ProfileFavourites variant="page" {kind} />
{/if}
