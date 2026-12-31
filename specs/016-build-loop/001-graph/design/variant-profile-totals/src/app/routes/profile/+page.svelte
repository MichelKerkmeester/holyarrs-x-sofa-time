<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { ProfileView } from '#lib/profile/index.ts';
</script>

<svelte:head><title>{t('profile.title')} · HolyArrs</title></svelte:head>

<ProfileView />
