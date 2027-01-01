<script lang="ts">
	import { page } from '$app/state';
	import { session } from '#lib/core/session.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import { Titles, favouriteCard, type Favourite } from '#lib/profile/index.ts';

	type SharedProfile = {
		name: string;
		avatar?: string;
		cover?: string;
		favourites?: Favourite[];
	};
	// Only the server's view for this visitor may supply the shared page.
	const person = $derived(!session.kid && /^\d+$/.test(page.params.id ?? '')
		? api.get<SharedProfile>(`/users/${page.params.id}/profile`) : null);
</script>

<svelte:head><title>{t('profile.title')} · HolyArrs</title></svelte:head>
{#await person then user}
	{#if user}
		{#if user.cover}<img src={user.cover} alt="" />{/if}
		<h1><Avatar name={user.name} src={user.avatar} size={64} />{user.name || t('profile.title')}</h1>
		{#each ['show', 'movie'] as kind}
			<Titles title={t(kind === 'show' ? 'profile.favourites.shelfShows' : 'profile.favourites.shelfMovies')}
				items={(user.favourites ?? []).filter(f => f.kind === kind).map(favouriteCard)} />
		{/each}
	{:else}
		<p>{t('profile.phone.unavailable')}</p>
	{/if}
{:catch}
	<p>{t('profile.phone.unavailable')}</p>
{/await}

<style>
	img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: var(--r-card); }
	h1 { display: flex; align-items: center; gap: .75rem; font: var(--t-title1); overflow-wrap: anywhere; margin-block: 1.25rem; }
</style>
