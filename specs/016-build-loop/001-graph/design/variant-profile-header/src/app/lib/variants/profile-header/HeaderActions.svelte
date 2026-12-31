<script lang="ts">
	// The header actions, the same in all five forms: Edit profile, Share, Alerts, Settings.
	// They always stand on the page surface, never on the cover picture.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import type { ProfileHeaderProps } from './types.ts';

	let {
		editHref,
		settingsHref,
		isKid,
		onshare,
		onalerts
	}: Pick<ProfileHeaderProps, 'editHref' | 'settingsHref' | 'isKid' | 'onshare' | 'onalerts'> = $props();
</script>

<div class="actions">
	<Button variant="secondary" icon="pencil" href={editHref}>{t('profile.edit.button')}</Button>
	{#if !isKid}
		<IconButton icon="share" label={t('profile.other.share')} size="lg" variant="tinted" onclick={onshare} />
	{/if}
	<IconButton icon="bell" label={t('profile.button.alerts')} size="lg" variant="tinted" onclick={onalerts} />
	<IconButton icon="settings" label={t('profile.button.settings')} size="lg" variant="tinted" tipSide="below-end" href={settingsHref} />
</div>

<style>
	.actions { display: flex; align-items: center; flex-wrap: wrap; gap: var(--s-2); }
	.actions :global(.ui-btn) { min-height: var(--tap); border-radius: var(--r-pill); }
</style>
