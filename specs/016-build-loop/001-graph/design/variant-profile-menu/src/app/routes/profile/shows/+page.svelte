<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { setTopCrumbs } from '#lib/core/top-crumbs.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { ProfileShowsPage } from '#lib/profile/index.ts';

	setTopCrumbs({ label: t('profile.title'), href: to('/profile') }, t('profile.myShows.title'));
</script>

<svelte:head><title>{t('profile.myShows.title')} · HolyArrs</title></svelte:head>

<div class="shows-route">
	<div class="phone-back">
		<IconButton icon="back" label={t('frame.top.back')} href={to('/profile')} />
	</div>
	<ProfileShowsPage />
</div>

<style>
	.shows-route { display: flex; flex-direction: column; gap: var(--s-4); }
	.phone-back { display: none; }
	@media (max-width: 767px) {
		.phone-back { display: block; }
	}
</style>
