<script lang="ts">
	// The server mark of a card: On server, a Download that opens the add or
	// ask sheet, or Not on the server. The same words in every variant.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import type { FavouriteCard } from '#lib/profile/profile-favourites.ts';
	import { markOf } from './types.ts';

	let {
		card,
		canAct = false,
		ondownload
	}: {
		card: FavouriteCard;
		canAct?: boolean;
		ondownload?: (card: FavouriteCard) => void;
	} = $props();

	const mark = $derived(markOf(card, canAct));
</script>

{#if mark === 'on'}
	<span class="mark">{t('profile.favourites.onServer')}</span>
{:else if mark === 'download'}
	<Button size="sm" variant="secondary" class="mark-btn" onclick={() => ondownload?.(card)} aria-label={t('profile.favourites.downloadName', { name: card.title })}>
		{t('profile.favourites.download')}
	</Button>
{:else}
	<span class="mark muted">{t('profile.favourites.notOnServer')}</span>
{/if}

<style>
	.mark {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.mark.muted {
		opacity: 0.7;
	}
	/* A narrow slot must still show the whole word: the button keeps its
	   states, only the inline padding gives way on a phone. The rule reaches
	   into the Button part, so it stands global and outranks its own size. */
	@media (max-width: 767px) {
		:global(.ui-btn.mark-btn) {
			padding-inline: var(--s-2);
		}
	}
</style>
