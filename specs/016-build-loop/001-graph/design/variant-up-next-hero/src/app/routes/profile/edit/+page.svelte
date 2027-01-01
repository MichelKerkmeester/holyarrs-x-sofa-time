<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { setTopCrumbs } from '#lib/core/top-crumbs.svelte.ts';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { ProfileEdit } from '#lib/profile/index.ts';

	setTopCrumbs({ label: t('profile.title'), href: to('/profile') }, t('profile.edit.title'));

	const formId = 'profile-edit-form';
	let saveState = $state({ dirty: false, saving: false, disabled: false });
</script>

<svelte:head><title>{t('profile.edit.title')} · HolyArrs</title></svelte:head>

<div class="edit-page">
	<div class="phone-head">
		<IconButton icon="back" label={t('frame.top.back')} href={to('/profile')} />
		<h1>{t('profile.edit.title')}</h1>
	</div>
	<div class="desktop-head">
		<PageHeader title={t('profile.edit.title')}>
			{#snippet actions()}
				<Button variant="secondary" type="submit" form={formId} disabled={!saveState.dirty || saveState.saving || saveState.disabled} busy={saveState.saving}>{t('profile.edit.save')}</Button>
			{/snippet}
		</PageHeader>
	</div>
	<ProfileEdit onstate={(s) => (saveState = s)} />
</div>

<style>
	.edit-page { display: flex; flex-direction: column; gap: var(--s-4); max-width: 68.75rem; padding-bottom: var(--s-8); }
	.phone-head { display: flex; align-items: center; gap: var(--s-2); }
	.phone-head h1 { font: var(--t-title1); letter-spacing: var(--t-title1-track); flex: 1; text-align: center; }
	.desktop-head { display: none; }
	@media (min-width: 48rem) {
		.phone-head { display: none; }
		.desktop-head { display: block; }
	}
</style>
