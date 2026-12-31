<script lang="ts">
	// The Download pill under a favourite card that is not on the server. It opens the add or ask sheet of the requests module, one QuickAsk for the whole grid.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import type { ExploreCard } from '#lib/ui/title-cards.ts';
	import type QuickAsk from '#lib/requests/QuickAsk.svelte';

	let {
		kind,
		tmdbId,
		name,
		year,
		poster,
		quick,
		act
	}: {
		kind: 'movie' | 'show';
		tmdbId: string;
		name: string;
		year?: number;
		poster: string | null;
		quick: ReturnType<typeof QuickAsk> | undefined;
		act: 'add' | 'ask';
	} = $props();

	let busy = $state(false);

	// QuickAsk works on the ExploreCard shape, so the pill builds it from the list answer.
	const card = $derived<ExploreCard>({
		key: `fav-${kind}-${tmdbId}`,
		kind,
		name,
		year,
		ref: `tmdb:${tmdbId}`,
		badges: [],
		image: poster
	});

	async function open() {
		if (busy || !quick) return;
		busy = true;
		try {
			await quick.open(card, act);
		} finally {
			busy = false;
		}
	}
</script>

<!-- No icon: the word alone fits the narrow phone card, and Button keeps the 44px finger target. -->
<Button size="sm" variant="secondary" {busy} onclick={open} aria-label={t('profile.favourites.downloadName', { name })}>
	{t('profile.favourites.download')}
</Button>
