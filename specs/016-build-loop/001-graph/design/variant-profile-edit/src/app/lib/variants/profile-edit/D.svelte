<script lang="ts">
	// Variant D, card grid: no preview, four labeled cards in a two-column grid
	// on desktop (picture and name with a large avatar, the cover shown large
	// with its choices, the five switches, Levels and badges), one column on a
	// phone. A Kid keeps three cards and the grid stays whole.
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
	<form id={edit.formId} class="d" onsubmit={(e) => { e.preventDefault(); void edit.save(); }} novalidate>
		<div class="grid" class:kid={edit.kid}>
			<section class="card id-card">
				<span class="ring big"><Avatar name={edit.shownName} src={edit.picUrl} size={88} /></span>
				<div class="id-fields">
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
					<span class="pic-btn" bind:this={picBtn}>
						<Button variant="secondary" icon="image" onclick={() => picInput?.click()}>{t('profile.edit.changePicture')}</Button>
					</span>
				</div>
			</section>
			<section class="card cover-card">
				<h2>{t('profile.edit.cover')}</h2>
				<div class="current">
					{#if edit.coverUrl}<img src={edit.coverUrl} alt="" decoding="async" />{:else}<span class="none"></span>{/if}
				</div>
				<CoverRow choices={s.cover_choices} value={d.cover} onpick={edit.pickCover} />
			</section>
			{#if !edit.kid}
				<div class="switch-card"><SwitchRows {edit} look="card" /></div>
			{/if}
			<div class="level-wrap"><LevelCard {edit} /></div>
		</div>
		<input bind:this={picInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onchange={edit.pickPic} />
	</form>
	{#if actions}<div class="edit-actions">{@render actions()}</div>{/if}
	<SaveBars {edit} />
	<CropSheet {edit} onsettled={settled} />
{/if}

<style>
	.d { display: flex; flex-direction: column; }
	/* Room below the form for the pinned Save bar on a phone. */
	@media (max-width: 767px) {
		.d { padding-bottom: calc(var(--s-16) + var(--s-8)); }
	}
	.grid { display: grid; grid-template-columns: 1fr; gap: var(--s-4); align-items: start; }
	.card { display: flex; flex-direction: column; gap: var(--s-3); padding: var(--s-4); border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 var(--border-w) var(--line)); min-width: 0; }
	.id-card { flex-direction: row; align-items: flex-start; gap: var(--s-4); }
	.ring { display: grid; place-items: center; padding: var(--s-1); border-radius: 50%; background: var(--surface-2); box-shadow: 0 0 0 var(--border-w) var(--line-strong); flex: none; }
	.id-fields { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--s-3); align-items: flex-start; }
	.id-fields :global(.field) { width: 100%; }
	.cover-card h2 { font: var(--t-headline); margin: 0; }
	.current { position: relative; border-radius: var(--r-card); overflow: hidden; background: var(--surface-2); aspect-ratio: var(--wide-ratio); }
	.current img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
	.current .none { position: absolute; inset: 0; }
	.edit-actions { margin-top: var(--s-4); }
	@media (min-width: 768px) {
		/* The cover card spans the rows of the left column, so no cell stays
		   empty beside a taller card. The Levels card closes the page full width. */
		.grid { grid-template-columns: 1.15fr 1fr; }
		.id-card { grid-column: 1; grid-row: 1; }
		.switch-card { grid-column: 1; grid-row: 2; }
		.cover-card { grid-column: 2; grid-row: 1 / span 2; align-self: stretch; }
		.cover-card .current { aspect-ratio: auto; flex: 1; min-height: 180px; }
		.level-wrap { grid-column: 1 / -1; grid-row: 3; }
		/* A Kid keeps three cards in one centered column, made for the smaller page. */
		.kid { display: flex; flex-direction: column; max-width: 720px; margin-inline: auto; width: 100%; }
		.kid .cover-card .current { aspect-ratio: var(--wide-ratio); flex: none; }
	}
</style>
