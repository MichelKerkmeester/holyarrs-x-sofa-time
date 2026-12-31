<script lang="ts">
	// The favourite heart of the title page (phase 008 of feature 02). A round
	// hero button that fills when the title is a favourite. It hides when
	// the favourites read failed, as the Kid rule says.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import ActionButton from '#lib/ui/ActionButton.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import type { Favourites } from '#lib/mediafiles/favourites.svelte.ts';

	let { favourites, kind, tmdb }: { favourites: Favourites; kind: string; tmdb: string } = $props();

	const on = $derived(favourites.isFavourite(kind, tmdb));
	const shown = $derived(favourites.loaded && favourites.available);
	const label = t('discover.titleFavourite.add');
	const caption = $derived(on ? t('discover.titleFavourite.remove') : label);
</script>

{#if shown}
	<ActionButton icon="heart" {label} {caption} short={t('discover.titleFavourite.short')} pressed={on} onclick={() => void favourites.toggle(kind, tmdb)} data-testid="hero-favourite">
		{#snippet glyph()}<Icon name="heart" size={20} filled={on} />{/snippet}
	</ActionButton>
{/if}

