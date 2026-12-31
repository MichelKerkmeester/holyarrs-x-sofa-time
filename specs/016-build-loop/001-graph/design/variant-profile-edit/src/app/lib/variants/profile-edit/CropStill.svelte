<script lang="ts">
	// The crop sheet drawn inline for the catalog page: the same words and the
	// same parts as the real sheet, standing in the page flow instead of over it.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import type { ProfileEditState } from './edit-state.svelte.ts';

	let { edit }: { edit: ProfileEditState } = $props();
</script>

<div class="still" role="group" aria-label={t('profile.edit.changePicture')}>
	<p class="title">{t('profile.edit.changePicture')}</p>
	<span class="frame"><Avatar name={edit.shownName} src={edit.picUrl} size={180} /></span>
	<input class="zoom" type="range" min="1" max="4" step="0.01" value="1" disabled aria-label={t('welcome.account.cropZoom')} />
	<div class="row">
		<Button variant="secondary" size="sm" disabled>{t('welcome.link.cancel')}</Button>
		<Button variant="primary" size="sm" disabled>{t('welcome.account.cropUse')}</Button>
	</div>
</div>

<style>
	.still { display: flex; flex-direction: column; align-items: center; gap: var(--s-3); padding: var(--s-5); border-radius: var(--r-modal); background: var(--surface-1); box-shadow: var(--shadow-modal); max-width: 320px; margin-inline: auto; }
	.title { font: var(--t-headline); font-weight: 600; margin: 0; }
	.frame { display: grid; place-items: center; padding: var(--s-1); border-radius: 50%; background: var(--surface-2); box-shadow: 0 0 0 var(--border-w) var(--line-strong); }
	.zoom { width: 100%; max-width: 180px; accent-color: var(--accent); }
	.row { display: flex; gap: var(--s-2); }
</style>
