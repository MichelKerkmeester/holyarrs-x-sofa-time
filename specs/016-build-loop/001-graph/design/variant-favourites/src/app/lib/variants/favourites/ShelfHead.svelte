<script lang="ts">
	// The heading of a hand-drawn shelf: the kind name as a link and the View
	// all link with its count, drawn as the Shelf part draws them.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';

	let { kind, count }: { kind: 'show' | 'movie'; count: number } = $props();

	const title = $derived(kind === 'show' ? t('profile.favourites.shelfShows') : t('profile.favourites.shelfMovies'));
	const href = $derived(to(`/profile/favourites?kind=${kind}`));
</script>

<header class="head">
	<h2><a {href}>{title}</a></h2>
	<a class="all" {href}>{t('profile.favourites.viewAll', { count })}<Icon name="chevronRight" size={15} /><span class="sr-only"> {title}</span></a>
</header>

<style>
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
		margin-bottom: var(--s-3);
	}
	h2 {
		font: var(--t-title2);
		letter-spacing: var(--t-title2-track);
	}
	h2 a:hover {
		color: var(--accent-text);
	}
	.all {
		display: inline-flex;
		align-items: center;
		gap: var(--s-1);
		min-height: var(--tap);
		flex: none;
		color: var(--accent-text);
		font: var(--t-callout);
		font-weight: 500;
		border-radius: var(--r-sm);
	}
	.all:hover {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
</style>
