<script lang="ts">
	// The filled heart that takes a title off at one press. Shared by the page
	// forms of the variants; the shelf forms draw no heart.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import type { FavouriteCard } from '#lib/profile/profile-favourites.ts';

	let {
		card,
		onremove,
		variant = 'tinted',
		size = 'lg'
	}: {
		card: FavouriteCard;
		onremove?: (card: FavouriteCard) => void;
		variant?: 'plain' | 'tinted' | 'glass';
		size?: 'sm' | 'md' | 'lg';
	} = $props();
</script>

<IconButton
	icon="heart"
	label={t('profile.favourites.remove', { name: card.title })}
	{variant}
	{size}
	aria-pressed="true"
	onclick={() => onremove?.(card)}
/>
