<script lang="ts">
	// The badges page: a thin page over ProfileBadges, with the back path
	// Profile > Level and badges and a back button on a phone.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { setTopCrumbs, registerPageTopbar } from '#lib/core/top-crumbs.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import ProfileBadges from '#lib/profile/ProfileBadges.svelte';

	setTopCrumbs({ label: t('profile.title'), href: to('/profile') }, t('profile.level.title'));
</script>

<svelte:head><title>{t('profile.level.title')} · HolyArrs</title></svelte:head>

<div class="phone-topbar" use:registerPageTopbar>
	<IconButton icon="back" label={t('frame.top.back')} href={to('/profile')} />
	<span class="topbar-name">{t('profile.level.title')}</span>
</div>

<ProfileBadges />

<style>
	.phone-topbar { display: flex; align-items: center; gap: var(--s-2); margin-bottom: var(--s-3); }
	.topbar-name { flex: 1; text-align: center; font: var(--t-subhead); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	@media (min-width: 768px) {
		.phone-topbar { display: none; }
	}
</style>
