<script lang="ts">
	// The Edit profile page, with a switch that puts one of the five variant
	// forms in the real place: /profile/edit?variant=A to E. No switch (or
	// anything else) shows the present form.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { setTopCrumbs } from '#lib/core/top-crumbs.svelte.ts';
	import { page } from '$app/state';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { ProfileEdit } from '#lib/profile/index.ts';
	import A from '#lib/variants/profile-edit/A.svelte';
	import B from '#lib/variants/profile-edit/B.svelte';
	import C from '#lib/variants/profile-edit/C.svelte';
	import D from '#lib/variants/profile-edit/D.svelte';
	import E from '#lib/variants/profile-edit/E.svelte';
	import type { SaveReport } from '#lib/variants/profile-edit/types.ts';

	setTopCrumbs({ label: t('profile.title'), href: to('/profile') }, t('profile.edit.title'));

	const formId = 'profile-edit-form';
	let saveState = $state<SaveReport>({ dirty: false, saving: false, disabled: false });
	const variant = $derived(page.url.searchParams.get('variant') ?? '');
	const onstate = (s: SaveReport) => (saveState = s);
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
				<Button variant="primary" type="submit" form={formId} disabled={!saveState.dirty || saveState.saving || saveState.disabled} busy={saveState.saving}>{t('profile.edit.save')}</Button>
			{/snippet}
		</PageHeader>
	</div>
	{#if variant === 'A'}
		<A {onstate} {formId} />
	{:else if variant === 'B'}
		<B {onstate} {formId} />
	{:else if variant === 'C'}
		<C {onstate} {formId} />
	{:else if variant === 'D'}
		<D {onstate} {formId} />
	{:else if variant === 'E'}
		<E {onstate} {formId} />
	{:else}
		<ProfileEdit {onstate} {formId} />
	{/if}
</div>

<style>
	.edit-page { display: flex; flex-direction: column; gap: var(--s-4); max-width: 1100px; padding-bottom: var(--s-8); }
	.phone-head { display: flex; align-items: center; gap: var(--s-2); }
	.phone-head h1 { font: var(--t-title1); letter-spacing: var(--t-title1-track); flex: 1; text-align: center; }
	.desktop-head { display: none; }
	@media (min-width: 768px) {
		.phone-head { display: none; }
		.desktop-head { display: block; }
	}
</style>
