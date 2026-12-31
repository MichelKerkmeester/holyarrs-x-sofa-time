<script lang="ts">
	// The favourite heart of the title page (phase 008 of feature 02). A round
	// hero button that fills red when the title is a favourite. It hides when
	// the favourites read failed, as the Kid rule says.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import ActionButton from '#lib/ui/ActionButton.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import type { Favourites } from '#lib/mediafiles/favourites.svelte.ts';

	let { favourites, kind, tmdb, compact = false }: { favourites: Favourites; kind: string; tmdb: string; compact?: boolean } = $props();

	const on = $derived(favourites.isFavourite(kind, tmdb));
	const shown = $derived(favourites.loaded && favourites.available);
	const label = t('discover.titleFavourite.add');
	const caption = $derived(on ? t('discover.titleFavourite.remove') : label);
</script>

{#if shown}
	{#if compact}
		<button type="button" class="fav-compact" class:on aria-label={caption} aria-pressed={on} onclick={() => void favourites.toggle(kind, tmdb)} data-testid="hero-favourite-phone">
			<Icon name="heart" filled={on} />
		</button>
	{:else}
		<span class="fav" class:on>
			<ActionButton icon="heart" {label} {caption} pressed={on} onclick={() => void favourites.toggle(kind, tmdb)} data-testid="hero-favourite">
				{#snippet glyph()}<Icon name="heart" size={20} filled={on} />{/snippet}
			</ActionButton>
		</span>
	{/if}
{/if}

<style>
	.fav-compact { display: grid; place-items: center; width: var(--tap); height: var(--tap); padding: 0; border: 0; border-radius: var(--r-btn); background: none; color: var(--text); cursor: pointer; }
	.fav-compact:hover { background: var(--surface-3); }
	.fav-compact.on { color: var(--fail); }
	.fav-compact:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	/* The pressed heart keeps the glass and turns red, not the white pressed fill. */
	.fav.on :global(.ui-act.round[aria-pressed='true']) {
		background: var(--on-art-fill);
		border-color: var(--on-art-ring);
		color: var(--fail-on-art);
	}
	.fav.on :global(.ui-act.round[aria-pressed='true']:hover) {
		background: var(--on-art-fill-hover);
		color: var(--fail-on-art);
	}
</style>
