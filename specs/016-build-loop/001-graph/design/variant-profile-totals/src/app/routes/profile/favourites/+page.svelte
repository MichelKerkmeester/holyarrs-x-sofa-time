<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { setTopCrumbs } from '#lib/core/top-crumbs.svelte.ts';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { ProfileFavourites } from '#lib/profile/index.ts';
	import { page } from '$app/state';

	const kind = page.url.searchParams.get('kind') === 'movie' ? 'movie' : 'show';
	setTopCrumbs({ label: t('profile.title'), href: to('/profile') }, t('profile.favourites.title'));
</script>

<svelte:head><title>{t('profile.favourites.title')} · HolyArrs</title></svelte:head>

<div class="fav-route">
	<div class="phone-back">
		<IconButton icon="back" label={t('frame.top.back')} href={to('/profile')} />
	</div>
	<PageHeader title={t('profile.favourites.title')} />
	<ProfileFavourites variant="page" {kind} />
</div>

<style>
	.fav-route { display: flex; flex-direction: column; gap: var(--s-4); }
	.phone-back { display: none; }
	@media (max-width: 767px) {
		.phone-back { display: block; }
	}
</style>
