<script lang="ts">
	// Variant B, form beside the mirror: on desktop a narrow form column and a
	// large live preview that stays in view; on a phone the preview shrinks to
	// one compact strip above the form.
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

{#if edit.failed}
	<LoadError hasData={false} message={t('profile.edit.loadFailed')} onretry={edit.load} />
{:else if !edit.ready}
	<EditSkeleton />
{:else if demo === 'crop'}
	<CropStill {edit} />
{:else}
	{@const d = edit.draft}
	{@const s = edit.settings}
	<form id={edit.formId} class="b" onsubmit={(e) => { e.preventDefault(); void edit.save(); }} novalidate>
		<div class="mirror"><PreviewPanel look="panel" coverUrl={edit.coverUrl} picUrl={edit.picUrl} name={edit.shownName} /></div>
		<div class="strip-wrap"><PreviewPanel look="strip" coverUrl={edit.coverUrl} picUrl={edit.picUrl} name={edit.shownName} /></div>
		<div class="col">
			<div class="pic-row">
				<span class="ring"><Avatar name={edit.shownName} src={edit.picUrl} size={56} /></span>
				<span bind:this={picBtn}>
					<Button variant="secondary" icon="image" onclick={() => picInput?.click()}>{t('profile.edit.changePicture')}</Button>
				</span>
			</div>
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
	.b { display: flex; flex-direction: column; gap: var(--s-4); }
	/* Room below the form for the pinned Save bar on a phone. */
	@media (max-width: 767px) {
		.b { padding-bottom: calc(var(--s-16) + var(--s-8)); }
	}
	.mirror { display: none; }
	.col { display: flex; flex-direction: column; gap: var(--s-4); min-width: 0; }
	.pic-row { display: flex; align-items: center; gap: var(--s-4); }
	.ring { display: grid; place-items: center; padding: var(--s-1); border-radius: 50%; background: var(--surface-1); box-shadow: 0 0 0 var(--border-w) var(--line-strong); flex: none; }
	.cover-block h2 { font: var(--t-headline); margin: 0 0 var(--s-2); }
	.level-gap { margin-top: var(--s-2); }
	.edit-actions { margin-top: var(--s-4); }
	@media (min-width: 768px) {
		.b { display: grid; grid-template-columns: minmax(340px, 400px) 1fr; gap: var(--s-6); align-items: start; }
		.strip-wrap { display: none; }
		/* The mirror fills the height of the form, so no half of the screen stays empty. */
		.mirror { display: block; align-self: stretch; grid-column: 2; grid-row: 1; min-width: 0; }
		.col { grid-column: 1; grid-row: 1; }
	}
</style>
