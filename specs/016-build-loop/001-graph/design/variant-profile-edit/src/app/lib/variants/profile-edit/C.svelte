<script lang="ts">
	// Variant C, the cover leads: the current cover stands large with its choices
	// attached under it, picking one swaps the cover above live. Under that, one
	// row holds the picture, its button and the name, then the switches.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { personName } from '#lib/core/plain.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Field from '#lib/ui/Field.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import { tick } from 'svelte';
	import { useProfileEdit } from './edit-state.svelte.ts';
	import type { ProfileEditProps } from './types.ts';
	import EditSkeleton from './EditSkeleton.svelte';
	import SaveBars from './SaveBars.svelte';
	import CropSheet from './CropSheet.svelte';
	import CropStill from './CropStill.svelte';
	import CoverRow from './CoverRow.svelte';
	import SwitchRows from './SwitchRows.svelte';
	import LevelCard from './LevelCard.svelte';

	let { onstate, actions, formId, demo }: ProfileEditProps = $props();
	const edit = useProfileEdit(onstate, formId, demo);

	let picInput: HTMLInputElement | undefined = $state();
	let picBtn: HTMLElement | undefined = $state();

	// After the crop closes, focus returns to the Change picture button.
	function settled() {
		void tick().then(() => picBtn?.focus({ preventScroll: true }));
	}
</script>

{#if edit.failed}
	<LoadError hasData={false} message={t('profile.edit.loadFailed')} onretry={edit.load} />
{:else if !edit.ready}
	<EditSkeleton />
{:else if demo === 'crop'}
	<CropStill {edit} />
{:else}
	{@const d = edit.draft}
	{@const s = edit.settings}
	<form id={edit.formId} class="c" onsubmit={(e) => { e.preventDefault(); void edit.save(); }} novalidate>
		<div class="cover-hero">
			<div class="band">
				{#if edit.coverUrl}<img src={edit.coverUrl} alt="" decoding="async" />{:else}<span class="none"></span>{/if}
			</div>
			<CoverRow choices={s.cover_choices} value={d.cover} onpick={edit.pickCover} look="large" />
		</div>
		<div class="identity">
			<span class="ring"><Avatar name={edit.shownName} src={edit.picUrl} size={64} /></span>
			<span bind:this={picBtn}>
				<Button variant="secondary" icon="image" onclick={() => picInput?.click()}>{t('profile.edit.changePicture')}</Button>
			</span>
			<div class="name-field">
				<Field id="edit-name-{edit.formId}" label={t('profile.edit.name')} error={edit.nameError || undefined} hint={d?.name.trim() ? undefined : t('profile.edit.nameEmpty')}>
					<input
						id="edit-name-{edit.formId}"
						class="input"
						bind:value={d.name}
						maxlength="64"
						placeholder={personName(session.s.name, t('frame.layout.you'))}
						autocomplete="nickname"
						aria-invalid={edit.nameError ? true : undefined}
					/>
				</Field>
			</div>
		</div>
		{#if !edit.kid}
			<SwitchRows {edit} look="card" />
		{/if}
		<div class="level-gap"><LevelCard {edit} /></div>
		<input bind:this={picInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onchange={edit.pickPic} />
	</form>
	{#if actions}<div class="edit-actions">{@render actions()}</div>{/if}
	<SaveBars {edit} />
	<CropSheet {edit} onsettled={settled} />
{/if}

<style>
	.c { display: flex; flex-direction: column; gap: var(--s-5); }
	/* Room below the form for the pinned Save bar on a phone. */
	@media (max-width: 767px) {
		.c { padding-bottom: calc(var(--s-16) + var(--s-8)); }
	}
	.cover-hero { display: flex; flex-direction: column; gap: var(--s-2); }
	.band { position: relative; border-radius: var(--r-panel); overflow: hidden; background: var(--surface-2); aspect-ratio: var(--wide-ratio); max-height: 380px; }
	.band img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
	.band .none { position: absolute; inset: 0; background: var(--surface-2); }
	.identity { display: flex; flex-wrap: wrap; align-items: flex-end; gap: var(--s-4); }
	.ring { display: grid; place-items: center; padding: var(--s-1); border-radius: 50%; background: var(--surface-1); box-shadow: 0 0 0 var(--border-w) var(--line-strong); flex: none; }
	.name-field { flex: 1 1 260px; min-width: 0; }
	.level-gap { margin-top: var(--s-2); }
	.edit-actions { margin-top: var(--s-4); }
</style>
