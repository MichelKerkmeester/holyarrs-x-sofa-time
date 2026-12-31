// The data and the actions the real pages wire into the variants, so a
// variant only draws. The calls and the words are the ones of the present
// component.
import { api } from '#lib/core/api.ts';
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { toasts } from '#lib/core/toasts.svelte.ts';
import { favouriteCard, type Favourite, type FavouriteCard } from '#lib/profile/profile-favourites.ts';
import type QuickAsk from '#lib/requests/QuickAsk.svelte';
import type { ExploreCard } from '#lib/ui/title-cards.ts';

export async function loadFavourites(): Promise<FavouriteCard[]> {
	const r = await api.get<{ favourites: Favourite[] }>('/my/favourites');
	return (r.favourites ?? []).map(favouriteCard);
}

// A heart removes without a question. The toast holds Undo and a failed call
// keeps the card, as the present component does.
export async function removeFavourite(card: FavouriteCard, cards: FavouriteCard[], reload: () => Promise<void>): Promise<FavouriteCard[]> {
	try {
		await api.del(`/my/favourites/${card.kind}/${card.tmdbId}`);
		toasts.push(t('profile.favourites.removed', { name: card.title }), 'info', {
			action: {
				label: t('profile.favourites.undo'),
				run: () =>
					void (async () => {
						try {
							await api.put(`/my/favourites/${card.kind}/${card.tmdbId}`, {});
							await reload();
						} catch {
							toasts.push(t('profile.favourites.removeFailed'), 'fail');
						}
					})()
			}
		});
		return cards.filter((f) => f.key !== card.key);
	} catch {
		toasts.push(t('profile.favourites.removeFailed'), 'fail');
		return cards;
	}
}

// Download opens the add or ask sheet, as ProfileDownload does: QuickAsk works
// on the ExploreCard shape, built here from the list answer.
export function openDownload(quick: ReturnType<typeof QuickAsk> | undefined, card: FavouriteCard, act: 'add' | 'ask') {
	if (!quick) return;
	const explore: ExploreCard = {
		key: `fav-${card.kind}-${card.tmdbId}`,
		kind: card.kind,
		name: card.title,
		year: card.year,
		ref: `tmdb:${card.tmdbId}`,
		badges: [],
		image: card.poster
	};
	void quick.open(explore, act);
}
