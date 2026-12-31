<script lang="ts">
	// Variant A, preview on top: the page opens with the profile as others see
	// it, and one narrow column of fields under it changes that picture live.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { personName } from '#lib/core/plain.ts';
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
	import PreviewPanel from './PreviewPanel.svelte';

	let { onstate, actions, formId, demo }: ProfileEditProps = $props();
	const edit = useProfileEdit(onstate, formId, demo);

	let picInput: HTMLInputElement | undefined = $state();
	let picBtn: HTMLElement | undefined = $state();

	// After the crop closes, focus returns to the Change picture button.
	function settled() {
		void tick().then(() => picBtn?.focus({ preventScroll: true }));
	}
</script>

{#snippet picAction()}
	<span class="pic-on-art" bind:this={picBtn}>
		<Button variant="secondary" size="sm" icon="image" onclick={() => picInput?.click()}>{t('profile.edit.changePicture')}</Button>
	</span>
{/snippet}

{#if edit.failed}
	<LoadError hasData={false} message={t('profile.edit.loadFailed')} onretry={edit.load} />
{:else if !edit.ready}
	<EditSkeleton />
{:else if demo === 'crop'}
	<CropStill {edit} />
{:else}
	{@const d = edit.draft}
	{@const s = edit.settings}
	<form id={edit.formId} class="a" onsubmit={(e) => { e.preventDefault(); void edit.save(); }} novalidate>
		<PreviewPanel look="banner" coverUrl={edit.coverUrl} picUrl={edit.picUrl} name={edit.shownName} actions={picAction} />
		<div class="col">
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

			<div class="cover-block">
				<h2>{t('profile.edit.cover')}</h2>
				<CoverRow choices={s.cover_choices} value={d.cover} onpick={edit.pickCover} />
			</div>

			{#if !edit.kid}
				<SwitchRows {edit} look="card" />
			{/if}
			<div class="level-gap"><LevelCard {edit} /></div>
		</div>
		<input bind:this={picInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onchange={edit.pickPic} />
	</form>
	{#if actions}<div class="edit-actions">{@render actions()}</div>{/if}
	<SaveBars {edit} />
	<CropSheet {edit} onsettled={settled} />
{/if}

<style>
	.a { display: flex; flex-direction: column; gap: var(--s-5); }
	/* Room below the form for the pinned Save bar on a phone. */
	@media (max-width: 767px) {
		.a { padding-bottom: calc(var(--s-16) + var(--s-8)); }
	}
	/* The Change picture button rides on the preview, drawn as a control over art. */
	.pic-on-art :global(.ui-btn.secondary) { background: var(--on-art-fill); color: var(--on-art); box-shadow: inset 0 0 0 var(--border-w) var(--on-art-ring); }
	.pic-on-art :global(.ui-btn.secondary:hover:not(:disabled)) { background: var(--on-art-fill-hover); }
	.col { display: flex; flex-direction: column; gap: var(--s-4); width: 100%; max-width: 640px; margin-inline: auto; }
	.cover-block h2 { font: var(--t-headline); margin: 0 0 var(--s-2); }
	/* The card that saves on its own stands apart from the changes that wait. */
	.level-gap { margin-top: var(--s-2); }
	.edit-actions { margin-top: var(--s-4); }
</style>
