<script lang="ts">
	// Now: the present profile header, drawn as ProfileView draws it today.
	// Centred avatar with an accent ring on a phone, a row on desktop.
	// An optional cover stands behind the header.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Button from '#lib/ui/Button.svelte';
	import type { ProfileHeaderProps } from './types.ts';

	let { name, role, avatarUrl, coverUrl, editHref, settingsHref, isKid, onshare, onalerts }: ProfileHeaderProps = $props();

	const roleWord = $derived(
		({ owner: t('profile.role.owner'), admin: t('profile.role.admin'), member: t('profile.role.member') })[role] ?? t('profile.role.member')
	);
</script>

<header class="head" class:has-cover={!!coverUrl}>
	{#if coverUrl}
		<div class="cover" aria-hidden="true">
			<img src={coverUrl} alt="" loading="eager" decoding="async" />
			<span class="scrim"></span>
		</div>
	{/if}
	<div class="head-bar">
		<IconButton icon="bell" label={t('profile.button.alerts')} size="lg" variant="tinted" onclick={onalerts} />
		<span class="head-bar-end">
			{#if !isKid}
				<IconButton icon="share" label={t('profile.other.share')} size="lg" variant="tinted" onclick={onshare} />
			{/if}
			<IconButton icon="settings" label={t('profile.button.settings')} size="lg" variant="tinted" href={editHref} />
		</span>
	</div>
	<div class="who">
		<span class="ring"><Avatar {name} src={avatarUrl} size={96} /></span>
		<h1>{name}</h1>
		<p class="role"><Icon name="shield" size={16} />{roleWord}</p>
	</div>
	<div class="head-actions">
		<Button size="sm" variant="secondary" icon="pencil" href={editHref}>{t('profile.edit.button')}</Button>
		{#if !isKid}
			<IconButton icon="share" label={t('profile.other.share')} size="lg" variant="tinted" onclick={onshare} />
		{/if}
		<IconButton icon="bell" label={t('profile.button.alerts')} size="lg" variant="tinted" onclick={onalerts} />
		<IconButton icon="settings" label={t('profile.button.settings')} size="lg" variant="tinted" href={settingsHref} />
	</div>
</header>

<style>
	.head { position: relative; display: flex; flex-direction: column; align-items: center; gap: var(--s-3); border-radius: var(--r-panel); }
	.cover { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; }
	.cover img { width: 100%; height: 100%; object-fit: cover; }
	.scrim { position: absolute; inset: 0; background: linear-gradient(to top, var(--on-art-scrim) 0%, var(--on-art-scrim-mid) 55%, var(--on-art-scrim-none) 100%); }
	.head-bar { display: flex; justify-content: space-between; width: 100%; position: relative; }
	.head-bar-end { display: flex; gap: var(--s-2); }
	.who { display: flex; flex-direction: column; align-items: center; gap: var(--s-2); text-align: center; position: relative; }
	.ring { display: grid; place-items: center; padding: var(--s-1); border-radius: 50%; background: var(--accent); }
	.who h1 { font: var(--t-title1); letter-spacing: var(--t-title1-track); margin: 0; }
	.role { display: flex; align-items: center; gap: var(--s-1); color: var(--text-muted); font: var(--t-callout); margin: 0; }
	.head-actions { display: none; }
	@media (min-width: 768px) {
		.head-bar { display: none; }
		.head { flex-direction: row; align-items: center; gap: var(--s-4); }
		.head.has-cover { min-height: 220px; align-items: flex-end; padding: var(--s-5); }
		.who { flex-direction: row; text-align: start; flex: 1; }
		.head-actions { display: flex; gap: var(--s-2); position: relative; }
	}
</style>
